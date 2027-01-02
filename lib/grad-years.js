// The graduation years offered in setup and the quiz.
// Tests: scripts/test-grad-years.mjs

// The school year starts in August, the same as lib/monthly-checklist.js and
// lib/quiz.js: from August on, this year's seniors graduate next year.
export const seniorsGraduate = (now) => now.getFullYear() + (now.getMonth() >= 7 ? 1 : 0);

/**
 * The graduation years to choose from: this year up to today's 7th graders.
 * It used to be "this year and the next six", which added 6th graders every
 * January 1. `keep` is a year already saved that the list no longer has (last
 * year's seniors), so opening setup never blanks it.
 */
export function gradYearOptions(now = new Date(), keep = '') {
  const years = [];
  for (let y = now.getFullYear(); y <= seniorsGraduate(now) + 5; y++) years.push(String(y));
  const k = String(keep || '').trim();
  return k && !years.includes(k) ? [...years, k].sort() : years;
}
