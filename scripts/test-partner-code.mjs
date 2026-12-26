// "Send their code" and the Undo buttons in Partners on /outreach.
// Fake database, fake Resend. Run: node scripts/test-partner-code.mjs
import { createJiti } from 'jiti';
import { fileURLToPath } from 'node:url';
import { world } from './fixtures/partner-mocks.mjs';
import { codeTerms } from '../lib/partner-codes.js';

const root = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const mocks = `${root}/scripts/fixtures/partner-mocks.mjs`;
const jiti = createJiti(import.meta.url, {
  alias: { '@/lib/supabase-server': mocks, '@/lib/supabase-admin': mocks, '@/lib/partner-codes': mocks, '@': root },
  moduleCache: true, fsCache: false,
});
const shared = await jiti.import(mocks);
const { partnerCodeEmail, partnerCodeNote } = await jiti.import(`${root}/lib/emails/partner-code.js`);
const { POST } = await jiti.import(`${root}/app/api/outreach/partners/route.js`);
const w = shared.world || world;

let failures = 0;
const ok = (label, cond, extra = '') => { console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${label}${cond ? '' : ` ${extra}`}`); if (!cond) failures++; };

const mail = [];
let resendStatus = 200;
globalThis.fetch = async (url, o) => {
  if (!String(url).startsWith('https://api.resend.com/')) throw new Error(`unexpected request to ${url}`);
  mail.push({ headers: o.headers, body: JSON.parse(o.body) });
  return new Response(JSON.stringify({ id: 'x', message: 'nope' }), { status: resendStatus });
};
const LEAD = { id: 'L1', name: 'Desert Storm Volleyball', kind: 'club', status: 'yes', promo_code: 'STORM25', email: 'coach@example.com', sent_at: null, followed_up_at: null, code_sent_at: null, code_sent_to: null };
const call = async (lead, payload) => {
  w.lead = lead && { ...lead }; w.updates.length = 0; mail.length = 0;
  const res = await POST(new Request('http://x', { method: 'POST', body: JSON.stringify({ id: 'L1', ...payload }) }));
  return { status: res.status, json: await res.json(), mail: [...mail], updates: [...w.updates] };
};
const SEND = { action: 'code_email', to: 'Coach@Example.com', note: 'Hi Coach,\n\nThank you.', send: true };

console.log('the email');
const m = partnerCodeEmail({ name: 'A & B <Club>', kind: 'club', note: 'Hi <b>there</b>,\n\nLine two', code: 'STORM25', off: 14, uses: 100 });
ok('prices add up: $39 less $14 is $25', m.html.includes('<strong>$25</strong> instead of $39') && m.text.includes('$25 instead of $39'));
ok('a different discount changes the price', partnerCodeEmail({ name: 'A', kind: 'club', note: 'x', code: 'A25', off: 10 }).text.includes('$29 instead of $39'));
ok('names and notes are escaped', m.html.includes('A &amp; B &lt;Club&gt;') && !m.html.includes('<b>there</b>'));
ok('plain text version has the code, the steps and the address', /STORM25/.test(m.text) && /3\. Enter STORM25 at checkout/.test(m.text) && /Las Vegas, NV 89123/.test(m.text));
ok('no dashes in the text or the starting note', !/[–—]/.test(m.text + partnerCodeNote('club') + partnerCodeNote('trainer')));

console.log('sending it');
let r = await call(LEAD, { ...SEND, send: false });
ok('looking at it sends nothing and records nothing', r.status === 200 && r.json.html.includes('STORM25') && !r.mail.length && !r.updates.length);
const seen = r.json.html;
r = await call(LEAD, SEND);
ok('send: one email, to that address, warm and plain versions', r.mail.length === 1 && r.mail[0].body.to === 'coach@example.com' && r.mail[0].body.text && r.mail[0].body.html);
ok('what goes out is what she looked at', r.mail[0]?.body.html === seen);
ok('it comes from her address and replies go to her', /^Angela at RecruitGrid <info@/.test(r.mail[0]?.body.from) && r.mail[0]?.body.reply_to === 'info@recruitgrid.app');
ok('the date and address are recorded', r.updates.length === 1 && !!r.updates[0].code_sent_at && r.updates[0].code_sent_to === 'coach@example.com');
const key1 = r.mail[0]?.headers['Idempotency-Key'];
ok('a double press reuses the same key', (await call(LEAD, SEND)).mail[0]?.headers['Idempotency-Key'] === key1);
for (const status of ['new', 'sent', 'no', 'not_fit', 'no_reply']) {
  r = await call({ ...LEAD, status }, SEND);
  ok(`refused for a partner marked "${status}"`, r.status === 400 && !r.mail.length);
}
r = await call({ ...LEAD, promo_code: null }, SEND);
ok('refused without a code', r.status === 400 && !r.mail.length);
r = await call(LEAD, { ...SEND, to: 'not an address' });
ok('refused without a real address', r.status === 400 && !r.mail.length);
w.terms = null; r = await call(LEAD, SEND);
ok('refused when the code is off in Stripe', r.status === 400 && /turned off/.test(r.json.error) && !r.mail.length); w.terms = { off: 14, uses: 100 };
r = await call({ ...LEAD, code_sent_at: '2026-12-26T18:00:00Z' }, SEND);
ok('already sent: asks first', r.status === 409 && !r.mail.length);
r = await call({ ...LEAD, code_sent_at: '2026-12-26T18:00:00Z' }, { ...SEND, again: true });
ok('send again works, with a new key', r.mail.length === 1 && r.mail[0].headers['Idempotency-Key'] !== key1);
const old = { ...LEAD }; delete old.code_sent_at; delete old.code_sent_to;
r = await call(old, SEND);
ok('before supabase/96 is run: says so, sends nothing', r.status === 503 && !r.mail.length);
resendStatus = 422; r = await call(LEAD, SEND);
ok('a refused email is not recorded as sent', r.status === 502 && !r.updates.length); resendStatus = 200;
w.owner = false; r = await call(LEAD, SEND);
ok('only the owner can', r.status === 403 && !r.mail.length); w.owner = true;

console.log('marking sent and undo');
r = await call({ ...LEAD, status: 'new' }, { action: 'sent', subject: 'S', body: 'B' });
ok('marking sent sends no email', r.status === 200 && !r.mail.length && r.updates[0].status === 'sent' && !!r.json.sent_at);
r = await call({ ...LEAD, status: 'sent', sent_at: 'x' }, { action: 'unsent' });
ok('undo puts it back to write', r.updates[0]?.status === 'new' && r.updates[0].sent_at === null);
r = await call({ ...LEAD, status: 'yes' }, { action: 'unsent' });
ok('no undo once they answered', r.status === 409 && !r.updates.length);
r = await call({ ...LEAD, status: 'sent', followed_up_at: 'x' }, { action: 'unsent' });
ok('no undo of the first note after the follow-up', r.status === 409 && !r.updates.length);
r = await call({ ...LEAD, status: 'sent', followed_up_at: 'x' }, { action: 'unfollowed' });
ok('the follow-up can be undone', r.updates[0]?.followed_up_at === null);

console.log('reading the code from Stripe');
const stripe = (promo, coupon = { amount_off: 1400 }) => ({ promotionCodes: { list: async () => ({ data: promo ? [promo] : [] }) }, coupons: { retrieve: async () => coupon } });
const P = { active: true, max_redemptions: null, promotion: { coupon: 'c1' } };
const terms = await codeTerms(stripe(P, { amount_off: 1400, max_redemptions: 100 }), 'STORM25');
ok('$14 off, 100 uses', terms.off === 14 && terms.uses === 100);
const fails = async (s) => codeTerms(s, 'STORM25').then(() => false, () => true);
ok('missing, turned off, percent or part-dollar codes are refused', (await fails(stripe(null))) && (await fails(stripe({ ...P, active: false }))) && (await fails(stripe(P, { percent_off: 20 }))) && (await fails(stripe(P, { amount_off: 1450 }))) && (await fails(null)));

if (failures) { console.log(`\n${failures} FAILED`); process.exit(1); }
console.log('\npartner code: all passed');
