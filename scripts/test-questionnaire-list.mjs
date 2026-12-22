// The questionnaire list the app and the public pages share
// (mergeQuestionnaires in lib/questionnaire-directory.js, Dec 21 2026).
import { createJiti } from 'jiti';
const jiti = createJiti(import.meta.url);
const { mergeQuestionnaires } = await jiti.import('../lib/questionnaire-directory.js');
const { QUESTIONNAIRES } = await jiti.import('../lib/questionnaires.js');
let failed = 0;
const ok = (name, cond, more = '') => { console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${name} ${more}`); if (!cond) failed++; };

const all = mergeQuestionnaires([]);
ok('almost every curated row survives', all.length > QUESTIONNAIRES.length * 0.98, `${all.length} of ${QUESTIONNAIRES.length}`);
const byLink = new Set(all.map((r) => r[5])).size;
ok('rows that share a link are kept', all.length - byLink > 400, `${all.length - byLink}`);
const keys = all.map((r) => `${r[0]}|${r[3]}|${r[4]}|${r[5]}`);
ok('every row has its own key in the app', new Set(keys).size === keys.length);
const sub = { school: 'Zz Test College', state: 'OH', level: 'D3', gender: 'Women', sport: 'Softball', url: 'https://z.example/f' };
const twoSports = mergeQuestionnaires([sub, { ...sub, sport: 'Volleyball' }, { ...sub }]).filter((r) => r[0] === sub.school);
ok('one form, two sports: two rows, no repeat', twoSports.length === 2);
ok('a blocked host is dropped', mergeQuestionnaires([{ ...sub, url: 'https://www.fieldlevel.com/x' }]).every((r) => r[0] !== sub.school));
if (failed) { console.log(`\n${failed} failed`); process.exit(1); }
console.log('\nquestionnaire list: all passed');
