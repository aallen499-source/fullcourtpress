// Who gets which note on /outreach. Made-up families, no database.
// Run: node scripts/test-outreach-picks.mjs
import { pickNotes, personKey } from '../lib/outreach-picks.js';

let failures = 0;
const ok = (label, cond) => { console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${label}`); if (!cond) failures++; };
const DAY = 86400000;
const DEC24 = Date.parse('2026-12-24T18:00:00Z');
const JAN5 = Date.parse('2027-01-05T18:00:00Z');
const ago = (now, days) => new Date(now - days * DAY).toISOString();

function family(now, over = {}, { schools = 0, forms = 0, emailed = 0, active = 12, sent = [] } = {}) {
  const p = { id: 'p1', name: 'Jordan Smith', role: 'athlete', login_email: 'jordan@example.com', public_published: true, created_at: ago(DEC24, 14), grad_year: 2028, school_state: 'OH', challenge_started_at: ago(DEC24, 14), challenge_day: 7, challenge_day_sent_at: ago(DEC24, 8), ...over };
  const coaches = Array.from({ length: schools }, (_, i) => ({
    user_id: p.id, status: i < emailed ? 'contacted' : 'not_contacted', created_at: ago(now, active), updated_at: ago(now, active),
    questionnaire_submitted_at: i < forms ? ago(now, active) : null,
  }));
  return { p, coaches, sent: sent.map(([kind, days]) => ({ user_id: p.id, kind, sent_at: ago(now, days) })), seen: [p.id, now - active * DAY] };
}
const owner = { id: 'own', is_owner: true, login_email: 'owner@example.com', role: 'athlete', public_published: true, created_at: ago(DEC24, 100) };
const run = (now, ...fams) => {
  const r = pickNotes({
    profiles: [owner, ...fams.map((f) => f.p)], coaches: fams.flatMap((f) => f.coaches), films: [], coachSends: [],
    sent: fams.flatMap((f) => f.sent), signedInAt: new Map(fams.map((f) => f.seen)), now,
  });
  return { forms: r.forms.map((p) => p.id).join(), newYear: r.newYear.map((p) => p.id).join(), unsent: r.unsent.map((p) => p.id).join(), hold: r.hold };
};

console.log('questionnaires done');
let r = run(DEC24, family(DEC24, {}, { schools: 10, forms: 9, active: 1 }));
ok('9 done, none emailed: that note only', r.forms === 'p1' && !r.newYear && !r.unsent);
ok('4 done is not enough', !run(DEC24, family(DEC24, {}, { schools: 10, forms: 4, active: 1 })).forms);
ok('one coach emailed: no note', !run(DEC24, family(DEC24, {}, { schools: 10, forms: 9, emailed: 1 })).forms);
ok('mid-challenge: not yet', !run(DEC24, family(DEC24, { challenge_day: 3 }, { schools: 10, forms: 9 })).forms);
ok('an automatic email yesterday: not yet', !run(DEC24, family(DEC24, { challenge_day_sent_at: ago(DEC24, 1) }, { schools: 10, forms: 9 })).forms);
ok('two notes already: left alone', !run(DEC24, family(DEC24, {}, { schools: 10, forms: 9, sent: [['gift', 16], ['gift_end', 10]] })).forms);
r = run(JAN5, family(JAN5, {}, { schools: 10, forms: 9, sent: [['forms', 8]] }));
ok('after it is sent the card stays and no New Year note follows', r.forms === 'p1' && !r.newYear);

console.log('New Year note');
r = run(DEC24, family(DEC24, {}, { schools: 3 }));
ok('quiet family: listed early, held', r.newYear === 'p1' && !r.unsent && /January 4/.test(r.hold));
ok('open on Jan 5', run(JAN5, family(JAN5, {}, { schools: 3 })).newYear === 'p1' && !run(JAN5).hold);
ok('back this week: dropped, falls to "profile never sent"', (() => { const x = run(JAN5, family(JAN5, {}, { schools: 3, active: 2 })); return !x.newYear && x.unsent === 'p1'; })());
ok('turned update emails off: no', !run(DEC24, family(DEC24, { email_product_updates: false })).newYear);
ok('graduated: no', !run(DEC24, family(DEC24, { grad_year: 2026 })).newYear);
ok('not published: no', !run(DEC24, family(DEC24, { public_published: false })).newYear);
ok('wrote to them 3 days ago: waits once it is open', !run(JAN5, family(JAN5, {}, { sent: [['list', 3]] })).newYear);
r = run(JAN5, family(JAN5, {}, { schools: 3, sent: [['new_year', 1]] }));
ok('sent: one card, still there', r.newYear === 'p1');

console.log('families with two accounts');
const twin = (now, o, x) => family(now, { id: 'p2', name: 'jordan-smith', login_email: 'dad@example.com', role: 'parent', ...o }, x);
ok('same person key', personKey({ name: 'Jordan Smith', grad_year: 2028, school_state: 'OH' }) === personKey({ name: 'jordan-smith', grad_year: '2028', school_state: 'OH' }));
ok('listed once, on the account used last', run(DEC24, family(DEC24, {}, { active: 9 }), twin(DEC24, {}, { active: 12 })).newYear === 'p1');
ok('one note on each account counts as two', !run(DEC24, family(DEC24, {}, { sent: [['list', 9]] }), twin(DEC24, {}, { sent: [['list', 9]] })).newYear);
ok('one account active: the family is not quiet', !run(DEC24, family(DEC24, {}, { active: 1 }), twin(DEC24, {}, {})).newYear);
ok('New Year note on one: the other is not offered', run(JAN5, family(JAN5, {}, { sent: [['new_year', 1]] }), twin(JAN5, {}, {})).newYear === 'p1');
ok('no names: never merged', run(DEC24, family(DEC24, { name: '' }), twin(DEC24, { name: '' })).newYear === 'p1,p2');

console.log("Angela's own");
ok('owner, her family and coaches never listed', (() => {
  const x = run(DEC24, family(DEC24, { parent_email: 'owner@example.com' }), twin(DEC24, { login_email: 'owner@other.com' }), family(DEC24, { id: 'p3', name: 'Coach', role: 'coach' }));
  return !x.forms && !x.newYear && !x.unsent;
})());

console.log(failures ? `\n${failures} failed` : '\nall outreach pick tests passed');
process.exit(failures ? 1 : 0);
