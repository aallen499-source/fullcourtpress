// lib/x-replies.js: the "Replies on X" copy-and-paste replies (2026-12-13).
const { X_STAGES, X_REPLIES, X_EMAILS, fillXReply, X_BLANKS, remindDate, REMIND_DAYS } = await import('../lib/x-replies.js');
const { fillMergeTags } = await import('../lib/default-templates.js');

let failures = 0;
const ok = (label, cond, detail = '') => {
  console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${label}${cond || !detail ? '' : `   (${detail})`}`);
  if (!cond) failures++;
};

const full = { coachName: 'Karl Smith Jr.', phone: '(555) 555-0123', link: 'recruitgrid.app/jordan?c=abc', name: 'Jordan Lee', gradPos: '2027 OL', school: 'Central High School (Mobile, AL)' };

console.log('stages');
ok('four stages, timeline last', X_STAGES.length === 4 && X_STAGES[3].id === 'timeline' && X_STAGES[3].timeline.length >= 4);
ok('reply ids are unique', new Set(X_REPLIES.map((r) => r.id)).size === X_REPLIES.length);
ok('nine replies', X_REPLIES.length === 9, String(X_REPLIES.length));

console.log('fillXReply');
for (const r of X_REPLIES) {
  const t = fillXReply(r.text, full);
  ok(`${r.id}: no tag left`, !t.includes('{{'), t);
  ok(`${r.id}: coach by last name, suffix dropped`, t.includes('Coach Smith') && !t.includes('Jr'), t);
}
ok('number reply carries the phone', fillXReply(X_REPLIES.find((r) => r.id === 'x_number').text, full).includes('(555) 555-0123'));
const first = fillXReply(X_REPLIES.find((r) => r.id === 'x_first').text, full);
ok('first message introduces the athlete', first.includes('I’m Jordan Lee, a 2027 OL at Central High School (Mobile, AL)'), first);
ok('first message keeps the [reason] blank for them to write', first.includes('[One real reason you like their program.]'));
const blank = fillXReply(X_REPLIES.find((r) => r.id === 'x_first').text, {});
ok('missing pieces become obvious blanks', [X_BLANKS.coach_last, X_BLANKS.your_name, X_BLANKS.grad_pos, X_BLANKS.my_school, X_BLANKS.profile_link].every((b) => blank.includes(b)), blank);

console.log('copy rules');
const all = [...X_STAGES.flatMap((s) => [s.label, s.heading, s.intro || '', ...(s.timeline || []).flat()]), ...X_REPLIES.map((r) => [r.text, r.title, r.when, r.tip || ''].join(' ')), ...Object.values(X_EMAILS).flatMap((e) => [e.subject, e.body])].join('\n');
ok('no em or en dashes', !/[—–]/.test(all));
ok('no "many coaches" claim', !/many coaches/i.test(all));

console.log('reminder date');
ok(`${REMIND_DAYS} days out`, remindDate(new Date(2026, 11, 13)) === '2026-12-17');
ok('crosses a month', remindDate(new Date(2026, 11, 30)) === '2027-01-03');

console.log('emails');
const coach = { name: 'Karl Smith', school: 'Test College' };
const profile = { name: 'Jordan Lee', grad_year: '2027', position: 'OL', phone: '(555) 555-0123', profile_link: 'recruitgrid.app/jordan', school: 'Central HS' };
for (const [kind, e] of Object.entries(X_EMAILS)) {
  const body = fillMergeTags(e.body, coach, profile);
  ok(`${kind}: greets the coach, no tags left`, body.startsWith('Hi Coach Smith,') && !body.includes('{{'), body);
  ok(`${kind}: phone under the name`, /Jordan Lee\n\(555\) 555-0123/.test(body), body);
}
ok('follow-up subject says where it came from', fillMergeTags(X_EMAILS.followup.subject, coach, profile).endsWith('Following up from X'));
ok('thank-you subject', fillMergeTags(X_EMAILS.thanks.subject, coach, profile).endsWith('Thank you for the call'));

if (failures) { console.log(`\n${failures} FAILED`); process.exit(1); }
console.log('\nall ok');
