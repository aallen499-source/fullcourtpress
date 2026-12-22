// The "first questionnaire" card at the top of Today (Dec 21 2026).
//
// Of 65 family sign-ups Dec 1 to 21, 42 published a profile and 32 added a
// school, but only 10 marked a questionnaire sent and 9 emailed a coach. Most
// had arrived on a questionnaire page: they came to fill one out. This picks
// the one form to put in front of them, and what the card says next.
//
// Shown to any family that hasn't marked a questionnaire sent, then once more
// as "now introduce yourself" until a coach is emailed or the card is closed.
//
// Relative imports with extensions, so scripts/test-first-questionnaire.mjs
// can load it in plain node.
import { matchQuestionnaire } from './questionnaire-match.js';
import { schoolKey, genderOfText } from './list-matches.js';
import { isBlockedFormUrl } from './blocked-form-hosts.js';
import { hasContactedAnyone } from './first-email-target.js';

/** Fewer saved answers than this and there is nothing worth copying yet. */
export const MIN_ANSWERS = 4;

const usable = (url) => /^https?:\/\//i.test(String(url || '')) && !isBlockedFormUrl(url);
const TIER_RANK = { target: 0, safety: 1, dream: 2 };
const byTier = (a, b) => (TIER_RANK[a.tier] ?? 3) - (TIER_RANK[b.tier] ?? 3);

/**
 * The form or forms for one school and sport: [] when there is none, one when
 * the team is clear, and the boys' and girls' forms side by side when the
 * school has both and nothing says which (no gender is stored for an athlete).
 * Never another sport's form.
 */
export function formsFor(rows, school, sport, athleteGender = '') {
  if (!String(sport || '').trim()) return [];
  const clean = sport.trim();
  const live = (rows || []).filter((r) => usable(r[5]));
  const one = matchQuestionnaire(live, school, clean, athleteGender);
  if (one) return [{ url: one[5], team: '' }];
  if (genderOfText(clean) || athleteGender) return [];
  const men = matchQuestionnaire(live, school, clean, 'men');
  const women = matchQuestionnaire(live, school, clean, 'women');
  return men && women ? [{ url: men[5], team: 'Boys' }, { url: women[5], team: 'Girls' }] : [];
}

const LEVELS = { d1: ['D1', 'Division I'], d2: ['D2', 'Division II'], d3: ['D3', 'Division III'], naia: ['NAIA', 'NAIA'], juco: ['JUCO', 'JUCO'] };
const sportSlug = (s) => String(s || '').trim().toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/**
 * The list page a family came from ("/questionnaires/d1/soccer"), when it is
 * a division page for their own sport: { level: 'D1', label: 'Division I soccer' }.
 */
export function landingListOf(user, sport) {
  const m = String(user?.user_metadata?.rg_touch?.first?.land || '').match(/^questionnaires\/([a-z0-9]+)\/([a-z-]+)$/);
  const level = m && LEVELS[m[1]];
  if (!level || !sport || sportSlug(sport) !== m[2]) return null;
  return { level: level[0], label: `${level[1]} ${sport.trim().toLowerCase()}` };
}

/**
 * What the card shows, or null for no card.
 *
 * @param {object} o
 * @param {Array}  o.coaches  the athlete's roster rows
 * @param {Array}  o.rows     [school, state, level, gender, sport, url]; NOT
 *   de-duplicated by url (many schools run one form for every sport)
 * @param {string} o.sport    the athlete's sport
 * @param {number} o.answers  how many answers My Info can fill in
 * @param {object|null} o.landing  the school they came for (lib/landing-school.js)
 * @param {boolean} o.canAdd  false when the free plan has no room for a school
 * @param {{closed?: boolean, opened?: {school: string, url: string}}} o.saved
 * @returns {{phase: 'start'|'back'|'sent'|'pick', school?: string, coach?: object|null, forms?: Array, cameFor?: boolean, openedUrl?: string} | null}
 */
export function firstQuestionnaire({ coaches = [], rows = [], sport = '', athleteGender = '', answers = 0, landing = null, canAdd = true, saved = {} }) {
  if (saved?.closed) return null;

  const sent = coaches
    .filter((c) => c.questionnaire_submitted_at)
    .sort((a, b) => new Date(b.questionnaire_submitted_at) - new Date(a.questionnaire_submitted_at));
  if (sent.length) {
    if (hasContactedAnyone(coaches)) return null;
    // A row for that school with an address beats the placeholder the
    // questionnaire was tracked on.
    const key = schoolKey(sent[0].school);
    const withEmail = coaches.find((c) => (c.email || '').trim() && schoolKey(c.school) === key);
    return { phase: 'sent', school: sent[0].school || '', coach: withEmail || sent[0] };
  }
  if (answers < MIN_ANSWERS) return null;

  const cameKey = landing ? schoolKey(landing.name) : '';
  const onList = [
    ...coaches.filter((c) => cameKey && schoolKey(c.school) === cameKey),
    ...coaches.filter((c) => !(cameKey && schoolKey(c.school) === cameKey)).sort(byTier),
  ];
  const landingOnList = onList.some((c) => cameKey && schoolKey(c.school) === cameKey);

  let pick = null;
  if (landing && !landingOnList && canAdd) {
    // Said "Yes, I sent it" on the public page: the Roster strip adds it as
    // sent. Asking them to fill it out again would be wrong.
    if (landing.sent) return null;
    const own = (landing.forms || []).map((f) => [landing.name, '', landing.level || '', f.gender || 'Both', f.sport, f.url]);
    const forms = formsFor(own, landing.name, sport, athleteGender);
    if (forms.length) pick = { school: landing.name, coach: null, forms, cameFor: true };
  }
  for (const c of pick ? [] : onList) {
    if (!(c.school || '').trim()) continue;
    const forms = usable(c.questionnaire_url)
      ? [{ url: c.questionnaire_url, team: '' }]
      : formsFor(rows, c.school, c.sport || sport, genderOfText(sport) || athleteGender);
    if (!forms.length) continue;
    pick = { school: c.school.trim(), coach: c, forms, cameFor: Boolean(cameKey) && schoolKey(c.school) === cameKey };
    break;
  }
  if (!pick) return { phase: 'pick' };

  const opened = saved?.opened;
  if (opened && schoolKey(opened.school) === schoolKey(pick.school)) {
    return { phase: 'back', ...pick, openedUrl: pick.forms.some((f) => f.url === opened.url) ? opened.url : pick.forms[0].url };
  }
  return { phase: 'start', ...pick };
}

// Which form was opened, and whether the card was closed: this browser only.
// Kept in storage because a phone often reloads the page after a trip to the
// school's site, which is exactly when "Did you send it?" has to be there.
const storeKey = (userId) => `rg-first-q-${userId}`;

export function readFirstQ(userId) {
  try {
    const v = JSON.parse(localStorage.getItem(storeKey(userId)) || '{}');
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}

export function saveFirstQ(userId, value) {
  try { localStorage.setItem(storeKey(userId), JSON.stringify(value)); } catch { /* no storage */ }
}
