// The Send button's server side and Resend's bounce and spam reports, run for
// real against a pretend database and a pretend Resend. Added 2026-12-26 with
// the brake (sendBrake in lib/coach-send.js).
// Run: node scripts/test-coach-send-routes.mjs
import { createJiti } from 'jiti';
import { fileURLToPath } from 'node:url';

process.env.RESEND_API_KEY = 're_pretend';
process.env.RESEND_WEBHOOK_SECRET = 'whsec_' + Buffer.from('pretend').toString('base64');
delete process.env.RESEND_ATHLETE_KEY;
delete process.env.ADMIN_EMAIL;

const root = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const mocks = `${root}/scripts/fixtures/coach-send-mocks.mjs`;
const jiti = createJiti(import.meta.url, {
  alias: { '@/lib/supabase-server': mocks, '@/lib/supabase-admin': mocks, '@': root },
  moduleCache: true, fsCache: false,
});
const { world } = await jiti.import(mocks);
const { signResendPayload } = await jiti.import(`${root}/lib/resend-webhook.js`);
const send = (await jiti.import(`${root}/app/api/coach-send/route.js`)).POST;
const hook = (await jiti.import(`${root}/app/api/resend-webhook/route.js`)).POST;

let failures = 0;
const ok = (label, cond, extra = '') => { console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${label}${cond ? '' : ` ${extra}`}`); if (!cond) failures++; };
console.error = () => {};

const mail = [];
globalThis.fetch = async (url, o) => {
  if (url !== 'https://api.resend.com/emails') throw new Error(`unexpected request to ${url}`);
  mail.push({ headers: o.headers, body: JSON.parse(o.body) });
  return new Response(JSON.stringify({ id: `re_${mail.length}` }), { status: 200 });
};

const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();
const past = (n, over = {}) => Array.from({ length: n }, (_, i) => ({ id: `s${i}`, user_id: 'someone', coach_id: `x${i}`, sent_at: daysAgo(5), resend_id: `old${i}`, bounced_at: null, bounce_note: null, ...over }));
const reset = (sends) => {
  mail.length = 0; world.failOn = null;
  world.tables = {
    profiles: [{ id: 'u1', name: 'Jordan Ellis', email: 'kid@example.com', role: 'athlete', is_owner: false }],
    coaches: [{ id: 'c1', user_id: 'u1', name: 'Dana Lee', school: 'Test University', email: 'lee@test.edu', status: 'not_contacted', email_bounced_at: null }],
    coach_sends: sends,
  };
};
const press = async () => {
  const res = await send(new Request('http://x', { method: 'POST', body: JSON.stringify({ coachId: 'c1', subject: 'Hello', body: 'Hi Coach', key: 'k' }) }));
  return { status: res.status, json: await res.json() };
};
const report = async (event) => {
  const body = JSON.stringify(event); const id = 'msg_1'; const timestamp = String(Math.floor(Date.now() / 1000));
  const sig = signResendPayload({ id, timestamp, body, secret: process.env.RESEND_WEBHOOK_SECRET });
  const res = await hook(new Request('http://x', { method: 'POST', body, headers: { 'svix-id': id, 'svix-timestamp': timestamp, 'svix-signature': `v1,${sig}` } }));
  return { status: res.status, json: await res.json() };
};
const toAngela = () => mail.filter((m) => m.body.to === 'info@recruitgrid.app');

console.log('Send, with the brake off');
reset([...past(54), ...past(1, { bounced_at: daysAgo(4), bounce_note: 'no mailbox' })]);
let r = await press();
ok('55 sent and 1 bounced: it sends', r.status === 200 && mail.length === 1 && mail[0].body.to[0] === 'lee@test.edu', JSON.stringify(r));
ok('and marks the roster and the log', world.tables.coaches[0].status === 'contacted' && world.tables.coach_sends.length === 56);

console.log('Send, with the brake on');
reset([...past(57), ...past(3, { bounced_at: daysAgo(4), bounce_note: 'no mailbox' })]);
r = await press();
ok('3 bounces out of 60: nothing goes out', r.status === 403 && mail.length === 0 && /Open in Gmail/.test(r.json.error), JSON.stringify(r));
ok('the roster is not marked', world.tables.coaches[0].status === 'not_contacted' && world.tables.coach_sends.length === 60);
reset([...past(57), ...past(3, { sent_at: daysAgo(31), bounced_at: daysAgo(31), bounce_note: 'no mailbox' })]);
ok('the same bounces a month later: sending again', (await press()).status === 200);
reset([...past(200), ...past(1, { bounce_note: 'spam complaint' })]);
ok('one spam complaint: nothing goes out', (await press()).status === 403 && mail.length === 0);
reset(past(3)); world.failOn = 'coach_sends';
ok('if the log can’t be read, nothing goes out', (await press()).status === 503 && mail.length === 0);

console.log('Resend reports spam');
reset([...past(20), { id: 'mine', user_id: 'u1', coach_id: 'c1', sent_at: daysAgo(1), resend_id: 're_mine', bounced_at: null, bounce_note: null }]);
r = await report({ type: 'email.complained', data: { email_id: 're_mine', to: ['lee@test.edu'] } });
ok('it is noted, and Angela gets one email', r.json.marked === 'complaint' && world.tables.coach_sends.at(-1).bounce_note === 'spam complaint' && mail.length === 1 && toAngela().length === 1, JSON.stringify(r));
ok('the email names nobody', !/Jordan|Dana|Test University|test\.edu|kid@/.test(JSON.stringify(mail[0].body)));
ok('a repeat of the same report changes nothing', (await report({ type: 'email.complained', data: { email_id: 're_mine' } })).json.already === true && mail.length === 1);
ok('Send is now paused', (await press()).status === 403 && mail.length === 1);
r = await report({ type: 'email.complained', data: { email_id: 'some-newsletter' } });
ok('spam reports about other emails leave Send alone', r.json.ignored === 'not a coach email' && mail.length === 1);

console.log('Resend reports a bounce');
const mine = { id: 'mine', user_id: 'u1', coach_id: 'c1', sent_at: daysAgo(1), resend_id: 're_mine', bounced_at: null, bounce_note: null };
const bounce = { type: 'email.bounced', data: { email_id: 're_mine', to: ['lee@test.edu'], bounce: { type: 'Permanent', message: 'no mailbox' } } };
reset([...past(54), { ...mine }]);
await report(bounce);
ok('the first one: the athlete is told, Angela isn’t', mail.length === 1 && mail[0].body.to === 'kid@example.com' && !!world.tables.coaches[0].email_bounced_at);
reset([...past(57), ...past(2, { bounced_at: daysAgo(4), bounce_note: 'no mailbox' }), { ...mine }]);
await report(bounce);
ok('the one that tips it over: both are told', mail.length === 2 && toAngela().length === 1 && /too many of these emails bounced/.test(toAngela()[0].body.text));

if (failures) { console.log(`\n${failures} failed`); process.exit(1); }
console.log('\nall coach send route checks passed');
