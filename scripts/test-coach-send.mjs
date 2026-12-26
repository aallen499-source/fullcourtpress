// Send from RecruitGrid: lib/coach-send.js. Added 2026-12-08.
// No database and no real email.

const { coachAddresses, senderFor, checkDraft, sendPayload, sendErrorFor, sendBrake, readBrake, SPAM_NOTE, SEND_DAILY, ATHLETE_MAIL_DOMAIN } = await import('../lib/coach-send.js');
const { earlyAccess, COACH_SEND_FOR_ALL } = await import('../lib/early-access.js');
const { summarizeWeek, weekBounds, numbersForPage } = await import('../lib/weekly-read.js');

let failures = 0;
const ok = (label, cond, detail = '') => {
  console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${label}${cond || !detail ? '' : `   (${detail})`}`);
  if (!cond) failures++;
};

console.log('coach send: addresses');
ok('one address', JSON.stringify(coachAddresses(' Coach.Smith@ACU.edu ')) === '["coach.smith@acu.edu"]');
ok('a list in one field, cleaned and capped at three', coachAddresses('a@x.edu, b@x.edu; c@x.edu d@x.edu').length === 3);
ok('junk is dropped', coachAddresses('see staff page, n/a').length === 0 && coachAddresses('').length === 0);
ok('no header tricks', coachAddresses('a@x.edu\nbcc: everyone@x.com').every((a) => !/bcc|\n/.test(a)));

console.log('coach send: the sender');
const s1 = senderFor('Jordan Reyes');
ok('name on the From line, address on mail.recruitgrid.app', s1.from === 'Jordan Reyes <jordan.reyes@mail.recruitgrid.app>', s1.from);
ok('accents and odd characters', senderFor('José "JJ" Núñez-Ortiz').address === 'jose.jj.nunez.ortiz@mail.recruitgrid.app', senderFor('José "JJ" Núñez-Ortiz').address);
ok('no way to break the header', !/[<>"\r\n]/.test(senderFor('Evil <x@y.com>\r\nBcc: a@b.com').display));
ok('no name falls back safely', senderFor('').address === 'athlete@mail.recruitgrid.app');
ok('the domain is its own, not send. (Resend uses that for bounces)', ATHLETE_MAIL_DOMAIN === 'mail.recruitgrid.app');

console.log('coach send: the email');
ok('needs a subject and a body', checkDraft({ subject: '', body: 'x' }) && checkDraft({ subject: 'x', body: ' ' }) && !checkDraft({ subject: 'Hi', body: 'Hello' }));
const p = sendPayload({ name: 'Jordan Reyes', replyTo: 'jordan@gmail.com', to: ['coach@acu.edu'], parent: 'mom@gmail.com', subject: '2028 K/P\r\n| Austin, TX', body: 'Hi Coach,\r\n\r\nLine.\r\n' });
ok('to the coach only', JSON.stringify(p.to) === '["coach@acu.edu"]');
ok('replies go to the athlete', p.reply_to === 'jordan@gmail.com');
ok('a copy to the athlete and the parent', JSON.stringify(p.cc) === '["jordan@gmail.com","mom@gmail.com"]', JSON.stringify(p.cc));
ok('plain text, exactly as written', p.text === 'Hi Coach,\n\nLine.' && !('html' in p));
ok('the subject is one line', p.subject === '2028 K/P | Austin, TX');
const p2 = sendPayload({ name: 'J', replyTo: 'not an email', to: ['coach@acu.edu'], parent: '', subject: 'x', body: 'y' });
ok('no bad Reply-To or empty Cc', !('reply_to' in p2) && !('cc' in p2));

console.log('coach send: errors and limits');
ok('a setup problem says so, without blaming the athlete', sendErrorFor(403, 'The domain is not verified').setup && /isn’t set up yet/.test(sendErrorFor(403).text));
ok('a bad address points at the roster', /roster/.test(sendErrorFor(422).text));
ok('20 a day', SEND_DAILY === 20);
ok('Angela and her family first', earlyAccess({ is_owner: true }).coachSend && earlyAccess({ parent_email: 'a@x.com', parent_confirmed_email: 'a@x.com' }, ['a@x.com']).coachSend && earlyAccess({ is_owner: false }, ['a@x.com']).coachSend === COACH_SEND_FOR_ALL);

console.log('coach send: the brake');
const bounces = (n) => Array.from({ length: n }, () => ({ bounced_at: '2026-12-20T00:00:00Z', bounce_note: 'mailbox not found' }));
ok('today (1 of 55 bounced) keeps sending', sendBrake({ total: 55, bad: bounces(1) }) === '');
ok('nothing sent yet keeps sending', sendBrake({}) === '');
ok('2 bounces out of 5 is too few to judge', sendBrake({ total: 5, bad: bounces(2) }) === '');
ok('3 bounces out of 60 stops it', sendBrake({ total: 60, bad: bounces(3) }) === 'bounces');
ok('3 bounces out of 100 does not', sendBrake({ total: 100, bad: bounces(3) }) === '');
ok('one spam complaint stops it, whatever the volume', sendBrake({ total: 5000, bad: [{ bounced_at: null, bounce_note: SPAM_NOTE }] }) === 'complaint');
const fakeAdmin = ({ count = 0, rows = [], error = null }) => ({ from: () => ({ select: (_, o) => ({ gte: () => (o?.head ? Promise.resolve({ count, error }) : { or: () => Promise.resolve({ data: rows, error }) }) }) }) });
ok('read from the log', (await readBrake(fakeAdmin({ count: 60, rows: bounces(3) }))) === 'bounces' && (await readBrake(fakeAdmin({ count: 55, rows: bounces(1) }))) === '');
ok('if the log can’t be read it throws, and nothing is sent', await readBrake(fakeAdmin({ error: { message: 'down' } })).then(() => false, () => true));

console.log('coach send: the Monday read counts it');
const bounds = weekBounds(Date.parse('2026-12-14T20:00:00Z'));
const week = summarizeWeek({
  profiles: [{ id: 'a1', name: 'A', created_at: '2026-11-01T00:00:00Z', login_email: 'a@x.com' }],
  siteSends: [{ user_id: 'a1', sent_at: '2026-12-09T18:00:00Z' }, { user_id: 'a1', sent_at: '2026-12-10T18:00:00Z' }, { user_id: 'gone', sent_at: '2026-12-10T18:00:00Z' }],
  bounds,
  now: Date.parse('2026-12-14T20:00:00Z'),
});
ok('sends by real athletes', week.facts.sendFromSite.sends === 2 && week.facts.sendFromSite.athletes === 1, JSON.stringify(week.facts.sendFromSite));
ok('and on the page', numbersForPage(week.facts).some(([k, v]) => k === 'Sent from RecruitGrid' && v === '2 emails by 1 athlete'));

if (failures) {
  console.log(`\n${failures} coach send check(s) failed`);
  process.exit(1);
}
console.log('coach send: all good');
