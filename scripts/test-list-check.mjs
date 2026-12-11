// The morning list check: lib/list-check.js and lib/list-note-writer.js.
// No database and no real Claude call: the writer is tested with a fake client.

const {
  classifyTitle, nearbyStates, athleteGender, nearbyPrograms, questionnaireMatcher,
  profileGaps, checkList, stalledAccounts, oneNotePerAthlete, byPriority, describeFacts, WORTH_WRITING,
} = await import('../lib/list-check.js');
const { cleanNote, writeListNote, SYSTEM_PROMPT, LIST_NOTE_MODEL } = await import('../lib/list-note-writer.js');

let failures = 0;
const ok = (label, cond, detail = '') => {
  console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${label}${cond || !detail ? '' : `   (${detail})`}`);
  if (!cond) failures++;
};

console.log('list check: who they added');
ok('an assistant athletic trainer is not a coach (Kingston, Miami)', classifyTitle('Assistant Athletic Trainer, Football') === 'support');
ok('football operations is not a coach (Kingston, Notre Dame)', classifyTitle('Director of Football Operations') === 'support');
ok('a basketball operations AD is not a coach (Jamario, TCU)', classifyTitle('Assistant Athletics Director, Men’s Basketball Operations') === 'support');
ok('a strength coach is not the recruiting contact', classifyTitle('Head Football Strength and Conditioning Coach') === 'support');
ok('"Assistant Coach / Director of Operations" is a coach', classifyTitle('Assistant Coach / Director of Operations') === 'coach');
ok('a head coach with an office title is a coach', classifyTitle('Head Volleyball Coach / Assistant Athletic Director for Gameday Operations') === 'coach');
ok('player personnel is recruiting', classifyTitle('Director of Player Personnel') === 'recruiting');
ok('a recruiting content job is recruiting, not "content"', classifyTitle('Football Recruiting Content Specialist') === 'recruiting');
ok('a position coach is a coach', classifyTitle('Wide Receivers Coach') === 'coach');
ok('a graduate assistant is left alone', classifyTitle('Graduate Assistant') === 'coach');
ok('a general manager is unknown, never flagged', classifyTitle('General Manager') === '');
ok('an analyst is unknown, never flagged', classifyTitle('Senior Offensive Analyst') === '');
ok('no title is unknown', classifyTitle('') === '');

console.log('list check: nearby programs');
ok('Illinois reaches Missouri (Collinsville is by St. Louis)', nearbyStates('IL').includes('MO') && nearbyStates('il')[0] === 'IL');
ok('outside the US gives nothing', nearbyStates('BC').length === 0);
ok('football is men', athleteGender({ sport: 'football' }) === 'men');
ok('softball is women', athleteGender({ sport: 'softball' }) === 'women');
ok('soccer from the roster text', athleteGender({ sport: 'soccer', coaches: [{ sport: "Women's Soccer" }] }) === 'women');
ok('soccer from the coaches they picked', athleteGender({ sport: 'soccer', contactGenders: ['men', 'men', 'women'] }) === 'men');
ok('soccer with no signal is unknown', athleteGender({ sport: 'soccer' }) === '');
const contacts = [
  { school: 'Missouri State University', state: 'MO', assoc: 'NCAA', gender: '' },
  { school: 'McKendree University', state: 'IL', assoc: 'NCAA', gender: '' },
  { school: 'McKendree University', state: 'IL', assoc: 'NCAA', gender: '' },
  { school: 'Illinois College', state: 'IL', assoc: 'NCAA', gender: 'women' },
  { school: 'Lindenwood University', state: 'MO', assoc: 'NCAA', gender: 'both' },
  { school: 'University of Illinois Urbana-Champaign', state: 'IL', assoc: 'NCAA', gender: '' },
  { school: 'Graceland University', state: 'IA', assoc: 'NAIA', gender: '' },
  { school: 'Far Away State', state: 'CA', assoc: 'NCAA', gender: '' },
];
const div = (s) => ({ 'McKendree University': 'D2', 'Missouri State University': 'D1' })[s] || '';
const near = nearbyPrograms({ state: 'IL', gender: 'men', contacts, listKeys: new Set(['illinoisurbanachampaign']), divisionOf: div });
const names = near.map((n) => n.school);
ok('home state first', near[0].state === 'IL', names.join(', '));
ok('one row per school', names.filter((n) => n === 'McKendree University').length === 1);
ok('a women-only program is never offered to a boy', !names.includes('Illinois College'));
ok('"both" counts for either', names.includes('Lindenwood University'));
ok('schools already on the list are left out', !names.includes('University of Illinois Urbana-Champaign'));
ok('far states are left out', !names.includes('Far Away State'));
ok('division from the lists, association otherwise', near.find((n) => n.school === 'McKendree University').level === 'D2' && near.find((n) => n.school === 'Graceland University').level === 'NAIA' && near.find((n) => n.school === 'Lindenwood University').level === 'NCAA');
ok('no gender, no suggestions', nearbyPrograms({ state: 'IL', gender: '', contacts, listKeys: new Set(), divisionOf: div }).length === 0);

console.log('list check: questionnaires');
const qRows = [
  ['West Alabama', 'AL', 'D2', 'Men', 'Football', 'https://q/wa'],
  ['Duke', 'NC', 'D1', 'Men', 'Soccer', 'https://q/duke-m'],
  ['Duke', 'NC', 'D1', 'Women', 'Soccer', 'https://q/duke-w'],
  ['Rice', 'TX', 'D1', 'Both', 'Track & Field', 'https://q/rice'],
];
ok('football matches football', !!questionnaireMatcher(qRows, 'football', 'men')('University of West Alabama'));
ok('basketball never gets the football form', !questionnaireMatcher(qRows, 'basketball', 'men')('West Alabama'));
ok('men and women forms, gender unknown: no match', !questionnaireMatcher(qRows, 'soccer', '')('Duke'));
ok('men and women forms, gender known: the right one', questionnaireMatcher(qRows, 'soccer', 'women')('Duke')?.[5] === 'https://q/duke-w');
ok('track matches "Track & Field"', !!questionnaireMatcher(qRows, 'track', '')('Rice University'));

console.log('list check: profile gaps');
ok('football wants weight (Paxton)', profileGaps({ sport: 'Football', public_published: true, position: 'OL', height: '6’2', gpa: '4.0' }, { hasFilm: true }).join() === 'weight');
ok('unpublished comes first', profileGaps({ sport: 'Track & Field', gpa: '3.5' })[0] === 'published');
ok('track does not ask for film', !profileGaps({ sport: 'Track & Field', public_published: true, gpa: '3.5' }).includes('film'));

console.log('list check: one account (a Kingston-like list)');
const kingston = {
  profile: {
    name: 'Kingston Anderson', sport: 'Football', position: 'WR', grad_year: '2028', school_state: 'IL',
    height: '6’2', weight: '', gpa: '4.0', public_published: true, role: 'athlete',
  },
  coaches: [
    { school: 'Miami', level: 'D1', status: 'contacted', email: 'Trainer@Miami.edu', sport: 'Football' },
    { school: 'Notre Dame', level: 'D1', status: 'contacted', email: 'ops@nd.edu', sport: 'Football' },
    { school: 'Ohio State', level: 'D1', status: 'contacted', email: 'hc@osu.edu', sport: 'Football' },
    { school: 'Ohio State', level: 'D1', status: 'contacted', email: 'at@osu.edu', sport: 'Football' },
    { school: 'West Alabama', level: 'D1', status: 'not_contacted', email: '', sport: 'Football' },
  ],
  contactByEmail: new Map([
    ['trainer@miami.edu', [{ title: 'Assistant Athletic Trainer, Football', sport: 'football', gender: '' }]],
    ['ops@nd.edu', [{ title: 'Director of Football Operations', sport: 'football', gender: '' }]],
    ['hc@osu.edu', [{ title: 'Head Football Coach', sport: 'football', gender: '' }]],
    ['at@osu.edu', [{ title: 'Assistant Athletic Trainer', sport: 'football', gender: '' }]],
  ]),
  questionnaires: qRows,
  nearbyContacts: contacts,
  divisionOf: div,
  hasFilm: true,
};
const k = checkList(kingston);
const ids = k.findings.map((f) => f.id);
const wrong = k.findings.find((f) => f.id === 'wrong_contact');
ok('flags Miami and Notre Dame', wrong?.schools.map((s) => s.school).join() === 'Miami,Notre Dame', JSON.stringify(wrong));
ok('a trainer next to the head coach is fine (Ohio State)', !wrong.schools.some((s) => s.school === 'Ohio State'));
ok('all D1', ids.includes('all_d1'));
ok('questionnaire available at West Alabama', k.findings.find((f) => f.id === 'questionnaires')?.schools.join() === 'West Alabama');
ok('has emailed some, so no "none emailed"', !ids.includes('none_emailed'));
ok('weight missing for a football player', k.findings.find((f) => f.id === 'profile_gaps')?.missing.join() === 'weight');
ok('worth writing', k.score >= WORTH_WRITING, k.score);
ok('nearby offered for an all-D1 list', k.facts.nearby.length > 0 && !k.facts.nearby.some((n) => n.school === 'Illinois College'));
const sent = JSON.stringify(k.facts);
ok('first name only', k.facts.athlete.firstName === 'Kingston' && !sent.includes('Anderson'));
ok('no email addresses leave the site', !/@/.test(sent));
ok('titles are kept, so the note can name the job', k.facts.list.find((s) => s.school === 'Miami').contactTitles[0] === 'Assistant Athletic Trainer, Football');
const quiet = checkList({ ...kingston, coaches: kingston.coaches.slice(2, 4), questionnaires: [] });
ok('a short, healthy list with nothing wrong is not worth a note', quiet.score < WORTH_WRITING, JSON.stringify(quiet.findings));

console.log('list check: who gets a note today');
const now = Date.parse('2026-12-08T15:00:00Z');
const days = (n) => new Date(now - n * 86400000).toISOString();
const profiles = [
  { id: 'owner', is_owner: true, login_email: 'angela@example.com', created_at: days(100) },
  { id: 'son', parent_email: 'Angela@example.com', created_at: days(100), grad_year: '2028' },
  { id: 'test', login_email: 'angela@icloud.example', created_at: days(100) },
  { id: 'ready', created_at: days(30), grad_year: '2027' },
  { id: 'fresh', created_at: days(2), grad_year: '2027' },
  { id: 'busy', created_at: days(30), grad_year: '2027' },
  { id: 'wrote', created_at: days(30), grad_year: '2027' },
  { id: 'noted', created_at: days(30), grad_year: '2027' },
  { id: 'grad', created_at: days(300), grad_year: '2026' },
  { id: 'coachacct', role: 'coach', created_at: days(30) },
  { id: 'optout', email_reminders: false, created_at: days(30) },
  { id: 'empty', created_at: days(30) },
];
const roster = ['son', 'test', 'ready', 'fresh', 'wrote', 'noted', 'grad', 'coachacct', 'optout']
  .map((u) => ({ user_id: u, created_at: days(20) }))
  .concat([{ user_id: 'busy', created_at: days(20), updated_at: days(1) }]);
const picked = stalledAccounts({
  profiles,
  coaches: roster,
  lastSentAt: new Map([['wrote', days(1)]]),
  lastNoteAt: new Map([['noted', days(10)]]),
  now,
}).map((p) => p.id);
ok('only the stalled, unbothered athlete', picked.join() === 'ready', picked.join());

// Note drafting only (2026-12-10): at most two notes ever, nothing mid-challenge,
// nothing within two days of an automatic RecruitGrid email.
const base = profiles.find((p) => p.id === 'ready');
const extra = [
  { ...base, id: 'twice' },
  { ...base, id: 'challenge', challenge_started_at: days(6), challenge_day: 5 },
  { ...base, id: 'nudged', setup_nudge1_at: days(1) },
  { ...base, id: 'oldnudge', first_email_nudge1_at: days(5) },
];
const forNote = (ps) => stalledAccounts({
  profiles: ps,
  coaches: roster.concat(extra.map((p) => ({ user_id: p.id, created_at: days(20) }))),
  sentNotes: new Map([['twice', 2]]),
  forNote: true,
  now,
}).map((p) => p.id);
const pickedForNote = forNote([base, ...extra]);
ok('notes: two sent is the limit, mid-challenge and just-nudged wait', pickedForNote.join() === 'ready,oldnudge', pickedForNote.join());
const plain = stalledAccounts({ profiles: [base, ...extra], coaches: roster.concat(extra.map((p) => ({ user_id: p.id, created_at: days(20) }))), sentNotes: new Map([['twice', 2]]), now }).map((p) => p.id);
ok('the Monday read still counts every stalled list', plain.length === 5, plain.join());

const dupes = oneNotePerAthlete([
  { userId: 'a', fullName: 'GabrielMaddox Smith', lastTouch: 1, facts: { athlete: { classOf: '2029', state: 'KS' } } },
  { userId: 'b', fullName: 'Gabriel-Maddox Smith', lastTouch: 2, facts: { athlete: { classOf: '2029', state: 'KS' } } },
  { userId: 'c', fullName: 'Cooper Jones', lastTouch: 1, facts: { athlete: { classOf: '2029', state: 'KS' } } },
]).map((c) => c.userId);
ok('one note for a family that signed up twice, the newer account', dupes.join() === 'b,c', dupes.join());
const order = [
  { score: 5, facts: { athlete: { classOf: '2029' } } },
  { score: 6, facts: { athlete: { classOf: '2029' } } },
  { score: 6, facts: { athlete: { classOf: '2027' } } },
].sort(byPriority).map((c) => `${c.score}/${c.facts.athlete.classOf}`);
ok('most to say first, then the nearest class year', order.join() === '6/2027,6/2029,5/2029', order.join());

console.log('list check: the summary on /outreach');
const d = describeFacts(k.facts);
ok('names the non-coaches', d.found[0].startsWith('Not a coach: Miami (Assistant Athletic Trainer, Football); Notre Dame'), d.found[0]);
ok('no serial comma in lists', describeFacts({ findings: [{ id: 'questionnaires', schools: ['A', 'B', 'C'] }] }).found[0] === 'Questionnaire not done: A, B and C');

console.log('list note: cleaning a draft');
const facts = { nearby: [{ school: 'McKendree University' }, { school: 'Missouri State University' }] };
const good = cleanNote({ subject: 'Your list', body: 'Hi Kingston,\n\nTry McKendree.\n\nAngela\nRecruitGrid', suggested_schools: ['McKendree University'] }, facts);
ok('a clean draft passes untouched', good.ok && good.warnings.length === 0 && good.body.endsWith('Angela\nRecruitGrid'));
const stray = cleanNote({ subject: 'Your list', body: 'Try Harvard.', suggested_schools: ['Harvard University'] }, facts);
ok('a school the data never offered is refused', !stray.ok && /Harvard/.test(stray.reason));
const dashed = cleanNote({ subject: 'Your list — two fixes', body: 'Hi,\n\nGood start — now email them.\n\nAngela\nRecruitGrid', suggested_schools: [] }, facts);
ok('dashes become commas, with a warning', dashed.ok && !/[–—]/.test(dashed.subject + dashed.body) && dashed.warnings.some((w) => /Dashes/.test(w)));
const unsigned = cleanNote({ subject: 'Hi', body: 'Hi,\n\nEmail one coach this week.', suggested_schools: [] }, facts);
ok('the sign-off is added when missing', unsigned.body.endsWith('\n\nAngela\nRecruitGrid'));
const salesy = cleanNote({ subject: 'Hi', body: 'Upgrade at https://recruitgrid.app for $79.', suggested_schools: [] }, facts);
ok('links and money are flagged', salesy.warnings.some((w) => /link/.test(w)) && salesy.warnings.some((w) => /money/.test(w)));
const counted = cleanNote({ subject: 'Nicholas, your list and three next steps', body: 'Hi Nicholas,\n\nEmail TCU.\n\nAngela\nRecruitGrid', suggested_schools: [] }, facts);
ok('a subject that counts steps is flagged', counted.warnings.some((w) => /counts steps/.test(w)));
const uncounted = cleanNote({ subject: 'Nicholas, your list and a few next steps', body: 'Hi Nicholas,\n\nEmail TCU.\n\nAngela\nRecruitGrid', suggested_schools: [] }, facts);
ok('"a few next steps" is not flagged', uncounted.warnings.length === 0, uncounted.warnings);
const d1Line = 'Hi Matthew,\n\nMost college players compete outside D1, so look at D3 too.\n\nAngela\nRecruitGrid';
const mixed = cleanNote({ subject: 'Your list', body: d1Line, suggested_schools: [] }, { ...facts, list: [{ level: 'NAIA' }, { level: 'D2' }, { level: 'D2' }] });
ok('"outside D1" is flagged when the list is not all D1', mixed.warnings.some((w) => /outside D1/.test(w)));
const allD1 = cleanNote({ subject: 'Your list', body: d1Line, suggested_schools: [] }, { ...facts, list: [{ level: 'D1' }, { level: 'D1' }] });
ok('"outside D1" is fine when every school is D1', allD1.warnings.length === 0, allD1.warnings);

console.log('list note: the Claude call (fake client)');
let sentReq = null;
const fake = (reply, stop = 'end_turn') => ({
  beta: { messages: { create: async (req) => { sentReq = req; return { stop_reason: stop, model: req.model, usage: { input_tokens: 3000, output_tokens: 900 }, content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: JSON.stringify(reply) }] }; } } },
});
const note = await writeListNote(facts, { client: fake({ subject: 'Your list', body: 'Hi,\n\nTry McKendree.', suggested_schools: ['McKendree University'] }) });
ok('returns the cleaned note and usage', note.ok && note.body.endsWith('Angela\nRecruitGrid') && note.usage.input === 3000);
ok('uses Claude Opus 5.5', sentReq.model === LIST_NOTE_MODEL && LIST_NOTE_MODEL === 'claude-opus-5-5');
ok('structured output with the note schema', sentReq.output_config?.format?.type === 'json_schema' && sentReq.output_config.format.schema.required.includes('suggested_schools'));
ok('refusal fallback is on', sentReq.fallbacks === 'default' && sentReq.betas.includes('server-side-fallback-2026-07-01'));
ok('no tools: it can only use the facts it is given', !sentReq.tools);
ok('her rules are in the prompt', /em dash/.test(SYSTEM_PROMPT) && /"A, B and C"/.test(SYSTEM_PROMPT) && /not a pitch/.test(SYSTEM_PROMPT));
ok('the prompt itself has no dashes', !/[–—]/.test(SYSTEM_PROMPT));
let threw = '';
try { await writeListNote(facts, { client: fake({}, 'refusal') }); } catch (e) { threw = e.message; }
ok('a refusal is an error, not an empty note', /declined/.test(threw));
threw = '';
try { await writeListNote(facts, { client: fake({ subject: 'x', body: 'Try Yale.', suggested_schools: ['Yale'] }) }); } catch (e) { threw = e.message; }
ok('an invented school is an error', /not in the data/.test(threw));

if (failures) {
  console.log(`\n${failures} list check(s) failed`);
  process.exit(1);
}
console.log('list check: all good');
