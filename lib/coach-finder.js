// The Coach Finder: every coach in a sport, by state and division, with the
// address each school publishes. The paid half of the coach_contacts data.
//
// The roster card (lib/coach-suggest.js) answers "who do I write to at the
// school I just added" and is free. This answers "who coaches D2 volleyball
// in Washington" without adding schools one at a time, which is what the
// paid recruiting platforms sell, and is gated to paid accounts plus every
// account that existed before it shipped (supabase/77).
//
// Divisions. coach_contacts knows the association (NCAA / NAIA / JUCO) but
// not D1/D2/D3, because the directory list never did. The college-finder
// data knows divisions for ten sport/gender pairs plus basketball, so a
// school is labelled D1/D2/D3 when that data says so and "NCAA" when it
// does not. It is never guessed: a wrong division under a coach's name is
// the kind of small lie that makes a family distrust the big truths.
//
// No Next imports, so `node scripts/test-coach-finder.mjs` can load it.

import { chooseSuggestion } from './coach-suggest.js';
import { SPORT_SCHOOLS } from './college-sports-data.js';
import { D1_SCHOOLS, D2_SCHOOLS, D3_JUCO_SCHOOLS } from './college-data.js';

/** Accounts created before this keep full access without paying. */
export const GRANDFATHER_BEFORE = '2026-11-11T00:00:00Z';

export function canUseFinder({ isPaid = false, isOwner = false, createdAt = null } = {}) {
  if (isOwner || isPaid) return true;
  if (!createdAt) return false;
  const t = new Date(createdAt).getTime();
  return Number.isFinite(t) && t < Date.parse(GRANDFATHER_BEFORE);
}

const norm = (s) =>
  String(s || '').toLowerCase().replace(/&/g, 'and').replace(/[’'`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

let DIV = null;
function divisionMap() {
  if (DIV) return DIV;
  DIV = new Map();
  const put = (name, div) => {
    const k = norm(name);
    if (k && div && !DIV.has(k)) DIV.set(k, div);
  };
  for (const r of SPORT_SCHOOLS) put(r[0], r[1]);
  for (const r of D1_SCHOOLS) put(r[0], 'D1');
  for (const r of D2_SCHOOLS) put(r[0], r[1] || 'D2');
  for (const r of D3_JUCO_SCHOOLS) put(r[0], r[1]);
  return DIV;
}

/**
 * 'D1' | 'D2' | 'D3' | 'NAIA' | 'JUCO' | '' (NCAA, division not on record).
 * Matching is exact after punctuation, with one safe alternate: "X
 * University" and "University of X". "College" is never stripped, so Boston
 * College and Boston University stay different schools.
 */
export function divisionOf(school, assoc = '') {
  const m = divisionMap();
  const k = norm(school);
  if (m.has(k)) return m.get(k);
  const alt = k.replace(/^university of /, '').replace(/ university$/, '');
  if (alt && alt !== k) {
    for (const cand of [alt, `${alt} university`, `university of ${alt}`]) if (m.has(cand)) return m.get(cand);
  }
  if (assoc === 'NAIA' || assoc === 'JUCO') return assoc;
  return '';
}

/**
 * Group contact rows by school and pick each school's best contact.
 *
 * @param {Array} rows coach_contacts rows for ONE sport (any states)
 * @param {{gender?:string, divisions?:string[], states?:string[]}} [opts]
 *   divisions: any of D1 D2 D3 NAIA JUCO NCAA. 'NCAA' means "NCAA school
 *   whose division is not on record", so nothing is silently hidden.
 */
export function buildResults(rows, { gender = '', divisions = [], states = [] } = {}) {
  const bySchool = new Map();
  for (const r of rows || []) {
    if (!r || !r.school) continue;
    if (states.length && !states.includes(r.state)) continue;
    const key = r.source_url || r.school;
    if (!bySchool.has(key)) bySchool.set(key, { school: r.school, state: r.state || '', assoc: r.assoc || '', source_url: r.source_url || '', rows: [] });
    bySchool.get(key).rows.push(r);
  }
  const out = [];
  for (const s of bySchool.values()) {
    const division = divisionOf(s.school, s.assoc) || (s.assoc === 'NCAA' ? 'NCAA' : s.assoc);
    if (divisions.length && !divisions.includes(division)) continue;
    const pick = chooseSuggestion(s.rows, { gender });
    if (!pick.best) continue;
    out.push({
      school: s.school, state: s.state, assoc: s.assoc, division,
      sourceUrl: s.source_url, checkedAt: pick.checkedAt,
      best: pick.best, coachesWithAddress: pick.coaches.length, staffWithAddress: pick.staff.length,
    });
  }
  out.sort((a, b) => a.state.localeCompare(b.state) || a.school.localeCompare(b.school));
  return out;
}

/** Every spelling of a school name worth matching: as written, and "X University" / "University of X". */
export function schoolKeys(name) {
  const k = norm(name);
  if (!k) return [];
  const alt = k.replace(/^university of /, '').replace(/ university$/, '');
  return alt && alt !== k ? [k, alt, `${alt} university`, `university of ${alt}`] : [k, `${k} university`, `university of ${k}`];
}

/**
 * The numbers for the Coach Finder strip on the roster: how many programs in
 * the athlete's sport have an address (exactly what the Finder lists with no
 * filters), and how many of those are in the states the athlete's own list
 * already leans toward.
 *
 * A state counts only when it holds at least two of the roster's schools, or
 * is the only state the roster touches, so "41 of them in Texas" names a
 * region the family has actually chosen rather than an accident of one pick.
 * At most two states, most schools first. Roster schools that match nothing
 * are ignored; the totals never depend on them.
 *
 * @param {Array<{school:string,state:string}>} results buildResults output
 * @param {string[]} rosterSchools the athlete's coaches' school names
 * @returns {{count:number, states:string[], nearby:number}}
 */
export function finderTeaser(results, rosterSchools) {
  const list = results || [];
  const stateOf = new Map();
  for (const r of list) {
    if (!r?.state) continue;
    for (const k of schoolKeys(r.school)) if (!stateOf.has(k)) stateOf.set(k, r.state);
  }
  const seen = new Set();
  const perState = new Map();
  for (const name of rosterSchools || []) {
    const keys = schoolKeys(name);
    if (!keys.length || seen.has(keys[0])) continue;
    seen.add(keys[0]);
    const st = keys.map((k) => stateOf.get(k)).find(Boolean);
    if (st) perState.set(st, (perState.get(st) || 0) + 1);
  }
  const ranked = [...perState.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const states = (ranked.length === 1 ? ranked : ranked.filter(([, n]) => n >= 2)).slice(0, 2).map(([s]) => s);
  const nearby = states.length ? list.filter((r) => states.includes(r.state)).length : 0;
  return { count: list.length, states, nearby };
}

/**
 * Read one sport's coach_contacts rows that carry an address, paging past
 * PostgREST's 1,000-row ceiling. Ordered by school then id so pages never
 * overlap or skip rows that share a school name. Football alone is over
 * 8,000 rows, so the ceiling is twelve pages.
 *
 * @param {object} admin a service-role Supabase client
 * @param {string} key a sportOf() key
 * @param {{states?:string[], maxPages?:number}} [opts]
 * @returns {Promise<{rows:Array, truncated:boolean, error?:string}>}
 */
export async function fetchContactRows(admin, key, { states = [], maxPages = 12 } = {}) {
  const PAGE = 1000;
  const rows = [];
  for (let page = 0; page < maxPages; page++) {
    let query = admin
      .from('coach_contacts')
      .select('school, state, assoc, sport, source_url, name, title, email, kind, rank, gender, checked_at')
      .eq('sport', key)
      .not('email', 'is', null)
      .order('school')
      .order('id')
      .range(page * PAGE, page * PAGE + PAGE - 1);
    if (states.length) query = query.in('state', states);
    const { data, error } = await query;
    if (error) return { rows, truncated: false, error: error.message };
    rows.push(...(data || []));
    if ((data || []).length < PAGE) return { rows, truncated: false };
  }
  return { rows, truncated: true };
}
