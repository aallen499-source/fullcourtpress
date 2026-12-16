// The school a family was looking at when they found RecruitGrid.
//
// Dec 10 2026: of 50 signups with a recorded source, 12 arrived on one
// school's questionnaire page (5 of those from ChatGPT answers), and 7 of the
// 12 never put a single school on their list. They came for one school. The
// setup's schools step and an empty Roster now offer that school back to
// them, already filled in, with its questionnaire one tap away.
//
// The landing page comes from lib/first-touch.js, saved on the account at
// sign-up (user_metadata.rg_touch.first.land). Only single-school pages count:
// /questionnaires/school/<slug> and /coaches/<slug>. A list page (a state, a
// division) names no one school, so it offers nothing.
//
// No Next imports: the app page and the API route both use this.

const SLUG = /^[a-z0-9-]{2,80}$/;

/**
 * The school slug from a ?track= value, or null. "Track" buttons on the
 * questionnaire pages (Dec 10 2026) send a visitor to sign in with the school
 * they picked; the slug is a questionnaire school page's slug.
 */
export function trackSlugFrom(value) {
  const v = String(value || '').trim().toLowerCase();
  return SLUG.test(v) ? v : null;
}

/** { kind: 'questionnaires' | 'coaches', slug } from a signed-in user, or null. */
export function landingSchoolOf(user) {
  const land = String(user?.user_metadata?.rg_touch?.first?.land || '');
  const m = land.match(/^(questionnaires\/school|coaches)\/([^/?#]+)$/);
  if (!m || !SLUG.test(m[2])) return null;
  return { kind: m[1] === 'coaches' ? 'coaches' : 'questionnaires', slug: m[2] };
}

/**
 * The questionnaire for the athlete's sport, or null. Forms are
 * { sport, gender, url } with gender 'Men' | 'Women' | 'Both'. A form for the
 * athlete's own team wins over a shared one; a form for the other team is
 * never offered.
 */
export function landingFormFor(forms, sport, gender = '') {
  const s = String(sport || '').toLowerCase();
  if (!s || !Array.isArray(forms)) return null;
  const same = forms.filter((x) => String(x.sport || '').toLowerCase() === s);
  if (!same.length) return null;
  const g = String(gender || '').toLowerCase();
  if (g) {
    return same.find((x) => x.gender.toLowerCase() === g)
      || same.find((x) => x.gender === 'Both')
      || null;
  }
  return same.length === 1 ? same[0] : same.find((x) => x.gender === 'Both') || null;
}

/** True when a school with this name is already on the roster. */
export function onRoster(coaches, name) {
  const key = (v) => String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const want = key(name);
  return Boolean(want) && (coaches || []).some((c) => key(c.school) === want);
}

/**
 * The questionnaire link to show for this school and sport:
 * { href, label, external } or null. The exact form when there is one; when
 * the school has forms for the sport but which team is unknown (basketball,
 * soccer), the school's page on RecruitGrid, which lists both.
 */
export function landingLinkFor(school, sport, gender = '') {
  if (!school || !sport) return null;
  const form = landingFormFor(school.forms, sport, gender);
  if (form) return { href: form.url, label: `${sport} questionnaire`, external: true };
  const any = (school.forms || []).some((x) => String(x.sport || '').toLowerCase() === String(sport).toLowerCase());
  if (any && school.page) return { href: school.page, label: `${sport} questionnaires`, external: false };
  return null;
}

// "Did you send it?" (Dec 14 2026, app/questionnaires/ReturnNote.jsx). A
// visitor who opens a school's form and comes back is asked whether they sent
// it. "Yes" remembers the school here, in this browser, and goes on to
// /app?track=<slug>; when that school is then added (setup or the Track
// strip) it goes on the list with its questionnaire already marked sent.
// Browser storage rather than the URL: sign-in is a typed code in the same
// browser, and the URL already carries ?track= through three hops.
const SENT_KEY = 'rg-qsent';
const SENT_MS = 14 * 86400000;

function readSent() {
  try {
    const all = JSON.parse(localStorage.getItem(SENT_KEY) || '{}');
    return all && typeof all === 'object' ? all : {};
  } catch {
    return {};
  }
}

/** Remember, in this browser, that the questionnaire for this slug was sent. */
export function markQuestionnaireSent(slug, now = Date.now()) {
  const s = trackSlugFrom(slug);
  if (!s) return;
  const all = readSent();
  for (const k of Object.keys(all)) if (!(now - all[k] < SENT_MS)) delete all[k];
  all[s] = now;
  try { localStorage.setItem(SENT_KEY, JSON.stringify(all)); } catch { /* no storage */ }
}

/** True when this browser said, in the last two weeks, that it sent this one. */
export function questionnaireSent(slug, now = Date.now()) {
  const s = trackSlugFrom(slug);
  if (!s) return false;
  const at = readSent()[s];
  return typeof at === 'number' && now - at < SENT_MS;
}

/**
 * A school's everyday name for a one-line note: "Auburn University" ->
 * "Auburn", "University of Alabama" -> "Alabama". Only "University" is
 * dropped; "Boston College" stays whole. Falls back to the full name.
 */
export function shortSchoolName(name) {
  const full = String(name || '').trim();
  const short = full.replace(/^the\s+/i, '').replace(/^University of\s+/i, '').replace(/\s+University$/i, '').trim();
  return short.length >= 3 && !/^(of|at)\b/i.test(short) ? short : full;
}
