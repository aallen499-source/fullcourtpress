// Schools to offer on the setup wizard's "Start your list of schools" step.
//
// Added 2026-12-18. That step asked people to type school names from memory,
// and it is where setup stopped: of 23 people in 30 days who confirmed and never
// added a school, 11 had just published a profile (most with film) and left on
// this screen. A student who doesn't know any schools yet has nothing to type.
// So the step now offers a handful to tap, from their own state, and a name
// list to type against so the level fills itself in.
//
// Picks come from the questionnaire catalogue because every school in it
// really has the sport (it has that sport's form), at a level we know. Names
// for typing also include the staff directory, which knows far more schools
// but not their sports.

import { schoolIndex, slugify } from './questionnaire-directory';

const LEVEL_ORDER = ['D1', 'D2', 'D3', 'NAIA', 'JUCO'];
const LEVEL_RANK = new Map(LEVEL_ORDER.map((l, i) => [l, i]));

// 'men' | 'women' | '' against a catalogue row's 'Men' | 'Women' | 'Both'.
function genderFits(rowGender, gender) {
  if (!gender || !rowGender || rowGender === 'Both') return true;
  return rowGender.toLowerCase() === gender;
}

/**
 * Up to `limit` schools in `state` that have a questionnaire for `sport`,
 * spread across levels (one from each level in turn) so a D3 or JUCO athlete
 * is not shown eight D1 schools. Alphabetical within a level, so the list is
 * the same every time for the same athlete.
 *
 * @param rows  catalogue rows [school, state, level, gender, sport, url]
 * @returns [{ name, level }]
 */
export function schoolPicks(rows, { sport, gender = '', state, limit = 8 } = {}) {
  const want = String(sport || '').trim().toLowerCase();
  if (!want || !state) return [];
  const fit = (rows || []).filter((r) => r[1] === state && String(r[4] || '').toLowerCase() === want && genderFits(r[3], gender));
  const byLevel = new Map();
  for (const s of Object.values(schoolIndex(fit))) {
    const level = LEVEL_RANK.has(s.level) ? s.level : '';
    if (!byLevel.has(level)) byLevel.set(level, []);
    byLevel.get(level).push({ name: s.name, level });
  }
  for (const list of byLevel.values()) list.sort((a, b) => a.name.localeCompare(b.name));
  const lanes = [...byLevel.keys()].sort((a, b) => (LEVEL_RANK.get(a) ?? 9) - (LEVEL_RANK.get(b) ?? 9)).map((l) => byLevel.get(l));
  const out = [];
  for (let i = 0; out.length < limit && lanes.some((l) => i < l.length); i++) {
    for (const lane of lanes) if (i < lane.length && out.length < limit) out.push(lane[i]);
  }
  return out;
}

/**
 * Every school name to type against: the catalogue (which knows levels) plus
 * the staff directory (which knows more schools). One entry per school.
 *
 * @param rows   catalogue rows
 * @param staff  [{ school, level }] from allStaffDirectories()
 * @returns [[name, level]] sorted by name; level is '' when unknown
 */
export function schoolNames(rows, staff = []) {
  const out = new Map();
  for (const s of Object.values(schoolIndex(rows || []))) out.set(s.slug, [s.name, LEVEL_RANK.has(s.level) ? s.level : '']);
  for (const d of staff || []) {
    const slug = slugify(d.school);
    if (!slug || out.has(slug)) continue;
    out.set(slug, [d.school, LEVEL_RANK.has(d.level) ? d.level : '']);
  }
  return [...out.values()].sort((a, b) => a[0].localeCompare(b[0]));
}
