// Opening a coach email in the athlete's own mail: lib/open-email.js.
// Added 2026-12-26. Run: node scripts/test-open-email.mjs

import { readFileSync } from 'node:fs';
const { mailDevice, gmailLink, mailtoLink } = await import('../lib/open-email.js');

let failures = 0;
const ok = (name, pass, extra = '') => {
  if (!pass) failures += 1;
  console.log(`${pass ? '  ok  ' : '  FAIL'} ${name}${pass || !extra ? '' : `  (${extra})`}`);
};

const UA = {
  iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',
  chromeIos: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/140.0.0.0 Mobile/15E148 Safari/604.1',
  mac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15',
  windows: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
  chromebook: 'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
  android: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36',
};

console.log('open email: which device');
ok('iPhone, in Safari and Chrome', mailDevice({ userAgent: UA.iphone }) === 'iphone' && mailDevice({ userAgent: UA.chromeIos }) === 'iphone');
ok('an iPad that says it is a Mac', mailDevice({ userAgent: UA.mac, platform: 'MacIntel', maxTouchPoints: 5 }) === 'iphone');
ok('a real Mac', mailDevice({ userAgent: UA.mac, platform: 'MacIntel', maxTouchPoints: 0 }) === 'computer');
ok('Windows, touch screen or not', mailDevice({ userAgent: UA.windows, platform: 'Win32', maxTouchPoints: 10 }) === 'computer');
ok('a school Chromebook', mailDevice({ userAgent: UA.chromebook, platform: 'Linux x86_64', maxTouchPoints: 10 }) === 'computer');
ok('Android', mailDevice({ userAgent: UA.android }) === 'android');
ok('nothing known is a computer', mailDevice() === 'computer');

console.log('open email: the links');
const mail = {
  to: 'coach.lee@test.edu',
  cc: 'parent@example.com',
  subject: 'Jordan Ellis, 2028 pitcher & 3.6 GPA?',
  body: 'Coach Lee,\n\nI’m a 2028 pitcher. 100% interested + ready.\nFilm: https://recruitgrid.app/jordan-ellis?a=1&b=2#film\n\nJordan',
};
const back = (url) => Object.fromEntries(new URL(url).searchParams);
const web = back(gmailLink(mail, 'computer'));
ok('computer: Gmail compose, everything intact', gmailLink(mail).startsWith('https://mail.google.com/mail/?view=cm&fs=1&') && web.to === mail.to && web.cc === mail.cc && web.su === mail.subject && web.body === mail.body, JSON.stringify(web));
const app = back(gmailLink(mail, 'iphone'));
ok('iPhone: the Gmail app, everything intact', gmailLink(mail, 'iphone').startsWith('googlegmail://co?') && app.to === mail.to && app.cc === mail.cc && app.subject === mail.subject && app.body === mail.body, JSON.stringify(app));
ok('spaces are %20, which mail apps read (a + would show up)', !/\+/.test(gmailLink(mail, 'iphone')) && !/\+/.test(mailtoLink(mail)));
ok('Android has no Gmail-only link', gmailLink(mail, 'android') === '');
const m = new URL(mailtoLink(mail));
const mq = Object.fromEntries(m.searchParams);
ok('mail app: everything intact', m.protocol === 'mailto:' && decodeURIComponent(m.pathname) === mail.to && mq.cc === mail.cc && mq.subject === mail.subject && mq.body === mail.body, JSON.stringify(mq));

console.log('open email: who it goes to');
ok('no parent copy unless there is one', !/[?&]cc=/.test(gmailLink({ ...mail, cc: '' })) && !/[?&]cc=/.test(mailtoLink({ ...mail, cc: '' })));
ok('a broken parent address is left off', !/[?&]cc=/.test(gmailLink({ ...mail, cc: 'not an email' })));
ok('two coaches in one field', back(gmailLink({ ...mail, to: 'a@test.edu; b@test.edu' })).to === 'a@test.edu,b@test.edu');
ok('an address it can’t read is passed on as typed', back(gmailLink({ ...mail, to: ' coach at test ' })).to === 'coach at test');

console.log('open email: the dashboard');
const page = readFileSync(new URL('../app/app/page.jsx', import.meta.url), 'utf8');
ok('no Gmail or mailto coach link built by hand in the dashboard', !/mail\.google\.com\/mail/.test(page) && !/mailto:\$\{encodeURIComponent/.test(page));

if (failures) {
  console.log(`\n${failures} open email check(s) failed`);
  process.exit(1);
}
console.log('open email: all good');
