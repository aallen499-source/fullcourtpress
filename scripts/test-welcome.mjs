// Welcome email (lib/emails/welcome.js, redesigned Dec 14 2026).
const { welcomeEmail } = await import('../lib/emails/welcome.js');
let failed = 0;
const ok = (name, cond) => { console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${name}`); if (!cond) failed++; };
const text = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ');

const plain = welcomeEmail({ loginEmail: 'a@example.com' });
const picked = welcomeEmail({ loginEmail: 'a@example.com', school: { name: 'Louisiana State University', slug: 'louisiana-state-university' } });
const bad = welcomeEmail({ loginEmail: 'a@example.com', school: { name: '<b>x</b>', slug: '../evil' } });

ok('warm subject', plain.subject === "Welcome to RecruitGrid, I'm glad you're here");
ok('no school box without a Track pick', !plain.html.includes('The school you picked') && text(plain.html).includes('Add your first 3 schools'));
ok('a Track pick shows the box', text(picked.html).includes('You picked Louisiana State University to track'));
ok('the box links to the app with the school', picked.html.includes('https://recruitgrid.app/app?track=louisiana-state-university'));
ok('step 2 names the picked school', text(picked.html).includes('Add Louisiana State University and two more schools'));
ok('never says where they came from', !/found us|landed|came from/i.test(text(picked.html) + text(plain.html)));
ok('a bad slug shows no box', !bad.html.includes('The school you picked') && !bad.html.includes('<b>x</b>'));
ok('three steps and one button', ['Publish your profile', 'Send one email or fill out one questionnaire', 'Start with my profile'].every((x) => text(plain.html).includes(x)));
ok('signed by Angela, no last name', text(plain.html).includes('Angela') && text(plain.html).includes('Founder, RecruitGrid'));
ok('no em or en dashes', !/[–—]/.test(plain.html + picked.html));
ok('shows the login email', plain.html.includes('a@example.com'));

if (failed) { console.log(`\n${failed} failed`); process.exit(1); }
console.log('\nwelcome: all passed');
