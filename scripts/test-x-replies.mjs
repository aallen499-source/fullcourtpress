// lib/x-replies.js: the "Replies on X" copy-and-paste replies (2026-12-13).
const { X_REPLIES, X_FOLLOWUP, fillXReply, X_BLANKS } = await import('../lib/x-replies.js');
const { fillMergeTags } = await import('../lib/default-templates.js');

let failures = 0;
const ok = (label, cond, detail = '') => {
  console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${label}${cond || !detail ? '' : `   (${detail})`}`);
  if (!cond) failures++;
};

const full = { coachName: 'Karl Smith Jr.', phone: '(555) 555-0123', link: 'recruitgrid.app/jordan?c=abc' };
console.log('fillXReply');
for (const r of X_REPLIES) {
  const t = fillXReply(r.text, full);
  ok(`${r.id}: no tag left`, !t.includes('{{'), t);
  ok(`${r.id}: coach by last name, suffix dropped`, t.includes('Coach Smith') && !t.includes('Jr'), t);
  ok(`${r.id}: profile link filled`, t.includes('recruitgrid.app/jordan?c=abc'), t);
}
ok('number reply carries the phone', fillXReply(X_REPLIES[0].text, full).includes('(555) 555-0123'));
const blank = fillXReply(X_REPLIES[0].text, {});
ok('missing pieces become obvious blanks', blank.includes(X_BLANKS.coach_last) && blank.includes(X_BLANKS.phone) && blank.includes(X_BLANKS.profile_link), blank);

console.log('copy rules');
const all = [...X_REPLIES.map((r) => r.text + r.title + r.when), X_FOLLOWUP.subject, X_FOLLOWUP.body].join('\n');
ok('no em or en dashes', !/[—–]/.test(all));
ok('fits in a DM (under 280 characters filled)', X_REPLIES.every((r) => fillXReply(r.text, full).length < 280));

console.log('follow-up email');
const coach = { name: 'Karl Smith', school: 'Test College' };
const profile = { name: 'Jordan Lee', grad_year: '2027', position: 'OL', phone: '(555) 555-0123', profile_link: 'recruitgrid.app/jordan', school: 'Central HS' };
const body = fillMergeTags(X_FOLLOWUP.body, coach, profile);
const subject = fillMergeTags(X_FOLLOWUP.subject, coach, profile);
ok('subject says where it came from', subject.endsWith('Following up from X'), subject);
ok('body greets the coach and has no tags left', body.startsWith('Hi Coach Smith,') && !body.includes('{{'), body);
ok('phone goes under the name', /Jordan Lee\n\(555\) 555-0123/.test(body), body);
ok('profile link present', body.includes('recruitgrid.app/jordan'));

if (failures) { console.log(`\n${failures} FAILED`); process.exit(1); }
console.log('\nall ok');
