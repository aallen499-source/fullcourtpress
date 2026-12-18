// The one sign-up reminder, an hour later with the code (lib/emails/signup-reminder.js, Dec 18 2026).
import { createJiti } from 'jiti';
const jiti = createJiti(import.meta.url);
const { signupReminderEmail } = await jiti.import('../lib/emails/signup-reminder.js');
let failed = 0;
const ok = (name, cond) => { console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${name}`); if (!cond) failed++; };
const text = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ');

const a = signupReminderEmail({ signInUrl: 'https://x.test/link?a=1&b=2', code: '482913', stopUrl: 'https://recruitgrid.app/api/signup-reminder-stop?t=abc' });
ok('subject leads with the code', a.subject.startsWith('482913 '));
ok('code shown in the body', a.html.includes('>482913<'));
ok('sign-in link present (escaped)', a.html.includes('https://x.test/link?a=1&amp;b=2'));
ok('stop link present', a.html.includes('signup-reminder-stop?t=abc'));
ok('no "yesterday" any more', !/yesterday/i.test(a.html));
ok('says it works for one hour', /one hour/.test(text(a.html)));
ok('no em or en dashes a reader sees', !/[—–]/.test(text(a.html)) && !/[—–]/.test(a.subject));

const b = signupReminderEmail({ signInUrl: 'https://x.test/l', stopUrl: 'https://recruitgrid.app/s' });
ok('without a code: subject has no digits', !/\d/.test(b.subject));
ok('without a code: no code box', !b.html.includes('letter-spacing:6px'));
ok('without a code: still has the button', b.html.includes('https://x.test/l'));
if (failed) { console.log(`${failed} failed`); process.exit(1); }
console.log('signup reminder: all passed');
