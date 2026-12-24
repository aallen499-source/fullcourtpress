// Who gets which personal note on /outreach (split out of the page on
// 2026-12-24 so scripts/test-outreach-picks.mjs can check it).
//
// Pure: rows in, profiles out. The wording lives in lib/outreach.js.

import { FORMS_MIN, MAX_NOTES, newYearFits, newYearHold } from './outreach.js';
import { familyCheck, SITE_EMAIL_FIELDS, SITE_EMAIL_GAP_DAYS } from './list-check.js';

const DAY = 86400000;
const ms = (d) => Date.parse(d || '') || 0;

/**
 * Some families sign up twice: a parent and the athlete, or the same athlete
 * two minutes apart. Same letters in the name, same class and same state is
 * one person (the same test as oneNotePerAthlete in lib/list-check.js).
 */
export function personKey(p) {
  const name = String(p.name || '').toLowerCase().replace(/[^a-z]/g, '');
  return name ? `${name}|${p.grad_year || ''}|${p.school_state || ''}` : p.id;
}

/**
 * @param o.signedInAt  Map user id -> last sign-in, ms
 * @returns { forms, newYear, unsent } lists of profiles, one place each,
 *          with formCount (Map) and hold (why New Year notes can't go yet)
 */
export function pickNotes({ profiles, coaches, films, sent, coachSends, signedInAt = new Map(), now = Date.now() }) {
  const wrote = new Set((coachSends || []).map((r) => r.user_id));
  const formCount = new Map();
  const lastActive = new Map(signedInAt);
  const touch = (id, ...dates) => {
    for (const d of dates) if (ms(d) > (lastActive.get(id) || 0)) lastActive.set(id, ms(d));
  };
  for (const c of coaches || []) {
    if (c.last_emailed_at || (c.status && c.status !== 'not_contacted')) wrote.add(c.user_id);
    if (c.questionnaire_submitted_at) formCount.set(c.user_id, (formCount.get(c.user_id) || 0) + 1);
    touch(c.user_id, c.created_at, c.updated_at, c.status_changed_at);
  }
  for (const f of films || []) touch(f.user_id, f.created_at);

  const got = new Set();
  const lastNote = new Map();
  const notes = new Map();
  for (const s of sent || []) {
    got.add(`${s.user_id}|${s.kind}`);
    notes.set(s.user_id, (notes.get(s.user_id) || 0) + 1);
    if (ms(s.sent_at) > (lastNote.get(s.user_id) || 0)) lastNote.set(s.user_id, ms(s.sent_at));
  }

  const isFamily = familyCheck(profiles || []);
  const family = (profiles || []).filter((p) => !p.is_owner && p.role !== 'coach' && !isFamily(p) && p.public_published);

  // Notes and activity counted per person, across a family's accounts.
  const person = new Map();
  for (const p of family) {
    const k = personKey(p);
    const t = person.get(k) || { notes: 0, active: 0, kinds: new Set() };
    t.notes += notes.get(p.id) || 0;
    t.active = Math.max(t.active, lastActive.get(p.id) || 0);
    for (const kind of ['forms', 'new_year']) if (got.has(`${p.id}|${kind}`)) t.kinds.add(kind);
    person.set(k, t);
  }
  const of = (p) => person.get(personKey(p));

  const d = new Date(now);
  const gradCutoff = d.getUTCFullYear() + (d.getUTCMonth() >= 6 ? 1 : 0);
  const wantsNotes = (p) => {
    if (p.email_reminders === false) return false;
    const gy = parseInt(p.grad_year, 10);
    return !(gy && gy < gradCutoff);
  };
  // Not right after another email, automatic or from her.
  const goodTime = (p) => {
    if (now - ms(p.created_at) < 3 * DAY) return false;
    if (p.challenge_started_at && p.email_challenge !== false && (p.challenge_day || 0) < 7) return false;
    if (SITE_EMAIL_FIELDS.some((f) => p[f] && now - ms(p[f]) < SITE_EMAIL_GAP_DAYS * DAY)) return false;
    return !(lastNote.get(p.id) && now - lastNote.get(p.id) < 7 * DAY);
  };
  // The account they used most recently.
  const onePerPerson = (list) => {
    const best = new Map();
    for (const p of list) {
      const prev = best.get(personKey(p));
      if (!prev || (lastActive.get(p.id) || 0) > (lastActive.get(prev.id) || 0)) best.set(personKey(p), p);
    }
    return list.filter((p) => best.get(personKey(p)) === p);
  };
  // A sent card stays on the page for the record.
  const withSent = (kind, list) => [...onePerPerson(list), ...family.filter((p) => got.has(`${p.id}|${kind}`))];

  const forms = withSent('forms', family.filter((p) =>
    !of(p).kinds.has('forms') && !of(p).kinds.has('new_year') &&
    (formCount.get(p.id) || 0) >= FORMS_MIN && !wrote.has(p.id) &&
    of(p).notes < MAX_NOTES && wantsNotes(p) && goodTime(p)));
  const inForms = new Set(forms.map(personKey));

  const hold = newYearHold(now);
  const newYear = withSent('new_year', family.filter((p) =>
    !of(p).kinds.has('new_year') && !inForms.has(personKey(p)) &&
    wantsNotes(p) && p.email_product_updates !== false &&
    newYearFits({ joinedAt: ms(p.created_at), lastActive: of(p).active, notes: of(p).notes, now }) &&
    // Before it opens, a recent email doesn't matter yet: list everyone it is for.
    (!!hold || goodTime(p))));

  // Published and never wrote to a coach (2026-12-19). On Dec 19 that was 49
  // of the 64 published profiles, nearly all published inside setup on day
  // one. Anyone who emails a coach drops off on their own. Anyone lined up
  // for a note above isn't listed here too.
  const lined = new Set([...inForms, ...newYear.map(personKey)]);
  const unsent = family.filter((p) => !wrote.has(p.id) &&
    (got.has(`${p.id}|unsent`) || (!lined.has(personKey(p)) && wantsNotes(p) && goodTime(p))));

  return { forms, newYear, unsent, formCount, hold };
}
