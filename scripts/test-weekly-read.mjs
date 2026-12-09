// The Monday business read: lib/weekly-read.js. Added 2026-12-08.
// No database, no Stripe and no real Claude call.

const {
  weekBounds, isMondayPT, summarizeWeek, cleanRead, writeWeeklyRead, numbersForPage, describeDetails, readEmail,
  READ_SYSTEM_PROMPT,
} = await import('../lib/weekly-read.js');

let failures = 0;
const ok = (label, cond, detail = '') => {
  console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${label}${cond || !detail ? '' : `   (${detail})`}`);
  if (!cond) failures++;
};
const at = (iso) => Date.parse(iso);

console.log('weekly read: the week');
const mon = weekBounds(at('2026-12-14T20:00:00Z')); // Monday Dec 14, noon Pacific
ok('Monday noon reads Dec 7 to Dec 13', mon.label === 'Dec 7 to Dec 13' && mon.weekStart === '2026-12-07', `${mon.label} ${mon.weekStart}`);
ok('from midnight Pacific to midnight Pacific', mon.start === at('2026-12-07T08:00:00Z') && mon.end === at('2026-12-14T08:00:00Z'));
ok('the week before starts Nov 30', mon.prevStart === at('2026-11-30T08:00:00Z'));
ok('pressed on a Tuesday, it is still the last full week', weekBounds(at('2026-12-08T20:00:00Z')).label === 'Nov 30 to Dec 6');
const dst = weekBounds(at('2027-03-15T19:00:00Z'));
ok('the week clocks change ends at midnight daylight time', dst.start === at('2027-03-08T08:00:00Z') && dst.end === at('2027-03-15T07:00:00Z'), `${new Date(dst.start).toISOString()} ${new Date(dst.end).toISOString()}`);
ok('Monday noon Pacific is Monday', isMondayPT(at('2026-12-14T20:00:00Z')));
ok('Sunday 11 PM Pacific is not, though it is Monday in UTC', !isMondayPT(at('2026-12-14T07:00:00Z')));

console.log('weekly read: the numbers');
const W = (d) => `2026-12-${String(d).padStart(2, '0')}T18:00:00Z`; // a day in Dec, mid-day Pacific
const profiles = [
  { id: 'owner', name: 'Angela S', is_owner: true, login_email: 'angela@example.com', created_at: W(8) },
  { id: 'son', name: 'Jamario S', parent_email: 'angela@example.com', created_at: W(8), role: 'athlete' },
  { id: 'a1', name: 'Massimo Rossi', role: 'athlete', sport: 'Football', grad_year: 2028, created_at: W(8), public_published: true, login_email: 'm@x.com' },
  { id: 'a2', name: 'Teagan Lee', role: 'athlete', sport: 'Softball', grad_year: 2030, created_at: W(9), login_email: 't@x.com' },
  { id: 'p1', name: 'Rhonda Beard', role: 'parent', sport: 'Football', grad_year: 2027, created_at: W(10), login_email: 'r@x.com' },
  { id: 'old', name: 'Paxton Smolka', role: 'athlete', sport: 'Football', grad_year: 2027, created_at: W(1), login_email: 'p@x.com' },
];
const coaches = [
  { user_id: 'a1', created_at: W(8), last_emailed_at: W(9), link_first_opened_at: W(11) },
  { user_id: 'a1', created_at: W(8) },
  { user_id: 'a2', created_at: W(9) },
  { user_id: 'old', created_at: W(2), last_emailed_at: W(3) },
  { user_id: 'old', created_at: W(9), last_emailed_at: W(10), questionnaire_submitted_at: W(10) },
  { user_id: 'son', created_at: W(9), last_emailed_at: W(9) },
];
const subs = [
  { user_id: 'old', plan: 'Athlete gift', status: 'active', current_period_end: '2026-12-22T02:03:00Z' },
  { user_id: 'a1', plan: 'Athlete', status: 'active', current_period_end: '2027-12-10T00:00:00Z', stripe_customer_id: 'cus_1' },
];
const stripe = {
  checkouts: [{ userId: 'a1', plan: 'Athlete', amount: 79, playbook: false }, { userId: null, plan: 'Playbook', amount: 19, playbook: true }],
  moneyIn: 98,
  refunds: 0,
  cancels: [{ customer: 'cus_1', atPeriodEnd: true }],
};
const { facts, details } = summarizeWeek({
  profiles,
  touchById: new Map([['a1', { first: { source: 'google' } }], ['a2', { first: { source: 'instagram' } }]]),
  coaches,
  subs,
  sends: [{ user_id: 'old', kind: 'gift', sent_at: W(8) }, { user_id: 'a2', kind: 'list', sent_at: W(12) }],
  notes: [{ created_at: W(8), status: 'sent', decided_at: W(9), input_tokens: 5000, output_tokens: 1500 }],
  camps: [{ created_at: W(13), date: '2027-01-10' }, { created_at: W(1), date: '2027-06-11' }],
  stripe,
  bounds: mon,
  now: at('2026-12-14T20:00:00Z'),
});
ok('3 signups: her own and her family are left out', facts.signups.thisWeek === 3, facts.signups.thisWeek);
ok('by role', facts.signups.byRole.athlete === 2 && facts.signups.byRole.parent === 1);
ok('sources are tallied', facts.signups.bySource.length >= 1, JSON.stringify(facts.signups.bySource));
ok('of them, 2 added a school, 1 emailed a coach and 1 published', facts.thisWeeksSignupsSoFar.addedASchool === 2 && facts.thisWeeksSignupsSoFar.emailedACoach === 1 && facts.thisWeeksSignupsSoFar.publishedProfile === 1, JSON.stringify(facts.thisWeeksSignupsSoFar));
const lw = facts.athleteActivity.lastWeek;
ok('schools added last week, by 3 athletes (not her son)', lw.schoolsAdded === 4 && lw.athletesAddingSchools === 3, JSON.stringify(lw));
ok('coach emails logged last week, by 2 athletes', lw.coachEmailsLogged === 2 && lw.athletesEmailing === 2);
ok('one coach opened a profile, one questionnaire', lw.coachesOpenedAProfile === 1 && lw.questionnairesDone === 1);
ok('the week before is counted on its own', facts.athleteActivity.weekBefore.schoolsAdded === 1 && facts.athleteActivity.weekBefore.coachEmailsLogged === 1);
ok('money from Stripe: one purchase, a playbook, $98 in, one cancel', facts.money.newPurchases === 1 && facts.money.playbookSales === 1 && facts.money.moneyInDollars === 98 && facts.money.cancellations === 1);
ok('paying now counts payers, not the gift', facts.money.payingNow === 1 && facts.money.giftsActive === 1 && facts.money.giftsEnd === 'Monday, December 21');
ok('gift check-in drafts begin Sunday, December 13 (not Saturday)', facts.money.giftCheckInDrafts === 'began Sunday, December 13, 4 a morning', facts.money.giftCheckInDrafts);
ok('the automatic gift email goes Saturday, December 19', facts.money.giftEndingEmail === 'goes out on its own Saturday, December 19', facts.money.giftEndingEmail);
ok('the morning drafts start date is given', facts.outreach.morningDraftsBegan === 'Tuesday, December 8, after this week' || facts.outreach.morningDraftsBegan === 'Tuesday, December 8', facts.outreach.morningDraftsBegan);
ok('notes and drafts', facts.outreach.notesSentByKind.gift === 1 && facts.outreach.notesSentByKind.list === 1 && facts.outreach.draftsSent === 1);
ok('Claude cost is in dollars', facts.outreach.claudeCostDollars === 0.05, facts.outreach.claudeCostDollars);
ok('camps added last week and upcoming', facts.camps.addedLastWeek === 1 && facts.camps.upcoming === 2);
const sent = JSON.stringify(facts);
ok('nothing with a name or an address goes to Claude', !/Massimo|Rossi|Teagan|Rhonda|Paxton|Angela|@/.test(sent));
ok('names stay in the details for her', details.payers[0].name === 'Massimo' && details.cancels[0].name === 'Massimo' && details.cancels[0].atPeriodEnd);
ok('the names line reads plainly', describeDetails(details)[0] === 'New payers: Massimo (Athlete, $79)', describeDetails(details)[0]);
const noStripe = summarizeWeek({ profiles, coaches, subs, bounds: mon, stripe: { error: 'no key' }, now: at('2026-12-14T20:00:00Z') });
ok('without Stripe it says so instead of guessing', noStripe.facts.money.stripe === 'not available this time' && /no key/.test(describeDetails(noStripe.details).join()));

console.log('weekly read: the page');
const lines = numbersForPage(facts);
ok('every line has a label and a value', lines.length > 10 && lines.every(([k, v]) => k && v !== undefined && v !== ''));
ok('no serial comma in the numbers', !lines.some(([, v]) => /, \S+ and /.test(v) && /\w+, [^,]+, and /.test(v)));
ok('the signups line compares weeks', lines[0][1] === '3 (week before 1)', lines[0][1]);

console.log('weekly read: the write-up (fake client)');
let req = null;
const fake = (reply) => ({ beta: { messages: { create: async (r) => { req = r; return { stop_reason: 'end_turn', model: r.model, usage: { input_tokens: 2500, output_tokens: 900 }, content: [{ type: 'text', text: JSON.stringify(reply) }] }; } } } });
const good = { headline: 'Three signups and your first payer this month.', happened: ['3 signups, up from 0.'], means: 'Small numbers.', moves: [{ move: 'Send the gift notes.', why: '1 gift ends Monday.' }] };
const out = await writeWeeklyRead(facts, { client: fake(good) });
ok('uses the read instructions and the facts', req.system === READ_SYSTEM_PROMPT && /"thisWeek": 3/.test(req.messages[0].content));
ok('comes back whole', out.read.headline === good.headline && out.read.moves.length === 1 && out.warnings.length === 0);
const dashed = cleanRead({ ...good, means: 'Small numbers — one person is a swing.' });
ok('a dash becomes a comma, with a warning', !/—/.test(dashed.read.means) && dashed.warnings.length === 1);
let threw = '';
try { cleanRead({ headline: 'x', happened: [], means: '', moves: [] }); } catch (e) { threw = e.message; }
ok('an empty read is an error', /incomplete/.test(threw));
ok('the instructions have no dash and today\'s prices', !/[–—]/.test(READ_SYSTEM_PROMPT) && /\$79 a year or \$12 a month/.test(READ_SYSTEM_PROMPT) && /\$39 for 4 months/.test(READ_SYSTEM_PROMPT));
ok('the instructions forbid guessing at traffic', /like site traffic/.test(READ_SYSTEM_PROMPT));

const { SERIAL_COMMA, hasSerialComma } = await import('../lib/list-note-writer.js');
ok('a date is not a list (the second Dec 8 false alarm)', !hasSerialComma('13 gifts end Monday, December 21, and 10 lists are stalled.') && !hasSerialComma('It ends December 21, 2026, and then renews.'));
ok('a real list next to a date is still flagged', hasSerialComma('On Monday, December 21, email Utah, BYU, and UCLA.'));
ok('a real serial comma is flagged', SERIAL_COMMA.test('Questionnaires at Ole Miss, Utah, and UCLA.') && SERIAL_COMMA.test('dream, target, and safety'));
ok('her own style is not', !SERIAL_COMMA.test('Ole Miss, Utah and UCLA.'));
ok('a comma joining two sentences is not (the Dec 8 false alarm)', !SERIAL_COMMA.test('In the Marketing Hub, post one Instagram and Skool piece for football recruits walking through sending a first coach email, and link a few camps.'));
ok('the read knows gift notes carry no prices', /never carry prices or links/.test(READ_SYSTEM_PROMPT) && /Never suggest adding prices/.test(READ_SYSTEM_PROMPT));

console.log('weekly read: the email');
const mail = readEmail({ read: { ...good, headline: 'A <b>bold</b> week' }, details, label: mon.label });
ok('subject names the week', mail.subject === 'Your week at RecruitGrid, Dec 7 to Dec 13');
ok('text is escaped', /A &lt;b&gt;bold&lt;\/b&gt; week/.test(mail.html) && !/<b>bold<\/b>/.test(mail.html));
ok('names are in the email', /New payers: Massimo/.test(mail.html));

if (failures) {
  console.log(`\n${failures} weekly read check(s) failed`);
  process.exit(1);
}
console.log('weekly read: all good');
