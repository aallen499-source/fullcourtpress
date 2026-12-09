// The coach-email helper: lib/coach-line.js. Added 2026-12-08.
// No database and no real Claude call.

const { stateOfSchool, cleanWords, lineFacts, cleanLines, writeCoachLines, COACH_LINE_SYSTEM, COACH_LINE_DAILY } =
  await import('../lib/coach-line.js');
const { summarizeWeek, weekBounds, numbersForPage } = await import('../lib/weekly-read.js');

let failures = 0;
const ok = (label, cond, detail = '') => {
  console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${label}${cond || !detail ? '' : `   (${detail})`}`);
  if (!cond) failures++;
};
const at = (iso) => Date.parse(iso);
const NOW = at('2026-12-09T20:00:00Z');

console.log('coach line: facts');
ok('a school\'s state comes from the data', stateOfSchool('Abilene Christian University') === 'TX', stateOfSchool('Abilene Christian University'));
ok('an unknown school has no state rather than a guess', stateOfSchool('Made Up Tech') === '');
ok('their words lose addresses, phones and links', cleanWords('email me at kid@x.com or 702-555-1234, see https://hudl.com/x. close to home') === 'email me at or , see close to home', cleanWords('email me at kid@x.com or 702-555-1234, see https://hudl.com/x. close to home'));

const profile = { name: 'Massimo Rossi', login_email: 'm@x.com', phone: '7025551234', school: 'Bishop Gorman', sport: 'Football', position: 'K/P', grad_year: 2028, school_state: 'tx', intended_major: 'Nursing', gpa: 3.9 };
const coach = { school: 'Abilene Christian University', level: 'D1', tier: 'dream', link_first_opened_at: '2026-12-01T00:00:00Z', last_emailed_at: '2026-11-20T18:00:00Z', questionnaire_submitted_at: '2026-12-02T18:00:00Z' };
const f = lineFacts({
  purpose: "[One line on why this program specifically: a style of play, a major, a player you've watched.]",
  profile,
  coach,
  camp: { name: 'ACU Specialist Camp', date: '2027-06-12', saved: true },
  newFilmAt: '2026-12-01T18:00:00Z',
  words: 'close to home, want to study nursing',
  now: NOW,
});
const sent = JSON.stringify(f);
ok('no name, email, phone, high school or GPA', !/Massimo|Rossi|m@x|7025551234|Bishop|Gorman|3\.9/.test(sent), sent);
ok('no dream/target/safety and nothing about profile opens', !/dream|target|safety|opened/i.test(sent));
ok('the line\'s purpose without the brackets', f.line.startsWith('One line on why') && !f.line.includes('['));
ok('same state as home', f.school.state === 'TX' && f.school.sameStateAsHome === true && f.athlete.homeState === 'TX');
ok('history with the school', f.withThisSchool.emailedBefore === 'November 20' && f.withThisSchool.questionnaireDone === 'December 2');
ok('a saved camp that is coming up', f.withThisSchool.camp?.saved === true && f.withThisSchool.camp.when === 'coming up' && f.withThisSchool.camp.date === 'June 12', JSON.stringify(f.withThisSchool.camp));
ok('new film in the last 45 days', f.newFilm === 'added December 1');
ok('their words go in', f.theirWords === 'close to home, want to study nursing');
const bare = lineFacts({ profile: {}, coach: { school: 'Made Up Tech' }, camp: { name: 'x', date: 'soon' }, newFilmAt: '2026-01-01T00:00:00Z', now: NOW });
ok('nothing on file: no camp, no old film, no made-up state', bare.withThisSchool.camp === null && bare.newFilm === null && bare.school.state === '' && !bare.school.sameStateAsHome);

console.log('coach line: what comes back');
const c1 = cleanLines({ lines: ['I want to stay close to home in Texas — and study nursing!', 'I want to stay close to home in Texas — and study nursing!', 'Second line here.', 'Third line here.', 'Fourth line here.'], ask: 'x' });
ok('dashes and exclamation marks are fixed', c1.lines[0] === 'I want to stay close to home in Texas, and study nursing.', c1.lines[0]);
ok('repeats dropped, three at most, no question when there are lines', c1.lines.length === 3 && c1.ask === '');
const c2 = cleanLines({ lines: [], ask: 'What made you add Abilene Christian to your list?' });
ok('no lines: the question back', c2.lines.length === 0 && /What made you add/.test(c2.ask));
ok('no lines and no question: a plain one', cleanLines({ lines: [], ask: '' }).ask === 'What made you add this school to your list?');

console.log('coach line: the call (fake client)');
let req = null;
const fake = { beta: { messages: { create: async (r) => { req = r; return { stop_reason: 'end_turn', model: r.model, usage: { input_tokens: 1400, output_tokens: 300 }, content: [{ type: 'text', text: JSON.stringify({ lines: ['I want to stay close to home in Texas and study nursing.'], ask: '' }) }] }; } } } };
const out = await writeCoachLines(f, { client: fake });
ok('quick effort, its own instructions and the facts', req.output_config.effort === 'low' && req.system === COACH_LINE_SYSTEM && /"theirWords": "close to home/.test(req.messages[0].content));
ok('comes back as lines', out.lines.length === 1 && out.ask === '' && out.usage.input === 1400);
ok('the major is never tied to the school, and no made-up feelings (Dec 8 live test)', /Never tie it to the school/.test(COACH_LINE_SYSTEM) && /could see myself/.test(COACH_LINE_SYSTEM));
ok('the instructions forbid inventing and have no dash', /Never invent anything about the program/.test(COACH_LINE_SYSTEM) && /never say they are going/.test(COACH_LINE_SYSTEM) && !/[–—]/.test(COACH_LINE_SYSTEM));
ok('a daily limit is set', COACH_LINE_DAILY === 20);

const { earlyAccess, COACH_LINE_FOR_ALL } = await import('../lib/early-access.js');
const owners = ['Angela@Example.com'];
ok('the owner can use it', earlyAccess({ is_owner: true }).coachLine);
ok('so can a family account she is the confirmed parent on', earlyAccess({ parent_email: 'angela@example.com', parent_confirmed_email: 'angela@example.com' }, owners).coachLine);
ok('not an unconfirmed one', earlyAccess({ parent_email: 'angela@example.com', parent_confirmed_email: null }, owners).coachLine === COACH_LINE_FOR_ALL);
ok(COACH_LINE_FOR_ALL ? 'everyone can use it' : 'other families can\'t yet (Angela first)', earlyAccess({ parent_email: 'mom@x.com', parent_confirmed_email: 'mom@x.com' }, owners).coachLine === COACH_LINE_FOR_ALL && earlyAccess(null, owners).coachLine === COACH_LINE_FOR_ALL);

console.log('coach line: the Monday read counts it');
const bounds = weekBounds(at('2026-12-14T20:00:00Z'));
const week = summarizeWeek({
  profiles: [{ id: 'a1', name: 'A', created_at: '2026-11-01T00:00:00Z', login_email: 'a@x.com' }, { id: 'own', is_owner: true, login_email: 'me@x.com' }],
  lineUses: [
    { user_id: 'a1', created_at: '2026-12-09T18:00:00Z', input_tokens: 1500, output_tokens: 300 },
    { user_id: 'a1', created_at: '2026-12-10T18:00:00Z', input_tokens: 1500, output_tokens: 300 },
    { user_id: 'own', created_at: '2026-12-09T18:00:00Z', input_tokens: 1500, output_tokens: 300 },
  ],
  bounds,
  now: at('2026-12-14T20:00:00Z'),
});
ok('presses by real athletes only, with the cost', week.facts.coachEmailHelper.presses === 2 && week.facts.coachEmailHelper.athletes === 1 && week.facts.coachEmailHelper.costDollars === 0.02, JSON.stringify(week.facts.coachEmailHelper));
ok('the start date is given', week.facts.coachEmailHelper.began === 'Wednesday, December 9');
ok('and shows on the page', numbersForPage(week.facts).some(([k, v]) => k === 'Coach-email helper' && v === '2 presses by 1 athlete, $0.02 (began Wednesday, December 9)'));

if (failures) {
  console.log(`\n${failures} coach line check(s) failed`);
  process.exit(1);
}
console.log('coach line: all good');
