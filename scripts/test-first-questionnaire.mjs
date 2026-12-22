// The first-questionnaire card on Today (lib/first-questionnaire.js, Dec 21 2026).
const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)) };
const { firstQuestionnaire, formsFor, landingListOf, readFirstQ, saveFirstQ } = await import('../lib/first-questionnaire.js');
let failed = 0;
const ok = (name, cond) => { console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${name}`); if (!cond) failed++; };

const rows = [
  ['Lakeview State University', 'OH', 'D1', 'Both', 'Football', 'https://a.example/fb'],
  ['Lakeview State University', 'OH', 'D1', 'Men', 'Soccer', 'https://a.example/ms'],
  ['Lakeview State University', 'OH', 'D1', 'Women', 'Soccer', 'https://a.example/ws'],
  ['Northfield College', 'OH', 'D3', 'Both', 'Football', 'https://b.example/all'],
  ['Northfield College', 'OH', 'D3', 'Both', 'Track & Field', 'https://b.example/all'],
  ['Blocked College', 'OH', 'D3', 'Both', 'Football', 'https://www.fieldlevel.com/x'],
];
const row = (o) => ({ id: o.school, status: 'not_contacted', tier: 'target', ...o });
const base = { rows, sport: 'Football', answers: 11 };
const landing = { name: 'Lakeview State University', level: 'D1', forms: [{ sport: 'Football', gender: 'Both', url: 'https://a.example/fb' }, { sport: 'Soccer', gender: 'Men', url: 'https://a.example/ms' }] };

let v = firstQuestionnaire({ ...base, landing });
ok('came for one school: that school, not on the list yet', v.phase === 'start' && v.cameFor && !v.coach && v.forms[0].url === 'https://a.example/fb');
v = firstQuestionnaire({ ...base, landing, coaches: [row({ school: 'Northfield College' }), row({ school: 'Lakeview State University' })] });
ok('came-for school already on the list goes first', v.coach?.school === 'Lakeview State University' && v.cameFor);
ok('no room on the free plan: use the list instead', firstQuestionnaire({ ...base, landing, canAdd: false, coaches: [row({ school: 'Northfield College' })] }).school === 'Northfield College');
ok('already said sent on the public page: no card', firstQuestionnaire({ ...base, landing: { ...landing, sent: true } }) === null);
ok('list page, no schools: pick one', firstQuestionnaire(base).phase === 'pick');
ok('schools but none with a form: pick one', firstQuestionnaire({ ...base, coaches: [row({ school: 'Nowhere College' })] }).phase === 'pick');
v = firstQuestionnaire({ ...base, coaches: [row({ school: 'Lakeview State University', tier: 'dream' }), row({ school: 'Northfield College' })] });
ok('a target school before a dream school', v.school === 'Northfield College' && !v.cameFor);
ok('one form for every sport still found for track', formsFor(rows, 'Northfield College', 'Track & Field')[0]?.url === 'https://b.example/all');
ok('trailing space in the sport is fine', formsFor(rows, 'Northfield College', 'Football ').length === 1);
ok('boys and girls forms both offered when unknown', formsFor(rows, 'Lakeview State University', 'Soccer').map((f) => f.team).join() === 'Boys,Girls');
ok('only the girls form when known', formsFor(rows, 'Lakeview State University', "Women's Soccer").map((f) => f.url).join() === 'https://a.example/ws');
ok('never another sport', formsFor(rows, 'Northfield College', 'Soccer').length === 0);
ok('no sport, no form', formsFor(rows, 'Northfield College', '').length === 0);
ok('blocked hosts never offered', formsFor(rows, 'Blocked College', 'Football').length === 0);
ok('a bad saved link is not opened', firstQuestionnaire({ ...base, coaches: [row({ school: 'Nowhere College', questionnaire_url: 'javascript:alert(1)' })] }).phase === 'pick');
ok('too few answers: no card yet', firstQuestionnaire({ ...base, landing, answers: 2 }) === null);

const nf = row({ school: 'Northfield College' });
v = firstQuestionnaire({ ...base, coaches: [nf], saved: { opened: { school: 'Northfield College', url: 'https://b.example/all' } } });
ok('after opening the form: asks if it was sent', v.phase === 'back' && v.openedUrl === 'https://b.example/all');
ok('opened another school: back to start', firstQuestionnaire({ ...base, coaches: [nf], saved: { opened: { school: 'Other', url: 'x' } } }).phase === 'start');
const sent = { ...nf, questionnaire_submitted_at: '2026-12-21T12:00:00Z' };
ok('marked sent: next step', firstQuestionnaire({ ...base, coaches: [sent] }).phase === 'sent');
ok('writes to the row with an address', firstQuestionnaire({ ...base, coaches: [sent, row({ id: 'c2', school: 'Northfield College', email: 'c@b.example' })] }).coach.id === 'c2');
ok('sent and a coach emailed: gone', firstQuestionnaire({ ...base, coaches: [{ ...sent, status: 'contacted' }] }) === null);
ok('closed: gone', firstQuestionnaire({ ...base, landing, saved: { closed: true } }) === null);

const u = (land) => ({ user_metadata: { rg_touch: { first: { land } } } });
ok('division page for their sport', landingListOf(u('questionnaires/d1/soccer'), 'Soccer')?.label === 'Division I soccer');
ok('track and field page', landingListOf(u('questionnaires/d2/track-and-field'), 'Track & Field')?.level === 'D2');
ok('a different sport says nothing', landingListOf(u('questionnaires/d1/soccer'), 'Football') === null);
ok('a school page is not a list', landingListOf(u('questionnaires/school/auburn-university'), 'Football') === null);

saveFirstQ('u1', { closed: true });
ok('remembered per account', readFirstQ('u1').closed === true && !readFirstQ('u2').closed);
store.set('rg-first-q-u1', 'not json');
ok('broken storage reads as new', !readFirstQ('u1').closed);

if (failed) { console.log(`\n${failed} failed`); process.exit(1); }
console.log('\nfirst questionnaire: all passed');
