// RecruitGrid is for freshmen and up (Angela, Jan 1 2027). These are the
// graduation years offered in setup and the quiz, and the check My Info uses.
// Tests: scripts/test-grad-years.mjs

// The school year starts in August, the same as lib/monthly-checklist.js and
// lib/quiz.js: from August on, this year's seniors graduate next year.
const freshmenGraduate = (now) => now.getFullYear() + (now.getMonth() >= 7 ? 1 : 0) + 3;

/**
 * The graduation years to choose from: this year up to today's freshmen.
 * `keep` is a year already saved that the list doesn't have, so opening setup
 * never blanks it.
 */
export function gradYearOptions(now = new Date(), keep = '') {
  const years = [];
  for (let y = now.getFullYear(); y <= freshmenGraduate(now); y++) years.push(String(y));
  const k = String(keep || '').trim();
  return k && !years.includes(k) ? [...years, k].sort() : years;
}

/** The graduation year in whatever was typed ("2031", "Class of 2031"), or 0. */
const gradOf = (value) => Number((String(value ?? '').match(/\b20\d\d\b/) || [])[0]) || 0;

/** Not in high school yet. */
export const beforeHighSchool = (gradYear, now = new Date()) => gradOf(gradYear) > freshmenGraduate(now);

/** The day they can use RecruitGrid: August 1 before freshman year. */
export const opensOn = (gradYear) => `August 1, ${gradOf(gradYear) - 4}`;

export const YOUNGER_NOTE = 'RecruitGrid starts freshman year. If you’re younger, come back the August before 9th grade.';
export const YOUNGER_NOTE_PARENT = 'RecruitGrid starts freshman year. If your athlete is younger, come back the August before 9th grade.';

/** What My Info says when a year before high school is typed in. */
export const youngerError = (now = new Date()) => `RecruitGrid starts freshman year, so the graduation year can’t be later than ${freshmenGraduate(now)} yet.`;
