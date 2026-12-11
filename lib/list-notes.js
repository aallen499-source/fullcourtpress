// The morning list check (added 2026-12-08): finds athletes whose lists have
// stalled, checks each list (lib/list-check.js), has Claude draft a note for
// the few with the most worth saying (lib/list-note-writer.js) and saves the
// drafts in list_notes for Angela to read, edit and send from /outreach.
//
// Nothing is ever sent from here. Drafts wait for her.
//
// Runs from /api/cron/list-notes (started by the daily cron), from the
// "Draft notes now" button on /outreach and from scripts/list-notes.mjs on her
// Mac. All three hand in their own Supabase admin client.

import { checkList, stalledAccounts, byPriority, oneNotePerAthlete, WORTH_WRITING, nearbyStates } from './list-check.js';
import { writeListNote } from './list-note-writer.js';
import { schoolKey, sportOfText } from './list-matches.js';
import { QUESTIONNAIRES } from './questionnaires.js';
import { D1_SCHOOLS, D2_SCHOOLS, D3_JUCO_SCHOOLS } from './college-data.js';
import { SPORT_SCHOOLS } from './college-sports-data.js';

// A few a day. Each one is a personal note she reads before sending, so more
// than this is a chore, not help. "Draft notes now" can always add more.
export const DAILY_LIMIT = 3;

export async function all(build) {
  let out = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await build().range(from, from + 999);
    if (error) throw error;
    out = out.concat(data || []);
    if (!data || data.length < 1000) break;
  }
  return out;
}

let divisionMap = null;
/**
 * 'D1' | 'D2' | 'D3' for an NCAA school, from the College Finder's own lists,
 * or '' when unsure. A short name that two schools share gives '': "Washington
 * College" (D3) and the University of Washington (D1) both shorten to
 * "washington", and the first draft called UW a D3 school.
 */
export function divisionOf(school) {
  if (!divisionMap) {
    const seen = new Map();
    const put = (name, div) => {
      const k = schoolKey(name);
      if (!k || !['D1', 'D2', 'D3'].includes(div)) return;
      if (!seen.has(k)) seen.set(k, new Set());
      seen.get(k).add(div);
    };
    for (const [name, div] of SPORT_SCHOOLS) put(name, div);
    for (const [name] of D1_SCHOOLS) put(name, 'D1');
    for (const [name] of D2_SCHOOLS) put(name, 'D2');
    for (const [name, div] of D3_JUCO_SCHOOLS) put(name, div);
    divisionMap = new Map([...seen].filter(([, divs]) => divs.size === 1).map(([k, divs]) => [k, [...divs][0]]));
  }
  return divisionMap.get(schoolKey(school)) || '';
}

export const PROFILE_COLUMNS =
  'id, name, role, sport, position, grad_year, school_state, height, weight, gpa, intended_major, public_published, created_at, is_owner, email_reminders, login_email, parent_email, parent_confirmed_email, challenge_started_at, challenge_day, email_challenge, challenge_day_sent_at, setup_nudge1_at, setup_nudge2_at, first_email_nudge1_at, first_email_nudge2_at';
export const COACH_COLUMNS =
  'user_id, school, sport, level, email, status, tier, created_at, updated_at, status_changed_at, last_emailed_at, questionnaire_submitted_at';

/**
 * Everything checkList needs for a set of accounts, read once: their coaches'
 * staff titles, film, questionnaires, upcoming camps and (on demand) programs
 * near home. Shared by the list check, the gift notes and the reply helper.
 *
 * @param o.ids     Set of profile ids
 * @param o.coaches coaches rows (any superset of these accounts' rows)
 * @param o.today   'YYYY-MM-DD', for upcoming camps
 */
export async function loadAccountContext({ admin, ids, coaches, today }) {
  const roster = coaches.filter((c) => ids.has(c.user_id));
  const emails = [...new Set(roster.map((c) => String(c.email || '').trim().toLowerCase()).filter(Boolean))];

  const [contacts, films, approved, camps] = await Promise.all([
    (async () => {
      const out = [];
      for (let i = 0; i < emails.length; i += 100) {
        const { data, error } = await admin.from('coach_contacts').select('email, title, gender, sport').in('email', emails.slice(i, i + 100));
        if (error) throw error;
        out.push(...(data || []));
      }
      return out;
    })(),
    all(() => admin.from('film').select('user_id, created_at').in('user_id', [...ids])),
    admin.from('questionnaire_submissions').select('school, state, level, gender, sport, url').eq('status', 'approved')
      .then(({ data }) => data || [], () => []),
    all(() => admin.from('camps').select('*').gte('date', today)),
  ]);

  const contactByEmail = new Map();
  for (const c of contacts) {
    const k = String(c.email || '').trim().toLowerCase();
    if (!contactByEmail.has(k)) contactByEmail.set(k, []);
    contactByEmail.get(k).push(c);
  }
  const questionnaires = [
    ...approved.map((s) => [s.school || '', s.state || '', s.level || '', s.gender || '', s.sport || '', s.url]),
    ...QUESTIONNAIRES,
  ];

  const nearbyCache = new Map();
  function nearbyContactsFor(sport, state) {
    const states = nearbyStates(state);
    if (!sport || !states.length) return Promise.resolve([]);
    const key = `${sport}|${states[0]}`;
    if (!nearbyCache.has(key)) {
      nearbyCache.set(key, all(() => admin.from('coach_contacts').select('school, state, assoc, gender').eq('sport', sport).in('state', states)));
    }
    return nearbyCache.get(key);
  }

  const lastTouch = new Map();
  for (const c of roster) {
    const t = Math.max(...[c.created_at, c.updated_at, c.status_changed_at].map((d) => Date.parse(d || '') || 0));
    if (t > (lastTouch.get(c.user_id) || 0)) lastTouch.set(c.user_id, t);
  }

  return { roster, films, contactByEmail, questionnaires, camps, nearbyContactsFor, lastTouch };
}

/**
 * checkList for one account, fetching nearby programs only when the note
 * will use them. Null when the score is under minScore.
 */
export async function checkAccount(ctx, profile, { minScore = 0, withNearby = false } = {}) {
  const own = ctx.roster.filter((c) => c.user_id === profile.id);
  const input = {
    profile,
    coaches: own,
    contactByEmail: ctx.contactByEmail,
    questionnaires: ctx.questionnaires,
    camps: ctx.camps,
    divisionOf,
    hasFilm: ctx.films.some((f) => f.user_id === profile.id),
  };
  let r = checkList(input);
  if (r.score < minScore) return null;
  if (withNearby || r.findings.some((f) => f.id === 'all_d1' || f.id === 'short_list')) {
    const sport = sportOfText(profile.sport) || r.facts.athlete.sport;
    r = checkList({ ...input, withNearby, nearbyContacts: await ctx.nearbyContactsFor(sport, profile.school_state) });
  }
  return r;
}

/**
 * @param o.admin    Supabase service-role client
 * @param o.limit    most drafts to write
 * @param o.dryRun   check and rank, but don't call Claude or save anything
 * @param o.client   Anthropic client (default: one from ANTHROPIC_API_KEY)
 * @param o.timeoutMs per-note time limit for the Claude call
 * @param o.now      ms, for tests
 */
export async function draftListNotes({ admin, limit = DAILY_LIMIT, dryRun = false, client, timeoutMs = 45000, now = Date.now() }) {
  const today = new Date(now).toISOString().slice(0, 10);

  const [profiles, coaches, sends, notes] = await Promise.all([
    all(() => admin.from('profiles').select(PROFILE_COLUMNS)),
    all(() => admin.from('coaches').select(COACH_COLUMNS)),
    all(() => admin.from('outreach_sends').select('user_id, sent_at')),
    // Missing until supabase/78-list-notes.sql is run. A dry run can go on
    // without it; a real run says exactly what to do.
    all(() => admin.from('list_notes').select('user_id, created_at, status')).catch((e) => {
      if (dryRun) return [];
      throw new Error(`list_notes table missing (run supabase/78-list-notes.sql): ${e.message}`);
    }),
  ]);

  const latest = (rows, field) => {
    const m = new Map();
    for (const r of rows) if (!m.get(r.user_id) || r[field] > m.get(r.user_id)) m.set(r.user_id, r[field]);
    return m;
  };
  const candidates = stalledAccounts({
    profiles,
    coaches,
    lastSentAt: latest(sends, 'sent_at'),
    lastNoteAt: latest(notes, 'created_at'),
    forNote: true,
    sentNotes: notes.reduce((m, n) => (n.status === 'sent' ? m.set(n.user_id, (m.get(n.user_id) || 0) + 1) : m), new Map()),
    now,
  });
  if (!candidates.length) return { checked: 0, worth: 0, drafted: 0, notes: [] };

  const ids = new Set(candidates.map((p) => p.id));
  const ctx = await loadAccountContext({ admin, ids, coaches, today });

  const checked = [];
  for (const p of candidates) {
    const r = await checkAccount(ctx, p, { minScore: WORTH_WRITING });
    if (!r) continue;
    checked.push({ userId: p.id, fullName: p.name || '', lastTouch: ctx.lastTouch.get(p.id) || 0, ...r });
  }
  const ranked = oneNotePerAthlete(checked).sort(byPriority);
  const chosen = ranked.slice(0, Math.max(0, limit));

  if (dryRun) {
    return { checked: candidates.length, worth: ranked.length, drafted: 0, notes: chosen.map((c) => ({ userId: c.userId, score: c.score, facts: c.facts })) };
  }

  const results = await Promise.all(
    chosen.map(async (c) => {
      try {
        const note = await writeListNote(c.facts, { client, timeoutMs });
        const { error } = await admin.from('list_notes').insert({
          user_id: c.userId,
          subject: note.subject,
          body: note.body,
          facts: c.facts,
          warnings: note.warnings,
          model: note.model,
          input_tokens: note.usage.input,
          output_tokens: note.usage.output,
        });
        if (error) throw error;
        return { userId: c.userId, ok: true, warnings: note.warnings.length };
      } catch (e) {
        return { userId: c.userId, ok: false, error: String(e?.message || e).slice(0, 200) };
      }
    })
  );

  return {
    checked: candidates.length,
    worth: ranked.length,
    drafted: results.filter((r) => r.ok).length,
    failed: results.filter((r) => !r.ok).map((r) => ({ account: r.userId.slice(0, 6), error: r.error })),
    notes: results,
  };
}
