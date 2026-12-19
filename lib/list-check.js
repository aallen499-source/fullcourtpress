// The list check: what a careful person notices reading one athlete's list of
// schools (added 2026-12-08).
//
// On Dec 7 and 8 Angela answered the first families who wrote back to her
// gift notes, and every answer needed the same few checks done by hand:
//
//   - Kingston had emailed an assistant athletic trainer at Miami and an
//     operations staffer at Notre Dame, not coaches.
//   - Kingston and Massimo had only top D1 schools on their lists.
//   - Paxton and Kingston hadn't filled out one questionnaire, though several
//     of their schools have one.
//   - Paxton's profile had no weight, for an offensive lineman.
//
// Each of those families wrote back again. This file is those checks written
// down so they can run every morning. It is plain code on purpose: it decides
// WHAT is worth saying, only from data the site already has. Claude turns the
// findings into a note in her voice (lib/list-note-writer.js) and Angela reads
// every note before it goes (/outreach).
//
// Nothing here talks to the database or the network, so it is all tested by
// scripts/test-list-check.mjs.

import { schoolKey, sportOfText, genderOfText, listMatches } from './list-matches.js';

// ---------------------------------------------------------------------------
// Who did they add? Coach or not.
// ---------------------------------------------------------------------------

// Anyone whose job is recruiting is the right person, whatever else the title
// says ("Director of Player Personnel", "Recruiting Content Specialist").
const RECRUITING = /recruit|personnel|scouting/;

// Jobs that are never the recruiting contact, even when "coach" is in the
// title: a strength coach, an athletic trainer, the video staff.
const NEVER_RECRUITING =
  /athletic train|\btrainer\b|physical therap|rehab|sports? science|sports? medicine|strength|conditioning|athletic performance|nutrition|dietitian|equipment|video|creative|digital|brand|technology|social media|graphic|chaplain|faculty|academic|life skills|student manager|team manager|graduate manager/;

// A coach. "Assistant Coach / Director of Operations" at a small school is a
// real coach who also runs the office, so these win over the office words.
const COACH =
  /\bhead\b[^,;/]*\bcoach\b|\bco[- ]?head coach\b|\bassociate head coach\b|\bassistant head coach\b|\bassistant coach\b|\bassociate coach\b/;

// Office and operations jobs: wrong only when nothing above says coach.
// Not plain "manager": a football General Manager runs the roster and
// recruiting now. Student, team and equipment managers are caught above.
const OFFICE =
  /operations|administrat|\boffice\b|player engagement|player development|internal relations|chief of staff|performance/;

/**
 * 'recruiting' | 'coach' | 'support' | '' (unknown, never flagged).
 *
 * Deliberately conservative. A note that tells a family the coach they wrote
 * to is "not a coach" when he is would cost Angela their trust, so anything
 * unclear (analysts, general managers, graduate assistants) is left alone.
 */
export function classifyTitle(title) {
  const t = String(title || '').toLowerCase().replace(/\s+/g, ' ').trim();
  if (!t) return '';
  if (RECRUITING.test(t)) return 'recruiting';
  if (NEVER_RECRUITING.test(t)) return 'support';
  if (COACH.test(t)) return 'coach';
  if (OFFICE.test(t)) return 'support';
  if (/\bcoach\b|coordinator|graduate assistant/.test(t)) return 'coach';
  return '';
}

// ---------------------------------------------------------------------------
// Nearby programs: home state plus the states that touch it.
// ---------------------------------------------------------------------------

export const STATE_NEIGHBORS = {
  AL: ['FL', 'GA', 'MS', 'TN'], AK: [], AZ: ['CA', 'CO', 'NM', 'NV', 'UT'],
  AR: ['LA', 'MO', 'MS', 'OK', 'TN', 'TX'], CA: ['AZ', 'NV', 'OR'],
  CO: ['AZ', 'KS', 'NE', 'NM', 'OK', 'UT', 'WY'], CT: ['MA', 'NY', 'RI'],
  DE: ['MD', 'NJ', 'PA'], DC: ['MD', 'VA'], FL: ['AL', 'GA'],
  GA: ['AL', 'FL', 'NC', 'SC', 'TN'], HI: [], ID: ['MT', 'NV', 'OR', 'UT', 'WA', 'WY'],
  IL: ['IA', 'IN', 'KY', 'MO', 'WI'], IN: ['IL', 'KY', 'MI', 'OH'],
  IA: ['IL', 'MN', 'MO', 'NE', 'SD', 'WI'], KS: ['CO', 'MO', 'NE', 'OK'],
  KY: ['IL', 'IN', 'MO', 'OH', 'TN', 'VA', 'WV'], LA: ['AR', 'MS', 'TX'], ME: ['NH'],
  MD: ['DE', 'PA', 'VA', 'WV', 'DC'], MA: ['CT', 'NH', 'NY', 'RI', 'VT'],
  MI: ['IN', 'OH', 'WI'], MN: ['IA', 'ND', 'SD', 'WI'], MS: ['AL', 'AR', 'LA', 'TN'],
  MO: ['AR', 'IA', 'IL', 'KS', 'KY', 'NE', 'OK', 'TN'], MT: ['ID', 'ND', 'SD', 'WY'],
  NE: ['CO', 'IA', 'KS', 'MO', 'SD', 'WY'], NV: ['AZ', 'CA', 'ID', 'OR', 'UT'],
  NH: ['MA', 'ME', 'VT'], NJ: ['DE', 'NY', 'PA'], NM: ['AZ', 'CO', 'OK', 'TX', 'UT'],
  NY: ['CT', 'MA', 'NJ', 'PA', 'VT'], NC: ['GA', 'SC', 'TN', 'VA'], ND: ['MN', 'MT', 'SD'],
  OH: ['IN', 'KY', 'MI', 'PA', 'WV'], OK: ['AR', 'CO', 'KS', 'MO', 'NM', 'TX'],
  OR: ['CA', 'ID', 'NV', 'WA'], PA: ['DE', 'MD', 'NJ', 'NY', 'OH', 'WV'], RI: ['CT', 'MA'],
  SC: ['GA', 'NC'], SD: ['IA', 'MN', 'MT', 'ND', 'NE', 'WY'],
  TN: ['AL', 'AR', 'GA', 'KY', 'MO', 'MS', 'NC', 'VA'], TX: ['AR', 'LA', 'NM', 'OK'],
  UT: ['AZ', 'CO', 'ID', 'NM', 'NV', 'WY'], VT: ['MA', 'NH', 'NY'],
  VA: ['KY', 'MD', 'NC', 'TN', 'WV', 'DC'], WA: ['ID', 'OR'],
  WV: ['KY', 'MD', 'OH', 'PA', 'VA'], WI: ['IA', 'IL', 'MI', 'MN'],
  WY: ['CO', 'ID', 'MT', 'NE', 'SD', 'UT'],
};

/** Home state first, then its neighbors. Empty for anything not a US state. */
export function nearbyStates(state) {
  const s = String(state || '').trim().toUpperCase();
  return STATE_NEIGHBORS[s] ? [s, ...STATE_NEIGHBORS[s]] : [];
}

// Sports where the gender is the sport. Everything else needs the athlete's
// gender before a school can be suggested: a girls' soccer player must never
// be sent to a school that only has a men's team.
const ONE_GENDER = { football: 'men', baseball: 'men', softball: 'women' };

/**
 * 'men' | 'women' | '' for this athlete, from the sport itself, then the
 * roster's own sport text ("Women's Soccer"), then the genders of the coaches
 * they picked (a clear majority only).
 */
export function athleteGender({ sport, coaches = [], contactGenders = [] }) {
  if (ONE_GENDER[sport]) return ONE_GENDER[sport];
  for (const c of coaches) {
    const g = genderOfText(c.sport);
    if (g) return g;
  }
  const tally = { men: 0, women: 0 };
  for (const g of contactGenders) if (g === 'men' || g === 'women') tally[g] += 1;
  if (tally.men > tally.women) return 'men';
  if (tally.women > tally.men) return 'women';
  return '';
}

/**
 * Programs in the athlete's sport near home that aren't on the list yet.
 *
 * Built from coach_contacts, so every school here has real staff listed for
 * that sport: the program exists. Division comes from divisionOf (NCAA rows)
 * or the association (NAIA, JUCO).
 *
 * @param contacts   coach_contacts rows ({ school, state, assoc, gender })
 *                   already filtered to the athlete's sport
 * @param listKeys   Set of schoolKey values already on the list
 * @param divisionOf (school) => 'D1' | 'D2' | 'D3' | ''
 * @param limit      most rows to return, home state first
 */
export function nearbyPrograms({ state, gender, contacts, listKeys, divisionOf, questionnaireFor, limit = 80 }) {
  const states = nearbyStates(state);
  if (!states.length || !gender) return [];
  const seen = new Map();
  for (const c of contacts || []) {
    if (!states.includes(c.state)) continue;
    // Gender on a contact row: 'men', 'women', 'both' or '' (one team only).
    if (c.gender && c.gender !== 'both' && c.gender !== gender) continue;
    const key = schoolKey(c.school);
    if (!key || listKeys.has(key) || seen.has(key)) continue;
    const level = c.assoc === 'NCAA' ? divisionOf(c.school) || 'NCAA' : c.assoc;
    seen.set(key, {
      school: String(c.school).trim(),
      state: c.state,
      level,
      questionnaire: questionnaireFor ? !!questionnaireFor(c.school) : false,
    });
  }
  const order = (s) => states.indexOf(s);
  return [...seen.values()]
    .sort((a, b) => order(a.state) - order(b.state) || a.school.localeCompare(b.school))
    .slice(0, limit);
}

// ---------------------------------------------------------------------------
// Questionnaires
// ---------------------------------------------------------------------------

/**
 * The questionnaire for one school in one sport, or null. The same rule the
 * roster uses (findQuestionnaire in app/app/page.jsx): sport must agree, and
 * where a school has separate men's and women's forms and the gender is
 * unknown, no match, because sending a boy to the women's form is the error.
 *
 * @param rows [school, state, level, gender, sport, url]
 */
export function questionnaireMatcher(rows, sport, gender) {
  const byKey = new Map();
  for (const r of rows || []) {
    const key = schoolKey(r[0]);
    if (!key || !r[5]) continue;
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(r);
  }
  return (school) => {
    const hits = byKey.get(schoolKey(school));
    if (!hits) return null;
    const sp = String(sport || '').toLowerCase();
    const bySport = sp
      ? hits.filter((r) => {
          const rs = String(r[4] || '').toLowerCase();
          return rs && (sp.includes(rs) || rs.includes(sp) || sportOfText(rs) === sp);
        })
      : hits;
    if (!bySport.length) return null;
    const shared = bySport.find((r) => r[3] === 'Both');
    if (gender) return bySport.find((r) => String(r[3]).toLowerCase() === gender) || shared || null;
    const genders = new Set(bySport.map((r) => r[3]).filter((g) => g !== 'Both'));
    if (genders.size > 1) return shared || null;
    return bySport[0];
  };
}

// ---------------------------------------------------------------------------
// Profile gaps that matter for the sport
// ---------------------------------------------------------------------------

// What a coach looks for first, per sport. Weight for football because
// position fit depends on it (Paxton, an offensive lineman with no weight).
const NEEDS = {
  football: ['film', 'position', 'height', 'weight', 'gpa'],
  basketball: ['film', 'position', 'height', 'gpa'],
  volleyball: ['film', 'position', 'height', 'gpa'],
  baseball: ['film', 'position', 'gpa'],
  softball: ['film', 'position', 'gpa'],
  soccer: ['film', 'position', 'gpa'],
  track: ['gpa'],
};

export function profileGaps(profile, { hasFilm = false } = {}) {
  const sport = sportOfText(profile?.sport);
  const needs = NEEDS[sport] || ['gpa'];
  const missing = [];
  if (!profile?.public_published) missing.push('published');
  for (const n of needs) {
    if (n === 'film' ? !hasFilm : !String(profile?.[n] ?? '').trim()) missing.push(n);
  }
  return missing;
}

// ---------------------------------------------------------------------------
// The check itself
// ---------------------------------------------------------------------------

const DIVISIONS = ['D1', 'D2', 'D3', 'NAIA', 'JUCO'];

// How much each finding is worth. A draft is only written when the total
// reaches WORTH_WRITING: one small thing is not a reason to email a family.
const WEIGHT = {
  wrong_contact: 3,
  all_d1: 2,
  questionnaires: 2,
  none_emailed: 2,
  short_list: 1,
  profile_gaps: 1,
  camps: 1,
};
export const WORTH_WRITING = 3;

/**
 * Everything the note writer needs about one account, and nothing more.
 *
 * Deliberately left out: last name, email addresses, phone numbers, parent
 * details, the athlete's high school and city, and coaches' names. The note
 * never needs them, so they never leave the site.
 *
 * @param o.profile        profiles row
 * @param o.coaches        this account's roster rows
 * @param o.contactByEmail Map of lowercased email -> coach_contacts row
 * @param o.questionnaires [school, state, level, gender, sport, url] rows
 * @param o.camps          upcoming camps (listable, future dates)
 * @param o.nearbyContacts coach_contacts rows in the athlete's sport
 * @param o.divisionOf     (school) => 'D1' | 'D2' | 'D3' | ''
 * @param o.hasFilm        the account has at least one film
 * @param o.withNearby     always include nearby programs (the reply helper:
 *                         a family may ask what to add even when the list is
 *                         long and not all D1)
 */
export function checkList({
  profile,
  coaches = [],
  contactByEmail = new Map(),
  questionnaires = [],
  camps = [],
  nearbyContacts = [],
  divisionOf = () => '',
  hasFilm = false,
  withNearby = false,
}) {
  const sport = sportOfText(profile?.sport) || sportOfText(coaches.find((c) => sportOfText(c.sport))?.sport);
  // One address can be on several staff pages (a coach of men's and women's
  // track), so prefer the row for this athlete's sport.
  const contactFor = (c) => {
    if (!c.email) return null;
    const hit = contactByEmail.get(String(c.email).trim().toLowerCase());
    if (!Array.isArray(hit)) return hit || null;
    return hit.find((r) => r.sport === sport) || hit[0] || null;
  };
  const gender = athleteGender({
    sport,
    coaches,
    contactGenders: coaches.map((c) => contactFor(c)?.gender).filter(Boolean),
  });
  const qFor = questionnaireMatcher(questionnaires, sport, gender);

  // One entry per school. Two coaches at one school is normal (head coach and
  // position coach), so the school is the unit for levels and questionnaires,
  // and each coach still gets their own title check.
  // schoolKey gives '' for a name that means two schools ("Miami" is Florida
  // and Ohio). Such a row still counts for its level and its coach's title;
  // it just never matches a questionnaire or a camp, which is the safe side.
  const schools = new Map();
  for (const c of coaches) {
    const raw = String(c.school || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const key = schoolKey(c.school) || (raw && `name:${raw}`);
    if (!key) continue;
    if (!schools.has(key)) {
      schools.set(key, {
        school: String(c.school).trim(),
        level: DIVISIONS.includes(c.level) ? c.level : '',
        tier: c.tier || '',
        contacts: [],
        emailed: false,
        questionnaire: 'none',
        camps: [],
      });
    }
    const s = schools.get(key);
    if (!s.level && DIVISIONS.includes(c.level)) s.level = c.level;
    if (!s.tier && c.tier) s.tier = c.tier;
    if (c.status && c.status !== 'not_contacted') s.emailed = true;
    if (c.questionnaire_submitted_at) s.questionnaire = 'done';
    const contact = contactFor(c);
    if (contact?.title) s.contacts.push({ title: String(contact.title).trim(), kind: classifyTitle(contact.title) });
  }
  for (const s of schools.values()) {
    if (s.questionnaire !== 'done' && qFor(s.school)) s.questionnaire = 'available';
  }
  const upcoming = listMatches(coaches, camps, profile?.sport || '', gender);
  for (const m of upcoming) {
    if (m.kind !== 'camp') continue;
    const s = schools.get(schoolKey(m.schools[0]?.name));
    if (s && s.camps.length < 2) s.camps.push({ name: m.camp.camp_name, date: m.camp.date || '' });
  }

  const list = [...schools.values()];
  const findings = [];

  const wrong = [];
  for (const s of list) {
    const bad = s.contacts.filter((x) => x.kind === 'support');
    // Flag a school only when nobody they added there is a coach. A trainer
    // added next to the head coach is harmless.
    if (bad.length && !s.contacts.some((x) => x.kind === 'coach' || x.kind === 'recruiting')) {
      wrong.push({ school: s.school, title: bad[0].title });
    }
  }
  if (wrong.length) findings.push({ id: 'wrong_contact', schools: wrong });

  const levels = list.map((s) => s.level).filter(Boolean);
  if (levels.length >= 3 && levels.every((l) => l === 'D1')) findings.push({ id: 'all_d1', schools: levels.length });

  const openQ = list.filter((s) => s.questionnaire === 'available').map((s) => s.school);
  if (openQ.length) findings.push({ id: 'questionnaires', schools: openQ });

  if (list.length && !list.some((s) => s.emailed)) findings.push({ id: 'none_emailed', schools: list.length });

  if (list.length && list.length < 5) findings.push({ id: 'short_list', schools: list.length });

  const gaps = profileGaps(profile, { hasFilm });
  if (gaps.length) findings.push({ id: 'profile_gaps', missing: gaps });

  const withCamps = list.filter((s) => s.camps.length).map((s) => ({ school: s.school, ...s.camps[0] }));
  if (withCamps.length) findings.push({ id: 'camps', schools: withCamps });

  const score = findings.reduce((n, f) => n + (WEIGHT[f.id] || 0), 0);

  // Nearby programs are only worth the space when the note will suggest some:
  // an all-D1 list, or a short one.
  const wantNearby = withNearby || findings.some((f) => f.id === 'all_d1' || f.id === 'short_list');
  const nearby = wantNearby
    ? nearbyPrograms({
        state: profile?.school_state,
        gender,
        contacts: nearbyContacts,
        listKeys: new Set(schools.keys()),
        divisionOf,
        questionnaireFor: qFor,
      })
    : [];

  const first = String(profile?.name || '').trim().split(/\s+/)[0] || '';
  return {
    score,
    findings,
    facts: {
      athlete: {
        firstName: first,
        parent: profile?.role === 'parent',
        sport: sport || String(profile?.sport || '').trim(),
        gender,
        position: String(profile?.position || '').trim(),
        classOf: String(profile?.grad_year || '').trim(),
        state: String(profile?.school_state || '').trim(),
        height: String(profile?.height || '').trim(),
        weight: String(profile?.weight || '').trim(),
        gpa: String(profile?.gpa || '').trim(),
        intendedMajor: String(profile?.intended_major || '').trim(),
      },
      list: list.map((s) => ({
        school: s.school,
        level: s.level,
        tier: s.tier,
        emailed: s.emailed,
        contactTitles: s.contacts.map((x) => x.title),
        questionnaire: s.questionnaire,
        camps: s.camps,
      })),
      findings,
      nearby,
    },
  };
}

// ---------------------------------------------------------------------------
// Who gets a note today
// ---------------------------------------------------------------------------

export const STALL_DAYS = 5; // no change to the list for this long
export const QUIET_DAYS = 21; // no note of any kind from Angela for this long
export const REPEAT_DAYS = 45; // no list note for this long
export const SITE_EMAIL_GAP_DAYS = 2; // no automatic RecruitGrid email for this long
export const MAX_SENT_NOTES = 2; // list notes ever sent to one account (2026-12-10)

// Automatic emails that count toward the gap: the 7-day challenge, the two
// setup reminders and the two first-email nudges. A personal note landing the
// day after one of those reads as being chased.
export const SITE_EMAIL_FIELDS = ['challenge_day_sent_at', 'setup_nudge1_at', 'setup_nudge2_at', 'first_email_nudge1_at', 'first_email_nudge2_at'];

const DAY = 24 * 60 * 60 * 1000;

/**
 * Angela's family and test accounts aren't flagged is_owner (that flag opens
 * /outreach), so they are recognised by her own addresses: an account whose
 * parent is her, or whose sign-in address has the same name before the @.
 * Needs login_email, parent_email and parent_confirmed_email on the rows.
 *
 * @returns (profile) => true for her family and test accounts
 */
export function familyCheck(profiles) {
  const lc = (e) => String(e || '').trim().toLowerCase();
  const ownerEmails = new Set((profiles || []).filter((p) => p.is_owner).map((p) => lc(p.login_email)).filter(Boolean));
  const ownerNames = new Set([...ownerEmails].map((e) => e.split('@')[0]));
  return (p) =>
    ownerEmails.has(lc(p.parent_email)) ||
    ownerEmails.has(lc(p.parent_confirmed_email)) ||
    (!!lc(p.login_email) && ownerNames.has(lc(p.login_email).split('@')[0]));
}

/**
 * Accounts worth checking today, before any data about their list is read.
 *
 * @param o.profiles   profiles rows
 * @param o.coaches    all roster rows
 * @param o.lastSentAt Map user_id -> latest outreach_sends.sent_at
 * @param o.lastNoteAt Map user_id -> latest list_notes.created_at
 * @param o.sentNotes  Map user_id -> how many list_notes were sent
 * @param o.forNote    true when drafting notes: also applies the note cap and
 *                     the gap after automatic emails (the Monday read counts
 *                     stalled lists without them)
 * @param o.now        ms
 */
export function stalledAccounts({ profiles, coaches, lastSentAt = new Map(), lastNoteAt = new Map(), sentNotes = new Map(), forNote = false, now = Date.now() }) {
  const lastTouch = new Map();
  const count = new Map();
  for (const c of coaches || []) {
    count.set(c.user_id, (count.get(c.user_id) || 0) + 1);
    const t = Math.max(...[c.created_at, c.updated_at, c.status_changed_at].map((d) => Date.parse(d || '') || 0));
    if (t > (lastTouch.get(c.user_id) || 0)) lastTouch.set(c.user_id, t);
  }
  const year = new Date(now).getUTCFullYear();
  const old = (d, days) => !d || now - Date.parse(d) > days * DAY;
  const isFamily = familyCheck(profiles);
  return (profiles || []).filter((p) => {
    if (p.is_owner || p.role === 'coach' || isFamily(p)) return false;
    if (p.email_reminders === false) return false;
    if (!count.get(p.id)) return false;
    // Graduated this past spring or earlier: the list no longer matters.
    const gy = parseInt(p.grad_year, 10);
    if (gy && gy < year + (new Date(now).getUTCMonth() >= 6 ? 1 : 0)) return false;
    if (now - Date.parse(p.created_at || 0) < STALL_DAYS * DAY) return false;
    if (now - (lastTouch.get(p.id) || 0) < STALL_DAYS * DAY) return false;
    if (!old(lastSentAt.get(p.id), QUIET_DAYS)) return false;
    if (!old(lastNoteAt.get(p.id), REPEAT_DAYS)) return false;
    if (!forNote) return true;
    if ((sentNotes.get(p.id) || 0) >= MAX_SENT_NOTES) return false;
    // Mid-challenge: the challenge is already writing every morning.
    if (p.challenge_started_at && p.email_challenge !== false && (p.challenge_day || 0) < 7) return false;
    if (SITE_EMAIL_FIELDS.some((f) => !old(p[f], SITE_EMAIL_GAP_DAYS))) return false;
    return true;
  });
}

/**
 * One athlete, one note. Some families sign up twice ("GabrielMaddox" and
 * "Gabriel-Maddox", same class, same state, same schools). Same letters in the
 * name, same class year and same state counts as one person; the account used
 * most recently is kept.
 */
export function oneNotePerAthlete(checked) {
  const best = new Map();
  for (const c of checked) {
    const a = c.facts.athlete;
    const name = String(c.fullName || a.firstName || '').toLowerCase().replace(/[^a-z]/g, '');
    const key = name ? `${name}|${a.classOf}|${a.state}` : c.userId;
    const prev = best.get(key);
    if (!prev || (c.lastTouch || 0) > (prev.lastTouch || 0)) best.set(key, c);
  }
  return checked.filter((c) => [...best.values()].includes(c));
}

/**
 * Highest first: the most worth saying, then the class year closest to
 * signing (juniors and seniors), then the most recently active.
 */
export function byPriority(a, b) {
  if (b.score !== a.score) return b.score - a.score;
  const ga = parseInt(a.facts.athlete.classOf, 10) || 9999;
  const gb = parseInt(b.facts.athlete.classOf, 10) || 9999;
  if (ga !== gb) return ga - gb;
  return (b.lastTouch || 0) - (a.lastTouch || 0);
}

// ---------------------------------------------------------------------------
// What Angela sees on /outreach above each draft
// ---------------------------------------------------------------------------

const GAP_WORDS = { published: 'not published', film: 'film', position: 'position', height: 'height', weight: 'weight', gpa: 'GPA' };
const shortDate = (d) =>
  d ? new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }) : '';
const and = (xs) => (xs.length <= 1 ? xs[0] || '' : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

/**
 * The account and the findings in plain words, so she can check a draft
 * against what it was based on without opening the account.
 */
export function describeFacts(facts) {
  const a = facts?.athlete || {};
  const who = [
    a.sport && a.sport[0].toUpperCase() + a.sport.slice(1),
    a.classOf && `class of ${a.classOf}`,
    a.state,
    a.position,
    a.height,
    a.weight && `${a.weight} lb`.replace(/lbs? lb$/, 'lb'),
    a.gpa && `${a.gpa} GPA`,
    a.parent && 'parent runs the account',
  ].filter(Boolean).join(' · ');
  const list = (facts?.list || [])
    .map((s) => `${s.school}${s.level || s.tier ? ` (${[s.level, s.tier].filter(Boolean).join(', ')})` : ''}`)
    .join('; ');
  const found = [];
  for (const f of facts?.findings || []) {
    if (f.id === 'wrong_contact') found.push(`Not a coach: ${f.schools.map((s) => `${s.school} (${s.title})`).join('; ')}`);
    if (f.id === 'all_d1') found.push(`All ${f.schools} schools are D1`);
    if (f.id === 'questionnaires') found.push(`Questionnaire not done: ${and(f.schools)}`);
    if (f.id === 'none_emailed') found.push(`Hasn't emailed any of the ${f.schools} ${f.schools === 1 ? 'school' : 'schools'}`);
    if (f.id === 'short_list') found.push(`Only ${f.schools} ${f.schools === 1 ? 'school' : 'schools'} on the list`);
    if (f.id === 'profile_gaps') {
      if (f.missing.includes('published')) found.push('Profile not published');
      const rest = f.missing.filter((m) => m !== 'published');
      if (rest.length) found.push(`Profile missing: ${and(rest.map((m) => GAP_WORDS[m] || m))}`);
    }
    if (f.id === 'camps') found.push(`Camps coming up: ${f.schools.map((s) => `${s.school} ${shortDate(s.date)}`).join('; ')}`);
  }
  if (facts?.nearby?.length) found.push(`Could suggest from ${facts.nearby.length} nearby programs`);
  return { who, list, found };
}
