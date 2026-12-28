// "Write to your first coach" on Today (Dec 28 2026).
//
// Setup adds each school as "Coaching Staff" with no address, and the only
// thing Today offered was a link out to the college's website. In the week of
// Dec 20, 28 of the 29 schools new athletes had added still had no address,
// and RecruitGrid already held one for all 28. This picks those schools and
// the one person to write to at each, so the athlete gets the address and the
// email without leaving.
//
// Nothing here ever returns an address to the page: /api/first-coach hands it
// over, and counts it against the Free plan's ten, when the athlete asks.
//
// Relative imports with extensions, so scripts/test-first-coach.mjs can load
// it in plain node.
import { schoolKey, genderOfText } from './list-matches.js';
import { sportOf } from './staff-page-parser.js';
import { chooseSuggestion, hostOf } from './coach-suggest.js';

/** Schools looked up at once. As these get an address, the next ones move up. */
export const MAX_SCHOOLS = 10;

const TIER_RANK = { target: 0, safety: 1, dream: 2 };
const clean = (v) => String(v || '').trim();
export const isPlaceholder = (name) => !clean(name) || /^coach(ing)? staff$/i.test(clean(name));

/** On the list, never written to, and no address to write to. */
export const needsAddress = (c) =>
  Boolean(c) && !clean(c.email) && Boolean(clean(c.school)) && !c.last_emailed_at && (!c.status || c.status === 'not_contacted');

/**
 * The schools to look up, best first: one whose questionnaire was just sent,
 * then targets before dreams. A school that already has a coach with an
 * address, in the same sport, is left out: the athlete can write to that one.
 *
 * @param {Array}  coaches   the athlete's roster rows
 * @param {object} o
 * @param {string} o.sport   the athlete's sport, for rows that name none
 * @param {'men'|'women'|''} o.gender  when the athlete's team is known
 * @param {(school: string, opts: {level: string}) => string} o.directoryFor
 * @returns {Array<{id, school, name, url, sport, gender}>}
 */
export function schoolsToLookUp(coaches, { sport = '', gender = '', directoryFor }) {
  const all = coaches || [];
  const keyOf = (c) => `${schoolKey(c.school)}|${sportOf(clean(c.sport) || clean(sport))}`;
  const done = new Set(all.filter((c) => clean(c.email)).map(keyOf));
  const when = (c) => (c.questionnaire_submitted_at ? new Date(c.questionnaire_submitted_at).getTime() : 0);
  const out = [];
  const rows = all.filter(needsAddress).sort((a, b) => when(b) - when(a) || (TIER_RANK[a.tier] ?? 3) - (TIER_RANK[b.tier] ?? 3));
  for (const c of rows) {
    const text = clean(c.sport) || clean(sport);
    const key = sportOf(text);
    if (!key || done.has(keyOf(c))) continue;
    const url = directoryFor(c.school, { level: c.level || '' });
    if (!url) continue;
    // Two rows for one school (two coaches typed by name) are both kept; two
    // placeholders for it would be the same offer twice.
    if (isPlaceholder(c.name)) done.add(keyOf(c));
    out.push({ id: c.id, school: clean(c.school), name: clean(c.name), url, sport: key, gender: genderOfText(text) || genderOfText(sport) || gender || '' });
    if (out.length === MAX_SCHOOLS) break;
  }
  return out;
}

const nameKey = (v) => clean(v).toLowerCase().replace(/^coach\s+/, '').replace(/[^a-z ]/g, '').replace(/\s+/g, ' ');

// Never worth asking "men's or women's?" about.
const ONE_TEAM = new Set(['football', 'baseball', 'softball', 'field hockey']);

/**
 * Who to write to at one school.
 *
 * Most schools list a men's and a women's staff for the same sport, and no
 * gender is stored for an athlete. Picking one anyway would send some of them
 * to the wrong coach, so whenever the pick belongs to one team and theirs
 * isn't known, it asks: { needTeam: true }. That includes a school with only
 * the women's coach on file.
 *
 * A coach the athlete typed by name is only matched to that same person. Any
 * other address would put one coach's email under another's name.
 *
 * @param {object} target  one row from schoolsToLookUp()
 * @param {Array}  rows    coach_contacts rows for the same page and sport
 * @returns {{needTeam: true} | {contact: object, checkedAt: string|null} | null}
 */
export function contactFor(target, rows) {
  const mine = (rows || []).filter((r) => clean(r.email));
  if (!isPlaceholder(target.name)) {
    const same = mine.filter((r) => r.kind === 'coach' && nameKey(r.name) === nameKey(target.name));
    return same.length ? { contact: same[0], checkedAt: same[0].checked_at || null } : null;
  }
  const { best, checkedAt } = chooseSuggestion(mine, { gender: target.gender });
  if (best && !target.gender && !ONE_TEAM.has(target.sport) && ['men', 'women'].some((g) => mine.some((r) => r.gender === g))) return { needTeam: true };
  return best ? { contact: best, checkedAt } : null;
}

const SPORT_LABELS = { swimming: 'Swimming', track: 'Track and Field', 'field hockey': 'Field Hockey' };
const TEAM_WORD = { men: "Men's ", women: "Women's " };

/**
 * "Recruiting Coordinator, Football". Titles come from the school's page as
 * typed, so phone numbers, addresses and handles are taken out, and the sport
 * is added when the title leaves it out. A "title" that is only the person's
 * name again is dropped.
 */
export function roleLine(contact) {
  const title = clean(contact?.title)
    .replace(/\S+@\S+\.\S+/g, '')
    .replace(/\(?@\w+\)?/g, '')
    .replace(/(?:\b(?:phone|office|cell|tel|ph)\b[.:]*\s*)?\(?\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{4}/gi, '')
    .replace(/\(\s*\)/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/[\s,;:|/-]+$/, '')
    .trim();
  const key = contact?.sport || sportOf(clean(contact?.heading));
  const sport = key ? `${TEAM_WORD[contact?.gender] || ''}${SPORT_LABELS[key] || key[0].toUpperCase() + key.slice(1)}` : '';
  if (!title || nameKey(title) === nameKey(contact?.name)) return sport;
  return sport && sportOf(title) !== key ? `${title}, ${sport}` : title;
}

/** What the page is told about one school. Never an address. */
export function publicItem(target, found) {
  const base = { coachId: target.id, school: target.school, url: target.url, host: hostOf(target.url) };
  if (found.needTeam) return { ...base, needTeam: true };
  const { contact, checkedAt } = found;
  return { ...base, name: clean(contact.name), role: roleLine(contact), kind: contact.kind, checkedAt };
}

/**
 * What changes on the athlete's roster row. A program contact who isn't a
 * coach keeps the row as "Coaching Staff", so the email opens "Hi Coach,"
 * and not "Hi Coach" followed by an operations director's name.
 */
export function rowPatch(target, contact) {
  const patch = { email: clean(contact.email) };
  if (isPlaceholder(target.name)) patch.name = contact.kind === 'coach' && clean(contact.name) ? clean(contact.name) : 'Coaching Staff';
  return patch;
}

// Men's or women's, asked once and kept in this browser.
const storeKey = (userId) => `rg-first-coach-team-${userId}`;
export function readTeam(userId) {
  try {
    const v = localStorage.getItem(storeKey(userId));
    return v === 'men' || v === 'women' ? v : '';
  } catch { return ''; }
}
export function saveTeam(userId, team) {
  try { localStorage.setItem(storeKey(userId), team); } catch { /* no storage */ }
}
