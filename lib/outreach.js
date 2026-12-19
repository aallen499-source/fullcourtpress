// Owner outreach drafts.
//
// These are personal, one-to-one notes Angela sends to a named person about
// their own account. They are deliberately NOT the house email template:
// no logo, no HTML, no unsubscribe footer. A marketing-looking email asking
// "did something go wrong?" reads as a campaign and gets ignored, which is
// the exact opposite of the point.
//
// Sent as plain text for the same reason. Resend will deliver a `text` body
// as-is, so what she reads on the page is character-for-character what the
// family receives.
//
// NO EM DASHES anywhere in this file's copy. Her rule, and it also happens to
// be what stops these reading as machine-written.

export const FREE_COACH_LIMIT = 10;

/** First name only, falling back to something that still reads like a person. */
export function firstNameOf(name) {
  const first = String(name || '').trim().split(/\s+/)[0] || '';
  return first || 'there';
}

/** "September", for referring back to when somebody bought. */
export function monthOf(date) {
  if (!date) return '';
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' });
}

export const PLAN_LABELS = {
  annual: 'the Athlete Yearly plan',
  season: 'a Season Pass',
  team: 'a Team/Club Pass',
};

/** "three", for small counts inside a sentence; digits from 10 up. */
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
export function countWord(n) {
  return n >= 0 && n < 10 ? WORDS[n] : String(n);
}

/** "A", "A and B", "A, B and C": her rule is no serial comma. */
export function joinAnd(parts) {
  const xs = parts.filter(Boolean);
  if (xs.length <= 1) return xs[0] || '';
  return `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;
}

/**
 * Someone on the free plan who has built a real roster.
 *
 * No price and no link, on purpose (2026-12-01). The first version told them
 * the Athlete plan was $79, linked the pricing page and then said "that isn't
 * really why I'm writing", which pointed straight at the pitch. Angela read
 * it and asked whether it sounded like a sales pitch, and it did. Most of
 * these accounts are run by the athlete, a high school student who is not the
 * one paying, so the note leads with praise and a real offer of help, gives
 * the cap as a plain heads-up and hands a parent a way in. If they want more
 * room they will ask, and the app explains the plans when they hit the cap.
 *
 * Only says what the account shows: the profile line appears only when it is
 * published and the outreach line only when a coach is marked contacted.
 */
export function wallDraft({ firstName, coaches, contacted = 0, published = false, role = '', limit = FREE_COACH_LIMIT }) {
  const name = firstNameOf(firstName);
  const atCap = coaches >= limit;
  const left = Math.max(0, limit - coaches);

  const subject = `Your ${coaches} schools`;

  const done = joinAnd([
    `put ${coaches} schools on your list`,
    published && 'published your profile',
    contacted > 0 && `already reached out to ${countWord(contacted)} ${contacted === 1 ? 'coach' : 'coaches'}`,
  ]);

  const room = atCap
    ? 'so your list is full for now'
    : `so you have ${countWord(left)} ${left === 1 ? 'spot' : 'spots'} left`;

  // A parent account does not need telling to loop in a parent.
  const parentLine = role === 'parent' || role === 'coach'
    ? ''
    : `

If a parent helps with your recruiting, feel free to forward this to them.`;

  const body = `Hi ${name},

I'm Angela, and I built RecruitGrid. It's still small enough that I can see who is really using it, and your account stood out to me this week.

You've ${done}. Most people who sign up stop at three or four schools, so I wanted to say well done.

If you'd like a second set of eyes, reply and I'll go through your ${coaches} schools and tell you honestly whether the list looks right, too high or too low. No charge and nothing attached.

One heads-up so it doesn't surprise you: the Free plan holds ${limit} coaches, ${room}. If you want room for more, just ask and I'll explain the options.${parentLine}

Thanks for giving it a go. It means a lot.

Angela
RecruitGrid`;

  return { subject, body };
}

/**
 * Someone who paid and then never started.
 *
 * The subject names the problem out loud. A cheerful "getting started tips!"
 * subject to somebody who paid two months ago and did nothing is the email
 * they already ignored once.
 */
export function stalledDraft({ firstName, plan, boughtOn, includeRefund = true }) {
  const name = firstNameOf(firstName);
  const label = PLAN_LABELS[plan] || 'a plan';
  const month = monthOf(boughtOn);
  const when = month ? ` back in ${month}` : '';

  const refund = includeRefund
    ? `

And if it turns out this just isn't what you needed, say the word and I'll refund you. I would genuinely rather do that than keep money from someone who hasn't got anything out of it.`
    : '';

  const body = `Hi ${name},

Angela here, the person who built RecruitGrid.

You bought ${label}${when}, and when I look at your account there aren't any coaches on it yet. I'd much rather ask than guess: did something go wrong, or was it just never obvious what to do first?

If it wasn't clear, that part is mine to fix and not yours.

If you can spare twenty minutes I'm happy to set the whole thing up with you: the coach list, your profile and a first email ready to send. Or just reply with the schools you're interested in and I'll put them in for you myself.${refund}

Either way, I'd really like to hear what happened.

Angela
RecruitGrid`;

  return { subject: `Did RecruitGrid not work for you?`, body };
}

/**
 * Published a profile in setup, never wrote to a coach (added 2026-12-19).
 *
 * On Dec 19, 49 of the 64 published profiles had never been sent to a coach,
 * all published on day one inside the setup wizard, and only 3 of the 49 had
 * signed in again. The likely reason is that they took "your profile is live"
 * to mean coaches would find it, the way the big recruiting databases are
 * sold. RecruitGrid profiles are hidden from Google and only seen when sent.
 *
 * The note says that plainly, gives one small next step (one email to one
 * coach, in their own words) and asks one question that is easy to answer by
 * reply. The answers are the point as much as the activation.
 *
 * Parent accounts: profiles.name is the athlete, so a parent is greeted
 * without a name and the athlete is named in the body.
 */
export function unsentDraft({ name, role = '', schools = 0, firstSchool = '', hasFilm = false, publishedOn }) {
  const parent = role === 'parent';
  const athlete = String(name || '').trim().split(/\s+/)[0] || '';
  const hi = parent ? 'Hi there,' : `Hi ${firstNameOf(name)},`;
  const month = monthOf(publishedOn);
  const whose = parent ? (athlete ? `${athlete}'s` : "your athlete's") : 'your';
  const filmBit = hasFilm ? ', film and all' : '';
  const when = month ? ` in ${month}` : '';

  const next = schools > 0
    ? `${parent ? `${athlete || 'Your athlete'} already has` : 'You already have'} ${countWord(schools)} ${schools === 1 ? 'school' : 'schools'} on the list. The easiest next step is one email to one coach${firstSchool ? `, maybe ${firstSchool}` : ''}. On the Roster, press Write to coaches, pick ${firstSchool ? 'that' : 'one'} coach and add a line in your own words about why ${parent ? 'the program fits' : 'you like the program'}. The profile link goes in for you.`
    : `The easiest next step is one email to one coach. If you reply with two or three schools ${parent ? `${athlete || 'your athlete'} is` : "you're"} interested in, I'll help you find the right coach to write to.`;

  const body = `${hi}

Angela here, I built RecruitGrid.

You set up ${whose} profile${when}${filmBit}. One thing that surprises a lot of families: the profile doesn't sit in a list that coaches search. It's hidden from Google on purpose, and a coach sees it when ${parent ? 'you or your athlete send' : 'you send'} them the link.

${next}

Can I ask what got in the way? Was it picking schools? Writing the email? Or did it seem like coaches would find the profile on their own? Just hit reply. Every answer helps me make RecruitGrid better.

Angela
RecruitGrid`;

  return { subject: parent ? `A quick question about ${whose} profile` : 'A quick question about your profile', body };
}
