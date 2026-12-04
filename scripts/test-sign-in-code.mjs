import { cleanCode, isCodeShaped, safeNext, SIGN_IN_CODE_LENGTH } from '../lib/sign-in-code.js';

let failures = 0;
const ok = (label, cond, detail = '') => {
  console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${label}${cond || !detail ? '' : `   (${detail})`}`);
  if (!cond) failures++;
};
console.log('sign-in code: what people type or paste');
ok('plain digits pass through', cleanCode('482913') === '482913');
ok('spaces and dashes are dropped', cleanCode(' 482 913 ') === '482913' && cleanCode('482-913') === '482913');
ok('the pasted subject line gives the code', cleanCode('482913 is your RecruitGrid code') === '482913');
ok('nothing in, nothing out', cleanCode(undefined) === '' && cleanCode(null) === '');
ok('never longer than 10 digits', cleanCode('1234567890123') === '1234567890');
ok('six digits is a code', isCodeShaped('482913'));
ok('five digits is not', !isCodeShaped('48291'));
ok('letters are not', !isCodeShaped('48291a'));
ok('the length the page promises is 6', SIGN_IN_CODE_LENGTH === 6);
console.log('sign-in code: where it sends you after');
ok('a normal path is kept', safeNext('/app?tab=roster') === '/app?tab=roster');
ok('missing goes to the app', safeNext(undefined) === '/app' && safeNext('') === '/app');
ok('another site is refused', safeNext('https://evil.example') === '/app');
ok('a protocol-relative path is refused', safeNext('//evil.example') === '/app');
ok('a backslash trick is refused', safeNext('/\\evil.example') === '/app');
if (failures) { console.log(`\n${failures} failed`); process.exit(1); }
console.log('\nall passed');
