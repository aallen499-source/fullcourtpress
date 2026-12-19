// Personal check-ins before a two-week gift of the full plan ends (added
// 2026-12-08).
//
// The gift (lib/plan-access.js, scripts/grant-gift.mjs) is Angela's thank-you
// to the families using RecruitGrid the most. A week before it ends, the
// morning job drafts one note per family about what they did with the two
// weeks and the next step that would help most, and saves it in list_notes
// (facts.gift marks it) for her to read, edit and send from /outreach.
//
// The automatic gift-ending email (lib/emails/gift-ending.js) still goes out
// GIFT_REMINDER_DAYS before the end with the prices and the button. These
// notes never carry either: they arrive first, and point to that email.
//
// Nothing is ever sent from here.

import { isGiftPlan, hasPaidAccess, GIFT_DAYS, GIFT_REMINDER_DAYS } from './plan-access.js';
import { GRANDFATHER_BEFORE } from './coach-finder.js';
import { FREE_COACH_LIMIT } from './outreach.js';
import { schoolKey } from './list-matches.js';
import { writeGiftNote } from './list-note-writer.js';
import { all, loadAccountContext, checkAccount, PROFILE_COLUMNS, COACH_COLUMNS } from './list-notes.js';

const DAY = 24 * 60 * 60 * 1000;

// Drafts start this many days before the end, GIFT_DAILY_LIMIT a morning: a
// new API account allows only so many tokens a minute, and each note carries
// up to 80 nearby programs. For the 13 Dec 2026 gifts ending Monday Dec 21,
// that is Sunday Dec 13 to Wednesday Dec 16, all ready to send a few days
// before the automatic email on Saturday Dec 19.
export const GIFT_NOTE_DAYS = 9;
export const GIFT_DAILY_LIMIT = 4;

// The daily cron runs at 14:00 UTC (vercel.json), which is when the
// subscription reminders, and so the gift-ending email, go out.
export const CRON_HOUR_UTC = 14;

/** The first morning run (14:00 UTC) at or after `ms`. */
export function firstRunAt(ms) {
  const d = new Date(ms);
  let run = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), CRON_HOUR_UTC);
  if (run < ms) run += DAY;
  return run;
}

const pt = (ms) =>
  new Date(ms).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'America/Los_Angeles' });

/**
 * When the automatic gift-ending email goes: the first daily run at least
 * GIFT_REMINDER_DAYS before the end. Null once it has gone or is due today.
 */
export function reminderAt(endMs, now, sentAt = null) {
  if (sentAt) return null;
  const due = endMs - GIFT_REMINDER_DAYS * DAY;
  const d = new Date(due);
  let run = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), CRON_HOUR_UTC);
  if (run < due) run += DAY;
  return run > now ? run : null;
}

/**
 * Why a gift check-in should wait, or '' when it's fine to send (added
 * 2026-12-19). The personal note never goes within a day of the automatic
 * gift-ending email, or after it: two emails about the same gift in a row
 * read as a sales push, and a parent wrote back "I don't want to pay for a
 * plan" the day both landed.
 */
export function giftCheckInHold(subs, now = Date.now()) {
  const sub = (subs || []).find((s) => isGiftPlan(s.plan));
  if (!sub) return '';
  const end = Date.parse(sub.current_period_end || '');
  if (!end) return '';
  const auto = sub.reminder_sent_at ? Date.parse(sub.reminder_sent_at) : reminderAt(end, 0);
  if (!auto || now < auto - DAY) return '';
  const day = new Date(auto).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'America/Los_Angeles' });
  return now < auto
    ? `Held: the automatic gift email goes out ${day}, and two emails so close together read as a sales push. Skip this one; the list check can pick them up later.`
    : `Held: the automatic gift email already went out ${day}. Skip this one; the list check can pick them up later.`;
}

/** Gift subscriptions whose check-in should be drafted now. */
export function giftsDue(subs, { now = Date.now(), noteAt = new Map() } = {}) {
  return (subs || []).filter((s) => {
    if (!isGiftPlan(s.plan) || !hasPaidAccess(s, now)) return false;
    const end = Date.parse(s.current_period_end || '');
    if (!end || end - now > GIFT_NOTE_DAYS * DAY) return false;
    // One check-in per gift: any gift note since this gift started counts.
    const last = noteAt.get(s.user_id);
    return !(last && Date.parse(last) >= end - GIFT_DAYS * DAY);
  });
}

/**
 * The gift part of the facts: what they did since it started and what the
 * end means for this account. Pure, so it can be tested.
 */
export function giftFacts({ sub, profile, coaches = [], films = [], camps = [], now = Date.now() }) {
  const end = Date.parse(sub.current_period_end);
  const start = end - GIFT_DAYS * DAY;
  const since = (d) => (Date.parse(d || '') || 0) >= start;

  const newSchools = new Map();
  for (const c of coaches) {
    if (!since(c.created_at)) continue;
    const key = schoolKey(c.school) || String(c.school || '').trim().toLowerCase();
    if (key && !newSchools.has(key)) newSchools.set(key, String(c.school).trim());
  }
  const emailed = coaches.filter(
    (c) => since(c.last_emailed_at) || (c.status && c.status !== 'not_contacted' && since(c.status_changed_at))
  );
  const reminder = reminderAt(end, now, sub.reminder_sent_at);

  return {
    endsOn: pt(end),
    reminderOn: reminder ? pt(reminder) : '',
    during: {
      schoolsAdded: newSchools.size,
      newSchools: [...newSchools.values()].slice(0, 6),
      coachesEmailed: emailed.length,
      questionnairesDone: coaches.filter((c) => since(c.questionnaire_submitted_at)).length,
      campsSaved: camps.filter((c) => since(c.created_at)).length,
      filmAdded: films.some((f) => since(f.created_at)),
    },
    coachesNow: coaches.length,
    freeLimit: FREE_COACH_LIMIT,
    keepsCoachFinder: Date.parse(profile?.created_at || '') < Date.parse(GRANDFATHER_BEFORE),
  };
}

/** The box on the /outreach card: what the note is based on. */
export function describeGiftFacts(gift) {
  if (!gift) return [];
  const d = gift.during || {};
  const did = [];
  if (d.schoolsAdded) did.push(`added ${d.schoolsAdded} ${d.schoolsAdded === 1 ? 'school' : 'schools'}${d.newSchools?.length ? ` (${d.newSchools.join(', ')})` : ''}`);
  if (d.coachesEmailed) did.push(`emailed ${d.coachesEmailed} ${d.coachesEmailed === 1 ? 'coach' : 'coaches'}`);
  if (d.questionnairesDone) did.push(`${d.questionnairesDone} ${d.questionnairesDone === 1 ? 'questionnaire' : 'questionnaires'}`);
  if (d.campsSaved) did.push(`saved ${d.campsSaved} ${d.campsSaved === 1 ? 'camp' : 'camps'}`);
  if (d.filmAdded) did.push('added film');
  const join = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
  return [
    did.length ? `During the gift: ${join(did)}` : 'During the gift: nothing new yet',
    `${gift.coachesNow} ${gift.coachesNow === 1 ? 'coach' : 'coaches'} now${gift.coachesNow > gift.freeLimit ? `, over the free ${gift.freeLimit}` : ''}`,
    `Ends ${gift.endsOn}${gift.reminderOn ? `. Automatic email ${gift.reminderOn}` : ''}`,
  ];
}

/**
 * @param o.admin   Supabase service-role client
 * @param o.dryRun  build the facts, but don't call Claude or save anything
 * @param o.client  Anthropic client (default: one from ANTHROPIC_API_KEY)
 * @param o.now     ms, for tests
 * @param o.limit   most notes to write this run (the rest come the next morning,
 *                  or with "Draft notes now")
 */
export async function draftGiftNotes({ admin, dryRun = false, client, timeoutMs = 40000, now = Date.now(), limit = GIFT_DAILY_LIMIT }) {
  const today = new Date(now).toISOString().slice(0, 10);
  const [subs, notes] = await Promise.all([
    all(() => admin.from('subscriptions').select('user_id, plan, status, current_period_end, reminder_sent_at')),
    all(() => admin.from('list_notes').select('user_id, created_at, facts->gift')).catch((e) => {
      if (dryRun) return [];
      throw new Error(`list_notes table missing (run supabase/78-list-notes.sql): ${e.message}`);
    }),
  ]);

  const noteAt = new Map();
  for (const n of notes) {
    if (!n.gift) continue;
    if (!noteAt.get(n.user_id) || n.created_at > noteAt.get(n.user_id)) noteAt.set(n.user_id, n.created_at);
  }
  const due = giftsDue(subs, { now, noteAt });
  if (!due.length) return { due: 0, drafted: 0, notes: [] };

  const ids = new Set(due.map((s) => s.user_id));
  const [profiles, coaches, saved] = await Promise.all([
    all(() => admin.from('profiles').select(PROFILE_COLUMNS).in('id', [...ids])),
    all(() => admin.from('coaches').select(COACH_COLUMNS).in('user_id', [...ids])),
    all(() => admin.from('user_camps').select('user_id, created_at').in('user_id', [...ids])),
  ]);
  const ctx = await loadAccountContext({ admin, ids, coaches, today });
  const byId = new Map(profiles.map((p) => [p.id, p]));

  const ready = [];
  for (const sub of due) {
    const profile = byId.get(sub.user_id);
    if (!profile) continue;
    const r = await checkAccount(ctx, profile);
    const gift = giftFacts({
      sub,
      profile,
      coaches: coaches.filter((c) => c.user_id === sub.user_id),
      films: ctx.films.filter((f) => f.user_id === sub.user_id),
      camps: saved.filter((c) => c.user_id === sub.user_id),
      now,
    });
    ready.push({ userId: sub.user_id, facts: { ...r.facts, gift } });
  }

  // The families with the most on their lists first.
  ready.sort((a, b) => b.facts.gift.coachesNow - a.facts.gift.coachesNow);
  if (dryRun) return { due: ready.length, drafted: 0, notes: ready };

  const results = await Promise.all(
    ready.slice(0, limit).map(async (c) => {
      try {
        const note = await writeGiftNote(c.facts, { client, timeoutMs });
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
        return { userId: c.userId, ok: true };
      } catch (e) {
        return { userId: c.userId, ok: false, error: String(e?.message || e).slice(0, 200) };
      }
    })
  );

  return {
    due: ready.length,
    waiting: ready.length - results.length,
    drafted: results.filter((r) => r.ok).length,
    failed: results.filter((r) => !r.ok).map((r) => ({ account: r.userId.slice(0, 6), error: r.error })),
  };
}
