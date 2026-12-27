// The 60-second quiz: nine questions, then an honest read of where to start.
//
// It exists to be a front door. A signup form asks for commitment before it
// gives anything; nine taps give a family something to think about, and hand
// the answers to the setup screens so publishing a profile is a shorter trip
// (see app/app/SetupWizard.jsx, which reads them).
//
// What it will not do is score talent. Nobody can tell from nine questions
// whether an athlete can play in college, and a site that says "you're a D1
// prospect" because someone ticked "varsity starter" is lying in the direction
// people want to hear. What the answers genuinely support is where to START:
// which levels to put on a list first, and what is missing before a coach can
// evaluate them at all. Every result keeps all three lanes.

// Question one asks who is filling this in, and everything after it has to
// follow: a parent reading "Where are you playing now?" is being asked the
// wrong question. Copy is written with tokens and spoken back in one of three
// voices. {S} subject, {P} possessive, {A} possessive where "their" could be
// read as the coach's, and the verbs that change with them.
const VOICES = {
  athlete: { S: 'you', P: 'your', A: 'your', be: 'are', do: 'do', have: 'have', would: 'would', stand: 'stand', pick: 'pick', love: 'love' },
  parent: { S: 'your athlete', P: 'their', A: 'the athlete’s', be: 'is', do: 'does', have: 'has', would: 'would', stand: 'stands', pick: 'picks', love: 'loves' },
  coach: { S: 'your player', P: 'their', A: 'the player’s', be: 'is', do: 'does', have: 'has', would: 'would', stand: 'stands', pick: 'picks', love: 'loves' },
};

/** Speak a tokenised string in the voice of whoever is filling in the quiz. */
export function phrase(text, who = 'athlete') {
  const v = VOICES[who] || VOICES.athlete;
  const out = String(text).replace(/\{(\w+)\}/g, (m, key) => v[key] ?? m);
  // A sentence should still start with a capital.
  return out.replace(/(^|[.!?]\s+)([a-z])/g, (m, pre, c) => pre + c.toUpperCase());
}

export const QUESTIONS = [
  {
    id: 'who',
    title: "Who's filling this out?",
    options: [
      ['parent', 'Parent or guardian'],
      ['athlete', 'The athlete'],
      ['coach', 'Coach or advisor'],
    ],
  },
  {
    id: 'sport',
    title: 'Which sport?',
    options: [
      ['Basketball', 'Basketball'],
      ['Baseball', 'Baseball'],
      ['Football', 'Football'],
      ['Soccer', 'Soccer'],
      ['Softball', 'Softball'],
      ['Volleyball', 'Volleyball'],
      ['Track & Field', 'Track & Field'],
      ['Tennis', 'Tennis'],
      ['other', 'Another sport'],
    ],
  },
  {
    id: 'grad',
    title: 'Graduation year?',
    options: 'gradYears',
  },
  {
    id: 'level',
    title: 'Where {be} {S} playing now?',
    options: [
      ['varsity_starter', 'Varsity starter'],
      ['varsity', 'Varsity, off the bench'],
      ['jv', 'JV or freshman team'],
      ['club', 'Club or travel team mainly'],
      ['none', 'Not on a team right now'],
    ],
  },
  {
    id: 'contact',
    title: 'Has a college coach been in touch with {S}?',
    options: [
      ['several', 'Yes: several, back and forth'],
      ['one', 'Once or twice'],
      ['camp', 'Only camp invitations'],
      ['none', 'Not yet'],
    ],
  },
  {
    id: 'film',
    title: '{do} {S} have film a coach could watch?',
    options: [
      ['both', 'Highlights and full games'],
      ['highlight', 'A highlight video'],
      ['clips', 'Some clips, nothing put together'],
      ['none', 'No film yet'],
    ],
  },
  {
    id: 'gpa',
    title: 'Roughly what are {P} grades?',
    options: [
      ['35', '3.5 or higher'],
      ['30', '3.0 to 3.4'],
      ['25', '2.5 to 2.9'],
      ['below', 'Below 2.5'],
      ['unsure', 'Not sure'],
    ],
  },
  {
    id: 'distance',
    title: 'How far from home {would} {S} go?',
    options: [
      ['state', 'Stay in my state'],
      ['region', 'A day’s drive'],
      ['anywhere', 'Anywhere in the country'],
    ],
  },
  {
    id: 'state',
    title: 'Which state {do} {S} play in?',
    options: 'states',
  },
];

const YEARS_LEFT = (grad, now = new Date()) => {
  const g = parseInt(grad, 10);
  if (!g) return 2;
  const endYear = now.getMonth() >= 7 ? now.getFullYear() + 1 : now.getFullYear();
  return g - endYear; // 0 = senior year, 1 = junior…
};

/** Which year of school a graduation year is today. The steps are written per grade. */
export function gradeFor(grad, now = new Date()) {
  const left = YEARS_LEFT(grad, now);
  if (left < 0) return 'graduated';
  return ['senior', 'junior', 'sophomore', 'freshman'][left] || 'middle';
}

const GRADE_LABEL = { graduated: 'Graduated', senior: 'Senior', junior: 'Junior', sophomore: 'Sophomore', freshman: 'Freshman' };

/** "Sophomore", or "7th grade" before high school: shown beside each graduation year. */
export function gradeLabel(grad, now = new Date()) {
  return GRADE_LABEL[gradeFor(grad, now)] || `${12 - YEARS_LEFT(grad, now)}th grade`;
}

const step = (title, text) => ({ title, text });

const GET_FILM = step('Get film a coach can watch', 'Two to four minutes of {P} best plays is enough to start. It’s the first thing coaches open.');
const GET_ON_A_TEAM = step('Get on a team', 'School, club or travel all count. Coaches need to see {S} play, and a team is where the film comes from.');
const STAY_CLOSE = step('Stay close to the coaches already talking to {S}', 'Send a short update every few weeks and answer every reply within a day or two.');

// Three things to do, by grade. `reach` is the coach-facing step for the year
// and `then` is what follows it, most important first. Everything here matches
// the grade-by-grade guide (/resources, lib/guides.js): change both together.
const BY_GRADE = {
  middle: {
    film: step('Save game clips', 'Keep one folder and add to it every season. It makes a highlight video easy to put together in high school.'),
    reach: step('Play at the highest level {S} can', 'Club, travel and AAU teams are a good way to find out where {S} {stand}.'),
    then: [
      step('Plan for good grades from day one', 'Colleges see every high school grade, starting freshman year. Before {S} {pick} freshman classes, ask the school counselor which ones count as NCAA core courses.'),
      step('Look at a few colleges for fun', 'Visit a campus or go to a college game nearby. Nothing has to be decided yet.'),
    ],
  },
  freshman: {
    film: step('Save film from every game', 'Two to four minutes of {P} best plays is enough for a first highlight video.'),
    reach: step('Put 10 schools on a list', 'Use the three lanes above, then fill out each school’s recruiting questionnaire. Any age is fine, and it puts {S} in their system.'),
    then: [
      step('Pick the right classes', 'Division I and II both require 16 NCAA core courses. Ask {P} counselor which classes count before choosing next year’s schedule.'),
      step('Look for one summer camp', 'Start looking in spring, and choose one at a school on {P} list.'),
    ],
  },
  sophomore: {
    film: GET_FILM,
    reach: step('Send 10 to 20 introductions', 'Build the list across the three lanes above. Send each coach a short email from {A} own address, with a film link. They can read it even if they can’t write back yet.'),
    then: [
      step('Get ready for June 15', 'June 15 after sophomore year is when coaches in most Division I and II sports can start calling and writing. Some sports have their own dates. Make sure every coach on the list has {A} email, phone number and film before then.'),
      step('Start a free NCAA profile', 'If Division I or II is possible, open one at the NCAA Eligibility Center this year. Ask {P} counselor to check that {S} {be} on pace with core courses.'),
    ],
  },
  junior: {
    film: GET_FILM,
    reach: step('Send every school a junior-year update', 'Get the list to 10 to 20 schools across the three lanes above. Email each coach from {A} own address with grades, a game schedule and the newest film.'),
    then: [
      step('Fill out the questionnaires', 'Send one to every school on the list that has a form. It’s how most programs add an athlete to their recruiting database.'),
      step('Check core courses now', 'For Division I, 10 of the 16 must be finished before senior year starts. Ask {P} counselor while there’s still time to fix a gap.'),
    ],
  },
  senior: {
    film: GET_FILM,
    reach: step('Email 10 to 20 coaches', 'Cover the three lanes above and write from {A} own address. Many Division II, III, NAIA and junior college programs recruit well into spring.'),
    then: [
      step('Apply and file the FAFSA', 'Athletes still have to be admitted, so apply to the schools on the list. Some aid is first come, first served.'),
      step('Send senior-season film', 'New film gives a coach a reason to look again. If there’s no scholarship at a school {S} {love}, ask about walk-on spots.'),
    ],
  },
  graduated: {
    film: GET_FILM,
    reach: step('Email junior college coaches first', 'They can contact {S} at any time and often fill rosters late. Write from {A} own address with film and the year {S} graduated.'),
    then: [
      step('Check age rules before a year off', 'For athletes who start college in fall 2027 or later, turning 19 before a gap or prep year can use up one of the five years to compete in Division I or II.'),
      step('Send the final transcript', 'Make sure it reaches the NCAA or NAIA Eligibility Center, with proof of graduation.'),
    ],
  },
};

/** Always exactly three, because that is what the first screen promises. */
function stepsFor(answers, grade) {
  const g = BY_GRADE[grade];
  const needsFilm = answers.film === 'none' || answers.film === 'clips';
  // A team comes first while there is still school left to play in.
  const needsTeam = answers.level === 'none' && grade !== 'senior' && grade !== 'graduated';
  const reach = answers.contact === 'several' ? STAY_CLOSE : g.reach;
  return [
    needsTeam && GET_ON_A_TEAM,
    needsFilm && g.film,
    // "Play at the highest level" says nothing to someone looking for a team.
    !(needsTeam && grade === 'middle' && reach === g.reach) && reach,
    ...g.then,
  ].filter(Boolean).slice(0, 3);
}

/**
 * An honest read of where to start — never a verdict on talent.
 * @returns {{ headline, lead, lanes: [{tier,label,text}], steps: [{title,text}], notes: string[] }}
 */
export function quizResult(answers, now = new Date()) {
  const grade = gradeFor(answers.grad, now);
  const interest = answers.contact === 'several' ? 2 : answers.contact === 'one' ? 1 : 0;
  const starter = answers.level === 'varsity_starter';
  const onTeam = answers.level !== 'none';

  // Where to aim the middle of the list. Everyone keeps all three lanes: the
  // difference is what "Target" means for this athlete today.
  let core;
  if (interest === 2 && starter) core = ['Division I and II', 'Division II and III', 'NAIA and junior college'];
  else if (starter || interest === 1) core = ['Division II and NAIA', 'Division III and NAIA', 'Junior college'];
  else if (onTeam) core = ['Division III and NAIA', 'NAIA and junior college', 'Junior college'];
  else core = ['NAIA and junior college', 'Junior college', 'Junior college'];

  const lanes = [
    { tier: 'dream', label: 'Dream', text: core[0] },
    { tier: 'target', label: 'Target', text: core[1] },
    { tier: 'safety', label: 'Safety', text: core[2] },
  ];

  const notes = [];
  if (answers.contact === 'camp') {
    notes.push('Camp invitations usually mean {S} {be} in a program’s database, not that they are recruiting {S}. Reply to the ones at schools worth attending, and ask the coach whether they are evaluating {A} position and class.');
  }
  if (answers.gpa === 'below' || answers.gpa === '25') {
    notes.push('Grades decide eligibility before any coach decides anything. Division I needs a GPA of at least 2.3 in NCAA core courses and Division II needs 2.2, so ask {P} counselor where {S} {stand}.');
  }
  if (answers.gpa === '35') {
    notes.push('Strong grades widen the list: Division III and academic aid can make an expensive school cheaper than a scholarship offer elsewhere.');
  }
  if (answers.distance === 'state') {
    notes.push('Staying close to home narrows the list a lot. Worth deciding as a family whether a day’s drive is possible before ruling schools out.');
  }
  if (answers.who === 'parent') {
    notes.push('Coaches want to hear from the athlete, not a parent. Draft it together if that helps, but send it from the player’s own email address.');
  }
  if (answers.who === 'coach') {
    notes.push('The strongest thing a high school or club coach adds is a short note to a college staff about the player, alongside the athlete’s own emails, not instead of them.');
  }

  const headline = interest === 2
    ? '{S} already {have} interest. The work now is keeping it alive.'
    : grade === 'graduated'
      ? 'There are still ways to play. Junior college is a good place to start.'
      : grade === 'middle'
        ? 'There’s plenty of time. Build good habits now.'
        : starter
          ? '{S} {have} a realistic place to start, and a list to build.'
          : onTeam || grade === 'senior'
            ? 'Start wide, and let the replies show {P} level.'
            : 'Start by getting on a team and on film.';

  const lead = 'Nine questions can’t tell anyone whether {S} can play in college. Only coaches watching can. What they can say is where to start looking, and what’s missing before a coach can judge {S} at all.';

  const who = answers.who || 'athlete';
  return {
    headline: phrase(headline, who),
    lead: phrase(lead, who),
    lanes,
    steps: stepsFor(answers, grade).map((t) => ({ title: phrase(t.title, who), text: phrase(t.text, who) })),
    notes: notes.map((t) => phrase(t, who)),
  };
}

/** The one-line lane suggestion the setup screens repeat back. */
export function quizLanes(answers, now = new Date()) {
  return quizResult(answers, now).lanes.map((l) => ({ tier: l.tier, text: l.text }));
}

/** What the setup screens can prefill from the quiz. */
export function quizToProfile(answers) {
  const gpa = { 35: '3.5', 30: '3.2', 25: '2.7' }[answers.gpa] || '';
  return {
    sport: answers.sport && answers.sport !== 'other' ? answers.sport : '',
    gradYear: /^\d{4}$/.test(String(answers.grad)) ? String(answers.grad) : '',
    schoolState: /^[A-Z]{2}$/.test(String(answers.state)) ? answers.state : '',
    gpa,
  };
}
