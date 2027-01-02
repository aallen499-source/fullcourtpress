// The graduation years offered in setup and the quiz (lib/grad-years.js).
// Run: node scripts/test-grad-years.mjs
import { createJiti } from 'jiti';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const jiti = createJiti(import.meta.url, { alias: { '@': root }, moduleCache: true, fsCache: false });
const { beforeHighSchool, gradYearOptions, opensOn, youngerError } = await jiti.import(`${root}/lib/grad-years.js`);
const { gradeLabel } = await jiti.import(`${root}/lib/quiz.js`);
let failed = 0;
const ok = (name, cond) => { console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${name}`); if (!cond) failed++; };

const dec31 = new Date(2026, 11, 31), jan1 = new Date(2027, 0, 1), jul31 = new Date(2027, 6, 31), aug1 = new Date(2027, 7, 1);

ok('the list on Dec 31', gradYearOptions(dec31).join() === '2026,2027,2028,2029,2030');
ok('January 1 adds nobody younger', gradYearOptions(jan1).join() === '2027,2028,2029,2030');
ok('a new school year moves it on in August', gradYearOptions(jul31).at(-1) === '2030' && gradYearOptions(aug1).at(-1) === '2031');
ok('the youngest choice is always a freshman', [dec31, jan1, jul31, aug1].every((d) => gradeLabel(gradYearOptions(d).at(-1), d) === 'Freshman'));
ok('a saved year the list doesn’t have is kept, in order', gradYearOptions(jan1, '2026')[0] === '2026' && gradYearOptions(jan1, '2031').at(-1) === '2031' && gradYearOptions(jan1, '2028').length === 4);
ok('8th graders and younger are before high school', ['2031', '2032', 2033, 'Class of 2031'].every((g) => beforeHighSchool(g, jan1)));
ok('freshmen and up, graduates and blanks are not', ['2026', '2027', '2030', 2030, '', null, undefined, 'soon'].every((g) => !beforeHighSchool(g, jan1)));
ok('an 8th grader can join in August', beforeHighSchool('2031', jul31) && !beforeHighSchool('2031', aug1));
ok('the day it opens is the day the rule lets them in', opensOn('2031') === 'August 1, 2027' && opensOn('Class of 2032') === 'August 1, 2028' && ['2031', '2032'].every((g) => !beforeHighSchool(g, new Date(opensOn(g))) && beforeHighSchool(g, new Date(new Date(opensOn(g)) - 1))));
ok('the list and the check agree', [dec31, jan1, jul31, aug1].every((d) => gradYearOptions(d).every((y) => !beforeHighSchool(y, d)) && beforeHighSchool(Number(gradYearOptions(d).at(-1)) + 1, d)));
ok('the message names the last year allowed', /2030 yet/.test(youngerError(jan1)) && /2031 yet/.test(youngerError(aug1)));
ok('My Info refuses a younger year on save and on publish', (readFileSync(`${root}/app/app/page.jsx`, 'utf8').match(/if \(beforeHighSchool\(infoForm\.gradYear\)\)/g) || []).length === 2);
ok('setup and the quiz both use this list', ['app/app/SetupWizard.jsx', 'app/quiz/QuizClient.jsx'].every((f) => /gradYearOptions\(/.test(readFileSync(`${root}/${f}`, 'utf8'))));

if (failed) { console.log(`\n${failed} failed`); process.exit(1); }
console.log('\ngrad years: all passed');
