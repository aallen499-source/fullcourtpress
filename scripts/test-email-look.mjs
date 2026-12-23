// Every email families get shares the warm look (lib/emails/theme.js, Dec 23
// 2026), renders without holes, and follows the copy rules. Renders the
// samples in scripts/email-samples.mjs; sends nothing.
import { emailSamples } from './email-samples.mjs';

let failed = 0;
const all = Object.entries(await emailSamples());
const text = (h) => h.replace(/<[^>]+>/g, ' ');
const check = (name, bad) => {
  const hits = all.filter(([, m]) => bad(m)).map(([k]) => k);
  console.log(`  ${hits.length ? 'FAIL' : 'ok  '}   ${name}${hits.length ? `: ${hits.join(', ')}` : ''}`);
  if (hits.length) failed++;
};
const tags = (h, re) => (h.match(re) || []).length;

check('has a subject and a preheader', (m) => !m.subject || !/display:none[^>]*>[^<]+</.test(m.html));
check('no holes in the text', (m) => /undefined|\[object|NaN|Invalid Date|\$\{/.test(m.html + m.subject));
check('cream page and the logo bar', (m) => !m.html.includes('background:#faf7f1') || !text(m.html).replace(/\s+/g, '').includes('RECRUITGRID') || !m.html.includes('background:#16151a'));
check('one serif headline', (m) => tags(m.html, /<h1 style="[^"]*Newsreader/g) !== 1);
check('none of the old grey and black', (m) => /#(EDEEF0|17181A|2A2C30|6B6E75|FAFAF8|F7F8F9|E4E6E9)\b/i.test(m.html));
check('no style value breaks out of its quotes', (m) => /style="[^"]*"[^\s>/]/.test(m.html));
check('tables close', (m) => ['table', 'tr', 'td', 'div', 'p'].some((t) => tags(m.html, new RegExp(`<${t}[ >]`, 'g')) !== tags(m.html, new RegExp(`</${t}>`, 'g'))));
check('no em or en dashes a reader sees', (m) => /[–—]/.test(text(m.html) + m.subject));

// Marketing and anything with a stop link must keep the postal address
// (CAN-SPAM). Camp reminders are about the reader's own camp and never had it.
check('stop link comes with the postal address', (m) => /unsubscribe|Unsubscribe|Stop /.test(m.html) && !/camp reminders/.test(m.html) && !m.html.includes('Las Vegas, NV 89123'));

if (failed) { console.log(`\n${failed} failed`); process.exit(1); }
console.log(`\nemail look: all passed (${all.length} emails)`);
