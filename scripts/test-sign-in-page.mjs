// The sign-in page (app/signin/page.jsx) and lib/in-app-browser.js, Jan 2027.
// Run: node scripts/test-sign-in-page.mjs
import { createJiti } from 'jiti';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const jiti = createJiti(import.meta.url, { alias: { '@': root }, moduleCache: true, fsCache: false });
const { isInAppBrowser } = await jiti.import(`${root}/lib/in-app-browser.js`);
let failed = 0;
const ok = (name, cond) => { console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${name}`); if (!cond) failed++; };

const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)';
const AND = 'Mozilla/5.0 (Linux; Android 15; Pixel 9';
const CHROME = 'AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/140.0.0.0 Mobile Safari/537.36';
const inside = {
  'Instagram, iPhone': `${IOS} Mobile/15E148 Instagram 390.0.0.28.85 (iPhone16,1; iOS 18_6; en_US)`,
  'Instagram, Android': `${AND} Build/AP4A; wv) ${CHROME} Instagram 390.0.0.43.81 Android`,
  'Facebook, iPhone': `${IOS} Mobile/22G86 [FBAN/FBIOS;FBAV/520.0.0.38.101;FBBV/756]`,
  'Facebook, Android': `${AND} Build/AP4A; wv) ${CHROME} [FB_IAB/FB4A;FBAV/520.0.0.0.0;]`,
  'Threads': `${IOS} Mobile/15E148 Barcelona 390.0.0 (iPhone16,1)`,
  'TikTok': `${IOS} Mobile/15E148 musical_ly_40.1.0 BytedanceWebview/d8a21c6`,
  'another app on Android': `${AND}; wv) ${CHROME}`,
  'another app on iPhone': `${IOS} Mobile/15E148`,
};
const outside = {
  'Safari, iPhone': `${IOS} Version/18.6 Mobile/15E148 Safari/604.1`,
  'Chrome, iPhone': `${IOS} CriOS/140.0.7339.101 Mobile/15E148 Safari/604.1`,
  'the Google app, iPhone': `${IOS} GSA/385.0.0 Mobile/15E148 Safari/604.1`,
  'Chrome, Android': `${AND}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36`,
  'Safari, Mac': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Safari/605.1.15',
  'Chrome, Windows': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
  'nothing at all': '',
};
for (const [name, ua] of Object.entries(inside)) ok(`no Google button: ${name}`, isInAppBrowser(ua));
for (const [name, ua] of Object.entries(outside)) ok(`Google button: ${name}`, !isInAppBrowser(ua));
ok('Google button: RecruitGrid on an iPhone home screen', !isInAppBrowser(`${IOS} Mobile/15E148`, true));

const page = readFileSync(`${root}/app/signin/page.jsx`, 'utf8');
ok('Google comes before the email box', page.indexOf('{googleFirst && (') > 0 && page.indexOf('{googleFirst && (') < page.indexOf('<form onSubmit={sendLink}>'));
ok('every Google button is behind the same switch', (page.match(/<GoogleButton /g) || []).length === 2 && /const google = GOOGLE_ON && !inApp;/.test(page) && /const googleFirst = google && /.test(page) && /\{google && isGmail\(email\) && \(/.test(page));
ok('it promises a code, not a link', !/send you a link|sign-up link|Email me a sign-in link/.test(page) && /'Email me a code'/.test(page));

if (failed) { console.log(`\n${failed} failed`); process.exit(1); }
console.log('\nsign-in page: all passed');
