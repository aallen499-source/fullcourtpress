// Return note helpers (lib/landing-school.js, Dec 14 2026).
const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const { markQuestionnaireSent, questionnaireSent, shortSchoolName } = await import('../lib/landing-school.js');
let failed = 0;
const ok = (name, cond) => { console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${name}`); if (!cond) failed++; };

ok('Auburn University -> Auburn', shortSchoolName('Auburn University') === 'Auburn');
ok('University of Alabama -> Alabama', shortSchoolName('University of Alabama') === 'Alabama');
ok('Kent State University -> Kent State', shortSchoolName('Kent State University') === 'Kent State');
ok('Boston College stays whole', shortSchoolName('Boston College') === 'Boston College');
ok('The Ohio State University -> Ohio State', shortSchoolName('The Ohio State University') === 'Ohio State');
ok('empty stays empty', shortSchoolName('') === '');

const now = Date.parse('2026-12-15T12:00:00Z');
ok('nothing sent at first', !questionnaireSent('auburn-university', now));
markQuestionnaireSent('auburn-university', now);
ok('sent after Yes', questionnaireSent('auburn-university', now + 3600000));
ok('only that school', !questionnaireSent('samford-university', now));
ok('forgotten after two weeks', !questionnaireSent('auburn-university', now + 15 * 86400000));
markQuestionnaireSent('../evil', now);
ok('a bad slug is ignored', !Object.keys(JSON.parse(store.get('rg-qsent'))).some((k) => k.includes('/')));
store.set('rg-qsent', 'not json');
ok('broken storage reads as nothing sent', !questionnaireSent('auburn-university', now));

if (failed) { console.log(`\n${failed} failed`); process.exit(1); }
console.log('\nreturn note: all passed');
