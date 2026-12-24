import { wallDraft, joinAnd, countWord, formsDraft, recruitPhrase, newYearDraft, newYearFits, newYearHold, NEW_YEAR } from '../lib/outreach.js';

let failures = 0;
const ok = (label, cond) => {
  console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${label}`);
  if (!cond) failures++;
};
const group = (t) => console.log(t);

// The note Angela approved and sent on 2026-12-01, word for word. The stock
// draft must reproduce it from the account alone, so the next family at the
// wall gets the version she signed off on, not the old pitch.
const SENT_DEC_1 = `Hi Isaiah,

I'm Angela, and I built RecruitGrid. It's still small enough that I can see who is really using it, and your account stood out to me this week.

In a few days you've put 10 schools on your list, published your profile and already reached out to three coaches. Most people who sign up stop at three or four schools, so I wanted to say well done.

If you'd like a second set of eyes, reply and I'll go through your 10 schools and tell you honestly whether the list looks right, too high or too low. No charge and nothing attached.

One heads-up so it doesn't surprise you: the Free plan holds 10 coaches, so your list is full for now. If you want room for more, just ask and I'll explain the options.

If a parent helps with your recruiting, feel free to forward this to them.

Thanks for giving it a go. It means a lot.

Angela
RecruitGrid`;

group('the note she approved');
{
  const d = wallDraft({ firstName: 'Isaiah Mitchell', coaches: 10, contacted: 3, published: true, role: 'athlete' });
  ok('subject is "Your 10 schools"', d.subject === 'Your 10 schools');
  // "In a few days" was true for him (signed up Nov 28, sent Dec 1) but not
  // for everyone, so the stock draft leaves it out. Everything else matches.
  ok('body matches the sent note apart from "In a few days"',
    d.body === SENT_DEC_1.replace("In a few days you've", "You've"));
}

group('no pitch');
for (const coaches of [8, 9, 10]) {
  const d = wallDraft({ firstName: 'Sam', coaches, contacted: 2, published: true });
  const all = d.subject + d.body;
  ok(`${coaches} coaches: no price, plan name or link`, !/\$|pricing|http|Athlete plan|per year|a month/i.test(all));
  ok(`${coaches} coaches: no em or en dashes`, !/[–—]/.test(all));
}

group('says only what the account shows');
{
  const bare = wallDraft({ firstName: 'Sam', coaches: 10 });
  ok('nothing published or contacted: one plain clause', bare.body.includes("You've put 10 schools on your list. Most people"));
  const one = wallDraft({ firstName: 'Sam', coaches: 10, contacted: 1 });
  ok('one contacted is "one coach"', one.body.includes('and already reached out to one coach.'));
  const pub = wallDraft({ firstName: 'Sam', coaches: 10, published: true });
  ok('published only: "A and B", no comma', pub.body.includes("You've put 10 schools on your list and published your profile."));
  const many = wallDraft({ firstName: 'Sam', coaches: 10, contacted: 12 });
  ok('10 or more contacted stays digits', many.body.includes('reached out to 12 coaches'));
}

group('below the cap');
{
  ok('8 coaches: two spots left', wallDraft({ firstName: 'Sam', coaches: 8 }).body.includes('so you have two spots left.'));
  ok('9 coaches: one spot left', wallDraft({ firstName: 'Sam', coaches: 9 }).body.includes('so you have one spot left.'));
  ok('at the cap: list is full', wallDraft({ firstName: 'Sam', coaches: 10 }).body.includes('so your list is full for now.'));
}

group('who it is written to');
{
  ok('no name falls back to "Hi there"', wallDraft({ coaches: 10 }).body.startsWith('Hi there,'));
  ok('athlete gets the parent line', wallDraft({ firstName: 'Sam', coaches: 10, role: 'athlete' }).body.includes('If a parent helps'));
  ok('unknown role gets it too', wallDraft({ firstName: 'Sam', coaches: 10 }).body.includes('If a parent helps'));
  const parent = wallDraft({ firstName: 'Dana', coaches: 10, role: 'parent' }).body;
  ok('a parent account does not', !parent.includes('If a parent helps'));
  ok('and the spacing stays one blank line', parent.includes("explain the options.\n\nThanks for giving it a go."));
}

group('helpers');
{
  ok('joinAnd of three has no serial comma', joinAnd(['A', 'B', 'C']) === 'A, B and C');
  ok('joinAnd drops false parts', joinAnd(['A', false, 'C']) === 'A and C');
  ok('joinAnd of one', joinAnd(['A', false]) === 'A');
  ok('countWord 3', countWord(3) === 'three');
  ok('countWord 10', countWord(10) === '10');
}

group('questionnaires done, no emails yet (Dec 24)');
{
  const base = { name: 'Jordan Smith', role: 'athlete', schools: 10, forms: 9, position: 'IOL', sport: 'Football', gradYear: 2028, stateName: 'Ohio' };
  const d = formsDraft(base);
  // The wording Angela read and approved on 2026-12-24.
  ok('matches the approved note', d.subject === 'Nine questionnaires is a great start' && d.body === `Hi Jordan,

Angela here, I built RecruitGrid. I looked at how your account is going, and it stood out.

You have 10 schools on your list and you've marked nine of their recruiting questionnaires as done. Most people haven't started theirs yet, so well done.

The next step is a short email to one of those coaches. Pick the school you like most and send something like this:

"Coach [Last name], I filled out your recruiting questionnaire. I'm an offensive lineman from Ohio in the class of 2028, and I'd like to learn more about your program. My profile is here: [your link]"

If you'd like help, reply with the name of the school and I'll help you find the right coach to write to.

If a parent helps with your recruiting, feel free to forward this to them.

Angela
RecruitGrid`);
  ok('all of them done says "all six"', formsDraft({ ...base, schools: 6, forms: 6 }).body.includes("six schools on your list and you've marked all six of their"));
  const par = formsDraft({ ...base, role: 'parent' }).body;
  ok('parent: no name in the greeting, email comes from the athlete', par.startsWith('Hi there,') && par.includes('a short email from Jordan to one') && !par.includes('If a parent helps'));
  const bare = formsDraft({ schools: 5, forms: 5 }).body;
  ok('nothing on the profile still reads', bare.includes("I'm a recruit, and I'd like") && !/undefined|null/.test(bare));
  ok('odd positions fall back to the sport', recruitPhrase({ position: 'ATH / WR / S', sport: 'Football ' }) === 'a football recruit');
}

group('New Year note (Dec 24)');
{
  const DAY = 86400000;
  const all = ['athlete', 'parent'].flatMap((role) => [0, 3].flatMap((schools) => ['Jordan Smith', ''].map((name) => newYearDraft({ name, role, schools }).body)));
  ok('no dashes, blanks or gaps in any version', all.every((b) => !/[–—]|undefined|null| {2}|\n{3}/.test(b)));
  ok('with schools', all[0] !== all[2] && newYearDraft({ name: 'Jordan', schools: 3 }).body.includes('Your list and your profile are right where you left them.'));
  ok('no schools never mentions a list they have', !newYearDraft({ name: 'Jordan', schools: 0 }).body.includes('your list and'));
  ok('held on Jan 3 at 11:59 PM Pacific', newYearHold(Date.parse('2027-01-03T23:59:00-08:00')) !== '');
  ok('opens on Jan 4 at midnight Pacific', newYearHold(Date.parse('2027-01-04T00:00:00-08:00')) === '');
  ok('closed in February', newYearHold(NEW_YEAR.closes) !== '');
  const now = Date.parse('2027-01-05T18:00:00Z');
  const fits = (o) => newYearFits({ joinedAt: Date.parse('2026-12-10T18:00:00Z'), lastActive: Date.parse('2026-12-11T18:00:00Z'), now, ...o });
  ok('quiet since December fits', fits({}));
  ok('one earlier note still fits, two does not', fits({ notes: 1 }) && !fits({ notes: 2 }));
  ok('back this week does not', !fits({ lastActive: now - 2 * DAY }));
  ok('joined in November does not', !fits({ joinedAt: Date.parse('2026-11-20T18:00:00Z') }));
}

if (failures) {
  console.log(`\n${failures} failed`);
  process.exit(1);
}
console.log('\nall outreach draft tests passed');
