import { wallDraft, joinAnd, countWord } from '../lib/outreach.js';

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

if (failures) {
  console.log(`\n${failures} failed`);
  process.exit(1);
}
console.log('\nall outreach draft tests passed');
