// Winter break plan email (lib/emails/winter-plan.js, Dec 2026 campaign).
const { winterPlanEmail, schoolsStep } = await import('../lib/emails/winter-plan.js');
let failed = 0;
const ok = (name, cond) => { console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${name}`); if (!cond) failed++; };
const text = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ');
const U = 'https://recruitgrid.app/unsubscribe?t=abc&type=updates';

const athlete = winterPlanEmail({ firstName: 'Jordan', coaches: 4, schools: 4, emailed: 1, unsubscribeUrl: U });
const zeroParent = winterPlanEmail({ firstName: 'Jordan', parent: true, unsubscribeUrl: U });
const nameless = winterPlanEmail({ unsubscribeUrl: U });
const all = [athlete, zeroParent, nameless].map((e) => e.html).join('');

ok('subject greets an athlete by name', athlete.subject === 'Jordan, your winter break recruiting plan');
ok('a parent is not greeted by the athlete name', zeroParent.subject === 'Your winter break recruiting plan' && text(zeroParent.html).includes(' Hi, '));
ok('starting point uses their own counts', text(athlete.html).includes('You have 4 schools on the list and 1 coach emailed so far'));
ok('parent starting point names the athlete', text(zeroParent.html).includes('Where Jordan is starting: Jordan hasn’t added a school yet'));
ok('both weeks and six steps', ['Dec 21 to Dec 27', 'Dec 28 to Jan 3', 'Refresh the profile', 'Fill out 3 questionnaires', 'Write 3 coach emails', 'Set a follow-up for each one'].every((x) => text(athlete.html).includes(x)));
ok('athletes get the Sunday update step', text(athlete.html).includes('Add a parent to your Sunday update'));
ok('parents get the share-with-coach step instead', text(zeroParent.html).includes('Share Jordan’s profile with their coach') && !text(zeroParent.html).includes('Sunday update'));
ok('unsubscribe link and postal address', athlete.html.includes(U.replace('&', '&amp;')) && athlete.html.includes('Las Vegas, NV 89123'));
ok('never says where they came from', !/found us|landed|came from/i.test(text(all)));
ok('no em or en dashes', !/[–—]/.test(all));
ok('signed by Angela, no last name', text(athlete.html).includes('Founder, RecruitGrid'));

ok('free with room: add 5', schoolsStep({ coaches: 3, paid: false })[0] === 'Add 5 schools');
ok('free near the 10: add what fits', schoolsStep({ coaches: 8, paid: false })[0] === 'Add 2 more schools');
ok('free with one left: singular', schoolsStep({ coaches: 9, paid: false })[0] === 'Add 1 more school');
ok('free and full: sort instead', schoolsStep({ coaches: 12, paid: false })[0] === 'Sort your list');
ok('paid and full: still add 5', schoolsStep({ coaches: 12, paid: true })[0] === 'Add 5 schools');

if (failed) { console.log(`\n${failed} failed`); process.exit(1); }
console.log('\nwinter plan: all passed');
