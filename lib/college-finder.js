// One College Finder (Dec 8 2026). The school list everyone sees, with the
// Coach Finder's coach line on each row for the Athlete plans. Before this
// the Coach Finder was its own dark page behind the account menu, so most
// free families never saw the thing the paid plan is for; now it sits on
// the rows they already browse.
//
// The list comes from two places, joined by school name:
//   - the college lists (college-data.js, college-sports-data.js, dance),
//     free, with divisions and conferences, for the sports they cover;
//   - coach_contacts (/api/college-coaches), one best contact per school.
// A school in either one is a row. Sports with no college list (football,
// lacrosse...) are built from coach_contacts alone.
//
// No Next imports, so `node scripts/test-college-finder.mjs` can load it.

import { schoolKeys } from './coach-finder.js';

/**
 * value: the tab's sport key (the college-list key where there is one, so
 *   saved choices keep working). list: college-list key, or null. coach: the
 *   coach_contacts sport key, or null. gender: fixed for the option. team:
 *   true when the option covers men's and women's teams, so the Team picker
 *   shows.
 */
export const FINDER_SPORTS = [
  { value: 'basketball', label: 'Basketball', list: 'basketball', coach: 'basketball', team: true },
  { value: 'football', label: 'Football', list: null, coach: 'football' },
  { value: 'baseball-men', label: 'Baseball', list: 'baseball-men', coach: 'baseball', gender: 'men' },
  { value: 'softball-women', label: 'Softball', list: 'softball-women', coach: 'softball', gender: 'women' },
  { value: 'volleyball-women', label: 'Volleyball (Girls)', list: 'volleyball-women', coach: 'volleyball', gender: 'women' },
  { value: 'volleyball-men', label: 'Volleyball (Boys)', list: 'volleyball-men', coach: 'volleyball', gender: 'men' },
  { value: 'soccer-women', label: 'Soccer (Girls)', list: 'soccer-women', coach: 'soccer', gender: 'women' },
  { value: 'soccer-men', label: 'Soccer (Boys)', list: 'soccer-men', coach: 'soccer', gender: 'men' },
  { value: 'track-women', label: 'Track and Field (Girls)', list: 'track-women', coach: 'track', gender: 'women' },
  { value: 'track-men', label: 'Track and Field (Boys)', list: 'track-men', coach: 'track', gender: 'men' },
  { value: 'tennis-women', label: 'Tennis (Girls)', list: 'tennis-women', coach: 'tennis', gender: 'women' },
  { value: 'tennis-men', label: 'Tennis (Boys)', list: 'tennis-men', coach: 'tennis', gender: 'men' },
  { value: 'lacrosse', label: 'Lacrosse', list: null, coach: 'lacrosse', team: true },
  { value: 'wrestling', label: 'Wrestling', list: null, coach: 'wrestling', team: true },
  { value: 'golf', label: 'Golf', list: null, coach: 'golf', team: true },
  { value: 'swimming', label: 'Swimming and Diving', list: null, coach: 'swimming', team: true },
  { value: 'hockey', label: 'Ice Hockey', list: null, coach: 'hockey', team: true },
  { value: 'field hockey', label: 'Field Hockey', list: null, coach: 'field hockey' },
  { value: 'rowing', label: 'Rowing', list: null, coach: 'rowing', team: true },
  { value: 'gymnastics', label: 'Gymnastics', list: null, coach: 'gymnastics', team: true },
  { value: 'dance', label: 'Dance', list: 'dance', coach: null },
];

export const finderSport = (value) => FINDER_SPORTS.find((s) => s.value === value) || FINDER_SPORTS[0];

/** The gender sent with the coach lookup: fixed by the option, or the Team pick. */
export const coachGender = (sport, team) => (sport.gender || (sport.team ? team || '' : ''));

/**
 * The tab's sport for a profile's sport text ("Girls Volleyball", "Track &
 * Field", "Football"). Falls back to basketball, the tab's old default.
 */
export function finderSportForProfile(text) {
  const t = String(text || '').toLowerCase();
  if (!t) return 'basketball';
  const girls = /\b(girls?|women'?s?|female|softball)\b/.test(t);
  const boys = /\b(boys?|men'?s?|male)\b/.test(t);
  const pick = (base, dflt) => `${base}-${girls ? 'women' : boys ? 'men' : dflt}`;
  if (/field hockey/.test(t)) return 'field hockey';
  if (/hockey/.test(t)) return 'hockey';
  if (/basketball/.test(t)) return 'basketball';
  if (/football/.test(t) && !/soccer/.test(t)) return 'football';
  if (/softball/.test(t)) return 'softball-women';
  if (/baseball/.test(t)) return 'baseball-men';
  if (/volleyball/.test(t)) return pick('volleyball', 'women');
  if (/soccer/.test(t)) return pick('soccer', 'women');
  if (/track|cross country|\bxc\b/.test(t)) return pick('track', 'women');
  if (/tennis/.test(t)) return pick('tennis', 'women');
  for (const s of ['lacrosse', 'wrestling', 'golf', 'swimming', 'rowing', 'gymnastics', 'dance']) if (t.includes(s)) return s;
  if (/swim|diving/.test(t)) return 'swimming';
  return 'basketball';
}

export const DIVISIONS = ['D1', 'D2', 'D3', 'NAIA', 'JUCO'];

/**
 * Join the college list and the coach results into the rows the tab shows,
 * one per school, sorted by name. A school in either source is a row.
 *
 * The staff page address is the better join: the basketball D1 list says
 * "UNLV" and "Nevada" where the coach data says "University of Nevada, Las
 * Vegas" and "University of Nevada, Reno", and staffDirectoryFor() already
 * knows the short names. Name and state are the fallback.
 *
 * @param {Array<{school:string, division:string, state:string, conference?:string, staffUrl?:string}>} listRows
 * @param {Array<{school:string, state:string, division:string, sourceUrl?:string}>} coachRows
 *   /api/college-coaches results: full (best...) for the Athlete plans,
 *   school/state/division/kind/sourceUrl only for everyone else.
 * @returns {Array<{school, division, state, conference, staffUrl, coach}>}
 */
/** A staff page address reduced to host and path, for matching. */
export function pageKey(url) {
  return String(url || '').trim().toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/[?#].*$/, '').replace(/\/+$/, '');
}

export function mergeFinderRows(listRows, coachRows) {
  // Every spelling of a coach row's school points at it, but a match must
  // also agree on state when both sides have one: "Miami University" (OH)
  // and "University of Miami" (FL) share the alternate spelling "miami".
  const coachByUrl = new Map();
  const coachByKey = new Map();
  for (const c of coachRows || []) {
    if (!c?.school) continue;
    const u = pageKey(c.sourceUrl);
    if (u && !coachByUrl.has(u)) coachByUrl.set(u, c);
    for (const k of schoolKeys(c.school)) {
      if (!coachByKey.has(k)) coachByKey.set(k, []);
      coachByKey.get(k).push(c);
    }
  }
  const sameState = (a, b) => !a || !b || a === b;
  const used = new Set();
  const seen = new Set(); // every spelling + state, so a school is one row
  const rows = [];
  const add = (row) => {
    const ids = schoolKeys(row.school).map((k) => `${k}|${row.state}`);
    if (ids.some((id) => seen.has(id))) return false;
    ids.forEach((id) => seen.add(id));
    rows.push(row);
    return true;
  };
  for (const r of listRows || []) {
    const keys = r?.school ? schoolKeys(r.school) : [];
    if (!keys.length) continue;
    const byUrl = coachByUrl.get(pageKey(r.staffUrl));
    let coach = byUrl && !used.has(byUrl) ? byUrl : null;
    for (const k of coach ? [] : keys) {
      coach = (coachByKey.get(k) || []).find((c) => !used.has(c) && sameState(c.state, r.state)) || null;
      if (coach) break;
    }
    const row = {
      school: r.school,
      division: r.division || coach?.division || '',
      state: r.state || coach?.state || '',
      conference: r.conference || '',
      staffUrl: r.staffUrl || '',
      coach,
    };
    if (add(row) && coach) used.add(coach);
  }
  for (const c of coachRows || []) {
    if (!c?.school || used.has(c)) continue;
    if (add({ school: c.school, division: c.division || '', state: c.state || '', conference: '', staffUrl: '', coach: c })) used.add(c);
  }
  return rows.sort((a, b) => a.school.localeCompare(b.school));
}

/**
 * The tab's filters. Empty division or state lists mean all of them. Search
 * matches the school, the conference (or a dance squad's name), or a state
 * typed as its two letters.
 */
export function filterFinderRows(rows, { divisions = [], states = [], search = '' } = {}) {
  const q = String(search || '').trim().toLowerCase();
  return (rows || [])
    .filter((r) => !divisions.length || divisions.includes(r.division))
    .filter((r) => !states.length || states.includes(r.state))
    .filter((r) => !q || r.school.toLowerCase().includes(q) || r.state.toLowerCase() === q || r.conference.toLowerCase().includes(q));
}

/** The divisions worth a chip for these rows: the five, plus NCAA when some school's division is not on record. */
export function divisionChips(rows) {
  return (rows || []).some((r) => r.division === 'NCAA') ? [...DIVISIONS, 'NCAA'] : DIVISIONS;
}
