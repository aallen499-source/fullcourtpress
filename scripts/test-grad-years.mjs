// The graduation years offered in setup and the quiz (lib/grad-years.js).
// Run: node scripts/test-grad-years.mjs
import { createJiti } from 'jiti';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const jiti = createJiti(import.meta.url, { alias: { '@': root }, moduleCache: true, fsCache: false });
const { gradYearOptions } = await jiti.import(`${root}/lib/grad-years.js`);
const { gradeLabel } = await jiti.import(`${root}/lib/quiz.js`);
let failed = 0;
const ok = (name, cond) => { console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${name}`); if (!cond) failed++; };

const dec31 = new Date(2026, 11, 31), jan1 = new Date(2027, 0, 1), jul31 = new Date(2027, 6, 31), aug1 = new Date(2027, 7, 1);

ok('the list on Dec 31', gradYearOptions(dec31).join() === '2026,2027,2028,2029,2030,2031,2032');
ok('January 1 adds nobody younger', gradYearOptions(jan1).join() === '2027,2028,2029,2030,2031,2032');
ok('a new school year moves it on in August', gradYearOptions(jul31).at(-1) === '2032' && gradYearOptions(aug1).at(-1) === '2033');
ok('the youngest choice is always 7th grade', [dec31, jan1, jul31, aug1].every((d) => gradeLabel(gradYearOptions(d).at(-1), d) === '7th grade'));
ok('a saved year the list no longer has is kept, in order', gradYearOptions(jan1, '2026')[0] === '2026' && gradYearOptions(jan1, '2034').at(-1) === '2034' && gradYearOptions(jan1, '2028').length === 6);
ok('setup and the quiz both use this list', ['app/app/SetupWizard.jsx', 'app/quiz/QuizClient.jsx'].every((f) => /gradYearOptions\(/.test(readFileSync(`${root}/${f}`, 'utf8'))));

if (failed) { console.log(`\n${failed} failed`); process.exit(1); }
console.log('\ngrad years: all passed');
