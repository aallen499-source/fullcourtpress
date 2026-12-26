// The Monday business read (added 2026-12-08): last week's numbers, gathered
// here in plain code, written up by Claude as a short read with two or three
// moves for the week, saved in weekly_reads and shown on /outreach. The
// Monday run also emails it to Angela.
//
// Claude gets numbers only: no names, no emails and nothing about any one
// family. The names of new payers and cancellations are added to the page and
// the email here, after the call, from the database.
//
// The week is Monday to Sunday, Pacific time: the last full week before the
// moment it runs. Started each Monday by the noon health cron
// (/api/cron/weekly-read), away from the morning drafts, and by "Write it now"
// on /outreach.

import { tallySources } from './first-touch.js';
import { sportOfText } from './list-matches.js';
import { familyCheck, stalledAccounts } from './list-check.js';
import { hasPaidPlan, hasPaidAccess, isGiftPlan } from './plan-access.js';
import { PLANS } from './plans.js';
import { FREE_COACH_LIMIT } from './outreach.js';
import { callClaude, hasSerialComma } from './list-note-writer.js';
import { GIFT_NOTE_DAYS, GIFT_DAILY_LIMIT, firstRunAt, reminderAt } from './gift-notes.js';
import { all, PROFILE_COLUMNS } from './list-notes.js';

const PT = 'America/Los_Angeles';
const DAY = 24 * 60 * 60 * 1000;

// ---------------------------------------------------------------------------
// The week
// ---------------------------------------------------------------------------

function ptParts(ms) {
  const f = new Intl.DateTimeFormat('en-US', {
    timeZone: PT, year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short', hour: 'numeric', hourCycle: 'h23',
  });
  const o = Object.fromEntries(f.formatToParts(new Date(ms)).map((p) => [p.type, p.value]));
  return { y: +o.year, m: +o.month, d: +o.day, wd: o.weekday, h: +o.hour };
}

/** UTC ms of midnight Pacific on a calendar day (day may overflow, like Date.UTC). */
function ptMidnight(y, m, d) {
  const day = new Date(Date.UTC(y, m - 1, d));
  for (const off of [8, 7]) {
    const t = Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), off);
    if (ptParts(t).h === 0) return t;
  }
  return Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), 8);
}

const short = (ms) => new Date(ms).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: PT });

/** Monday in Pacific time, for the noon cron. */
export function isMondayPT(now = Date.now()) {
  return ptParts(now).wd === 'Mon';
}

/** The last full Monday to Sunday week before `now`, and the week before it. */
export function weekBounds(now = Date.now()) {
  const p = ptParts(now);
  const dow = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(p.wd);
  const end = ptMidnight(p.y, p.m, p.d - dow);
  const start = ptMidnight(p.y, p.m, p.d - dow - 7);
  const prevStart = ptMidnight(p.y, p.m, p.d - dow - 14);
  const s = ptParts(start);
  return {
    start,
    end,
    prevStart,
    label: `${short(start)} to ${short(end - 1)}`,
    weekStart: `${s.y}-${String(s.m).padStart(2, '0')}-${String(s.d).padStart(2, '0')}`,
  };
}

// ---------------------------------------------------------------------------
// The numbers (pure, so it can be tested)
// ---------------------------------------------------------------------------

const tally = (values) => {
  const m = new Map();
  for (const v of values) m.set(v, (m.get(v) || 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])));
};
const firstName = (name) => String(name || '').trim().split(/\s+/)[0] || 'Someone';

/**
 * @param o.profiles  profiles rows (PROFILE_COLUMNS)
 * @param o.touchById Map profile id -> auth user_metadata.rg_touch
 * @param o.coaches   coaches rows: user_id, created_at, last_emailed_at,
 *                    link_first_opened_at, questionnaire_submitted_at
 * @param o.subs      subscriptions rows
 * @param o.sends     outreach_sends rows: user_id, kind, sent_at
 * @param o.notes     list_notes rows: created_at, status, decided_at,
 *                    input_tokens, output_tokens, gift
 * @param o.camps     camps rows: created_at, date
 * @param o.stripe    { checkouts, moneyIn, refunds, cancels } or { error }
 * @param o.bounds    weekBounds(...)
 * @returns { facts, details }: facts go to Claude (numbers only), details
 *          (names) only to the page and the email
 */
export function summarizeWeek({ profiles = [], touchById = new Map(), coaches = [], subs = [], sends = [], notes = [], camps = [], lineUses = [], siteSends = [], campAlerts = [], stripe = null, bounds, now = Date.now() }) {
  const { start, end, prevStart } = bounds;
  const isFamily = familyCheck(profiles);
  const real = profiles.filter((p) => !p.is_owner && !isFamily(p));
  const realIds = new Set(real.map((p) => p.id));
  const inWeek = (d, a = start, b = end) => {
    const t = Date.parse(d || '');
    return t >= a && t < b;
  };
  const lastWk = (d) => inWeek(d, prevStart, start);

  // Signups
  const newOnes = real.filter((p) => inWeek(p.created_at));
  const newIds = new Set(newOnes.map((p) => p.id));
  const mine = coaches.filter((c) => realIds.has(c.user_id));
  const people = (rows) => new Set(rows.map((c) => c.user_id)).size;
  const newWith = (test) => people(mine.filter((c) => newIds.has(c.user_id) && test(c)));

  const activity = (within) => {
    const added = mine.filter((c) => within(c.created_at));
    const emailed = mine.filter((c) => within(c.last_emailed_at));
    const opened = mine.filter((c) => within(c.link_first_opened_at));
    return {
      schoolsAdded: added.length,
      athletesAddingSchools: people(added),
      coachEmailsLogged: emailed.length,
      athletesEmailing: people(emailed),
      coachesOpenedAProfile: opened.length,
      athletesWhoseProfileWasOpened: people(opened),
      questionnairesDone: mine.filter((c) => within(c.questionnaire_submitted_at)).length,
    };
  };

  // Money
  const subById = new Map(subs.map((s) => [s.user_id, s]));
  const byCustomer = new Map(subs.filter((s) => s.stripe_customer_id).map((s) => [s.stripe_customer_id, s.user_id]));
  const nameOf = new Map(profiles.map((p) => [p.id, p.name]));
  const gifts = subs.filter((s) => isGiftPlan(s.plan) && hasPaidAccess(s, now));
  const longDate = (ms) => new Date(ms).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: PT });
  const giftEnds = [...new Set(gifts.map((s) => longDate(s.current_period_end)))];

  let money;
  const details = { payers: [], cancels: [], stripe: 'ok' };
  if (!stripe || stripe.error) {
    money = { stripe: 'not available this time' };
    details.stripe = stripe?.error || 'not checked';
  } else {
    const plans = stripe.checkouts.filter((c) => !c.playbook);
    money = {
      newPurchases: plans.length,
      plansBought: tally(plans.map((c) => c.plan || 'unknown')),
      playbookSales: stripe.checkouts.length - plans.length,
      moneyInDollars: Math.round(stripe.moneyIn * 100) / 100,
      refundedDollars: Math.round(stripe.refunds * 100) / 100,
      cancellations: stripe.cancels.length,
    };
    details.payers = plans.map((c) => ({ name: firstName(nameOf.get(c.userId)), plan: c.plan || 'unknown', amount: c.amount }));
    details.cancels = stripe.cancels.map((c) => {
      const id = byCustomer.get(c.customer);
      return { name: firstName(nameOf.get(id)), plan: subById.get(id)?.plan || 'unknown', atPeriodEnd: !!c.atPeriodEnd };
    });
  }
  money.payingNow = subs.filter((s) => realIds.has(s.user_id) && hasPaidPlan(s, now)).length;
  money.giftsActive = gifts.length;
  if (giftEnds.length) {
    money.giftsEnd = giftEnds.join('; ');
    // The real dates from the gift jobs, so the read never works them out
    // (the first read said check-ins start Saturday; they start Sunday).
    const firstEnd = Math.min(...gifts.map((s) => Date.parse(s.current_period_end)));
    const checkIns = firstRunAt(firstEnd - GIFT_NOTE_DAYS * DAY);
    money.giftCheckInDrafts = `${checkIns < now ? 'began' : 'begin'} ${longDate(checkIns)}, ${GIFT_DAILY_LIMIT} a morning`;
    const email = reminderAt(firstEnd, 0);
    if (email) money.giftEndingEmail = `${email < now ? 'went out' : 'goes out on its own'} ${longDate(email)}`;
  }

  // Outreach
  const sentThisWeek = sends.filter((s) => inWeek(s.sent_at));
  const drafted = notes.filter((n) => inWeek(n.created_at));
  const firstDraft = notes.reduce((min, n) => Math.min(min, Date.parse(n.created_at || '') || Infinity), Infinity);
  const firstDraftMs = Number.isFinite(firstDraft) ? firstDraft : null;
  const cost = drafted.reduce((sum, n) => sum + ((n.input_tokens || 0) * 4 + (n.output_tokens || 0) * 20) / 1e6, 0);

  const facts = {
    week: bounds.label,
    signups: {
      thisWeek: newOnes.length,
      weekBefore: real.filter((p) => lastWk(p.created_at)).length,
      byRole: Object.fromEntries(tally(newOnes.map((p) => p.role || 'athlete'))),
      bySource: tallySources(newOnes.map((p) => touchById.get(p.id))),
      bySport: tally(newOnes.filter((p) => p.role !== 'coach').map((p) => sportOfText(p.sport) || String(p.sport || '').trim().toLowerCase() || 'not set')),
      byClassYear: tally(newOnes.filter((p) => p.grad_year).map((p) => String(p.grad_year))),
    },
    thisWeeksSignupsSoFar: {
      addedASchool: newWith(() => true),
      emailedACoach: newWith((c) => !!c.last_emailed_at),
      publishedProfile: newOnes.filter((p) => p.public_published).length,
    },
    athleteActivity: { lastWeek: activity((d) => inWeek(d)), weekBefore: activity(lastWk) },
    accountsNow: {
      total: real.length,
      withASchool: people(mine),
      everEmailedACoach: people(mine.filter((c) => c.last_emailed_at)),
      publishedProfile: real.filter((p) => p.public_published).length,
      freeCoachLimit: FREE_COACH_LIMIT,
      atOrOverFreeLimit: [...tally(mine.map((c) => c.user_id))].filter(([id, n]) => n >= FREE_COACH_LIMIT && !hasPaidAccess(subById.get(id), now)).length,
    },
    money,
    outreach: {
      notesSentByKind: Object.fromEntries(tally(sentThisWeek.map((s) => s.kind || 'note'))),
      draftsWritten: drafted.length,
      draftsSent: notes.filter((n) => n.status === 'sent' && inWeek(n.decided_at)).length,
      draftsSkipped: notes.filter((n) => n.status === 'skipped' && inWeek(n.decided_at)).length,
      claudeCostDollars: Math.round(cost * 100) / 100,
      // Zero drafts in a week before the morning drafts existed is expected.
      morningDraftsBegan: firstDraftMs ? `${longDate(firstDraftMs)}${firstDraftMs >= end ? ', after this week' : ''}` : 'not yet',
    },
    // Coach emails sent with the Send button (lib/coach-send.js), against
    // all coach emails logged, which also counts Gmail and Mail app.
    sendFromSite: (() => {
      const week = siteSends.filter((x) => realIds.has(x.user_id) && inWeek(x.sent_at));
      return { sends: week.length, athletes: people(week) };
    })(),
    // The coach-email helper ("Help me write it", lib/coach-line.js).
    coachEmailHelper: (() => {
      const mineUses = lineUses.filter((u) => realIds.has(u.user_id));
      const week = mineUses.filter((u) => inWeek(u.created_at));
      const first = mineUses.reduce((min, u) => Math.min(min, Date.parse(u.created_at || '') || Infinity), Infinity);
      return {
        began: Number.isFinite(first) ? `${longDate(first)}${first >= end ? ', after this week' : ''}` : 'not used yet',
        presses: week.length,
        athletes: people(week),
        costDollars: Math.round(week.reduce((n, u) => n + ((u.input_tokens || 0) * 4 + (u.output_tokens || 0) * 20) / 1e6, 0) * 100) / 100,
      };
    })(),
    camps: {
      addedLastWeek: camps.filter((c) => inWeek(c.created_at)).length,
      upcoming: camps.filter((c) => c.date && Date.parse(c.date) >= end).length,
    },
    // "Email me when new camps are posted" on camp pages (lib/camp-alerts.js,
    // live Dec 10 2026), for visitors without an account. Angela's own
    // addresses are left out: she tested it with hers.
    campAlerts: (() => {
      const own = new Set(profiles.filter((p) => p.is_owner).map((p) => String(p.login_email || '').toLowerCase()).filter(Boolean));
      const rows = campAlerts.filter((r) => !own.has(String(r.email || '').toLowerCase()));
      return {
        began: 'December 10, 2026',
        newThisWeek: rows.filter((r) => inWeek(r.created_at)).length,
        confirmedThisWeek: rows.filter((r) => inWeek(r.confirmed_at)).length,
        unsubscribedThisWeek: rows.filter((r) => inWeek(r.unsubscribed_at)).length,
        alertEmailsSentThisWeek: rows.filter((r) => inWeek(r.last_sent_at)).length,
        activeNow: rows.filter((r) => r.confirmed_at && !r.unsubscribed_at).length,
        waitingToConfirm: rows.filter((r) => !r.confirmed_at && !r.unsubscribed_at).length,
        topPages: tally(rows.filter((r) => r.confirmed_at && !r.unsubscribed_at).map((r) => `${r.state} ${r.sport}`)).slice(0, 5),
      };
    })(),
  };
  return { facts, details };
}

// ---------------------------------------------------------------------------
// Gathering (database and Stripe)
// ---------------------------------------------------------------------------

async function stripeWeek(stripe, { start, end }) {
  const created = { gte: Math.floor(start / 1000), lt: Math.floor(end / 1000) };
  const [sessions, charges, subscriptions] = await Promise.all([
    stripe.checkout.sessions.list({ created, limit: 100, expand: ['data.line_items'] }),
    stripe.charges.list({ created, limit: 100 }),
    stripe.subscriptions.list({ status: 'all', limit: 100 }),
  ]);
  // The playbook is a one-off book sale, matched the way the webhook and the
  // daily digest match it.
  const isPlaybook = (x) => (x.line_items?.data || []).some((li) => /playbook/i.test(li.price?.product?.name || li.description || ''));
  const ok = charges.data.filter((c) => c.status === 'succeeded');
  return {
    checkouts: sessions.data
      .filter((x) => x.status === 'complete')
      .map((x) => ({
        userId: x.client_reference_id || null,
        plan: x.line_items?.data?.[0]?.description || '',
        amount: (x.amount_total || 0) / 100,
        playbook: isPlaybook(x),
      })),
    moneyIn: ok.reduce((n, c) => n + (c.amount || 0), 0) / 100,
    refunds: ok.reduce((n, c) => n + (c.amount_refunded || 0), 0) / 100,
    // canceled_at is set when the cancellation is asked for, including
    // "cancel at the end of the period".
    cancels: subscriptions.data
      .filter((s) => s.canceled_at && s.canceled_at * 1000 >= start && s.canceled_at * 1000 < end)
      .map((s) => ({ customer: s.customer, atPeriodEnd: !!s.cancel_at_period_end })),
  };
}

/**
 * Everything summarizeWeek needs, read from the database and Stripe.
 * @param o.stripe a Stripe client, or null (money is then marked unavailable)
 */
export async function gatherWeek({ admin, stripe = null, now = Date.now() }) {
  const bounds = weekBounds(now);
  const [profiles, coaches, subs, sends, notes, camps, allSends, users, stripeData, lineUses, siteSends, campAlerts] = await Promise.all([
    all(() => admin.from('profiles').select(PROFILE_COLUMNS)),
    all(() => admin.from('coaches').select('user_id, created_at, updated_at, status_changed_at, last_emailed_at, link_first_opened_at, questionnaire_submitted_at')),
    all(() => admin.from('subscriptions').select('user_id, plan, status, current_period_end, stripe_customer_id')),
    all(() => admin.from('outreach_sends').select('user_id, kind, sent_at').gte('sent_at', new Date(bounds.prevStart).toISOString())),
    all(() => admin.from('list_notes').select('user_id, created_at, status, decided_at, input_tokens, output_tokens')).catch(() => []),
    all(() => admin.from('camps').select('created_at, date')),
    all(() => admin.from('outreach_sends').select('user_id, sent_at')),
    (async () => {
      const out = [];
      for (let page = 1; page < 50; page++) {
        const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
        if (error) throw error;
        out.push(...(data?.users || []));
        if (!data?.users?.length || data.users.length < 1000) break;
      }
      return out;
    })(),
    stripe ? stripeWeek(stripe, bounds).catch((e) => ({ error: String(e?.message || e).slice(0, 200) })) : Promise.resolve(null),
    // Empty until supabase/80-coach-line-uses.sql has been run.
    all(() => admin.from('coach_line_uses').select('user_id, created_at, input_tokens, output_tokens')).catch(() => []),
    // Empty until supabase/81-coach-sends.sql has been run.
    all(() => admin.from('coach_sends').select('user_id, sent_at').gte('sent_at', new Date(bounds.prevStart).toISOString())).catch(() => []),
    // Empty until supabase/84-camp-alerts.sql has been run.
    all(() => admin.from('camp_alerts').select('email, sport, state, created_at, confirmed_at, last_sent_at, unsubscribed_at')).catch(() => []),
  ]);

  const latest = (rows, field) => {
    const m = new Map();
    for (const r of rows) if (!m.get(r.user_id) || r[field] > m.get(r.user_id)) m.set(r.user_id, r[field]);
    return m;
  };
  const stalled = stalledAccounts({ profiles, coaches, lastSentAt: latest(allSends, 'sent_at'), lastNoteAt: latest(notes, 'created_at'), now });

  const { facts, details } = summarizeWeek({
    profiles,
    touchById: new Map(users.map((u) => [u.id, u.user_metadata?.rg_touch])),
    coaches,
    subs,
    sends,
    notes,
    camps,
    lineUses,
    siteSends,
    campAlerts,
    stripe: stripeData,
    bounds,
    now,
  });
  facts.stalledListsNow = stalled.length;
  return { bounds, facts, details };
}

// ---------------------------------------------------------------------------
// The write-up
// ---------------------------------------------------------------------------

const price = (id) => PLANS.find((p) => p.id === id);

export const READ_SYSTEM_PROMPT = `You write Angela's Monday business read for RecruitGrid. RecruitGrid is a website where high school athletes build a list of college programs, email the coaches and fill out recruiting questionnaires. Angela runs it on her own. There is a Free plan (up to ${FREE_COACH_LIMIT} coaches) and paid plans: Athlete (${price('annual').price} a year or ${price('monthly').price} a month) and a Season Pass (${price('season').price} for 4 months). What matters most right now is activation, because many athletes sign up, add 3 or 4 schools and never email a coach, and turning active families into payers.

You get last week's numbers (Monday to Sunday, Pacific time) as JSON, with the week before where there is one. "athleteActivity" counts what athletes did on the site: schools added, coach emails they logged, coaches who opened their profile and questionnaires. "outreach" is Angela's own notes to families and the drafts the site writes for her. "stalledListsNow" is how many athletes' lists have stopped moving. "coachEmailHelper" counts presses of "Help me write it", which suggests the one personal line in an athlete's email to a coach. "campAlerts" counts the "Email me when new camps are posted" box on camp pages, for visitors without an account (live since December 10, 2026): new sign-ups, how many confirmed by email, how many are active now and how many alert emails went out; an alert only goes out when a new camp is added for that sport and state. "sendFromSite" counts coach emails sent with the site's Send button; they are also inside coachEmailsLogged. Since December 26, 2026 the main button opens the email in the athlete's own Gmail and Send is the second choice, so fewer in sendFromSite is expected; judge coach emailing by coachEmailsLogged. Both opened to every account on December 8, 2026; before that only Angela's own accounts had them, so earlier weeks are her own testing. Write a read she can take in in two minutes:
- headline: one sentence, the single most important thing about the week.
- happened: 3 to 5 short lines, each one fact with its number, compared with the week before when that helps.
- means: 2 or 3 sentences on what the numbers say together. Honest and plain. Small numbers are small: when a count is under 10, one person is a big swing, so don't read a trend into it.
- moves: 2 or 3 things to do this week, most useful first. Each one concrete, doable in an hour or two with what she already has, and tied to a number above. "why" names the number the move answers.

What she has, so moves fit how it really works:
- /outreach, where the site drafts personal notes each morning for her to read and send: up to 3 list check notes a day for athletes whose lists have stalled, and gift check-ins, each already written from that family's own activity during the gift. Her personal notes never carry prices or links, on purpose: an automatic email with the prices and a button goes out before a gift ends. Never suggest adding prices, links or plan pitches to her notes. Use the dates given in the numbers (giftCheckInDrafts, giftEndingEmail, morningDraftsBegan) exactly, and never work out a date yourself. A count of zero for something that began after the week ended is expected, not a problem.
- The reply helper on /outreach, for answering families who write back, and notes to families at the Free plan limit.
- The Marketing Hub with Instagram and Skool posts, the camp directory, the questionnaire pages and the Sunday data check that adds camps.
- Automatic emails already go out on their own (setup nudges, first-email nudges, a 7-day challenge and a Sunday parent update), so don't suggest building those.

Rules:
- Use only the numbers given. Don't invent numbers, causes, people or events, and don't guess at anything the data doesn't cover, like site traffic.
- Give a percentage only when the base is 10 or more.
- Keep every line under 30 words.
- Plain text. Never use an em dash or an en dash. No serial comma: write "A, B and C". No exclamation marks.
- Say "the Free plan" for the plan. Never call anything that costs money free.
- Write to her as "you".`;

export const READ_SCHEMA = {
  type: 'object',
  properties: {
    headline: { type: 'string' },
    happened: { type: 'array', items: { type: 'string' } },
    means: { type: 'string' },
    moves: {
      type: 'array',
      items: {
        type: 'object',
        properties: { move: { type: 'string' }, why: { type: 'string' } },
        required: ['move', 'why'],
        additionalProperties: false,
      },
    },
  },
  required: ['headline', 'happened', 'means', 'moves'],
  additionalProperties: false,
};

/** Her rules applied to every line. Dashes are fixed; the rest is flagged. */
// "A, B, and C" with short items. A comma before "and" that joins two
// sentences ("post a tip on Instagram, and link a camp") is not one.
export function cleanRead(raw) {
  const warnings = [];
  let dashed = false;
  const fix = (t) => {
    let s = String(t || '').trim();
    if (/[–—]/.test(s)) {
      dashed = true;
      s = s.replace(/\s*[–—]\s*/g, ', ');
    }
    return s.replace(/\*\*/g, '');
  };
  const read = {
    headline: fix(raw?.headline),
    happened: (raw?.happened || []).map(fix).filter(Boolean).slice(0, 6),
    means: fix(raw?.means),
    moves: (raw?.moves || []).map((m) => ({ move: fix(m?.move), why: fix(m?.why) })).filter((m) => m.move).slice(0, 3),
  };
  if (!read.headline || !read.happened.length || !read.moves.length) throw new Error('the read came back incomplete');
  const text = [read.headline, ...read.happened, read.means, ...read.moves.flatMap((m) => [m.move, m.why])].join('\n');
  if (dashed) warnings.push('Dashes were replaced with commas.');
  if (hasSerialComma(text)) warnings.push('Possible serial comma.');
  return { read, warnings };
}

export async function writeWeeklyRead(facts, { client, timeoutMs = 45000 } = {}) {
  const call = await callClaude({
    system: READ_SYSTEM_PROMPT,
    schema: READ_SCHEMA,
    content: `Last week's numbers.\n\n${JSON.stringify(facts, null, 2)}`,
    client,
    timeoutMs,
  });
  return { ...cleanRead(call.raw), model: call.model, usage: call.usage };
}

// ---------------------------------------------------------------------------
// The email (Monday run only)
// ---------------------------------------------------------------------------

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);

/** Names of new payers and cancellations, for the page and the email. */
export function describeDetails(details) {
  const lines = [];
  if (details?.payers?.length) lines.push(`New payers: ${details.payers.map((p) => `${p.name} (${p.plan}${p.amount ? `, $${p.amount}` : ''})`).join('; ')}`);
  if (details?.cancels?.length) lines.push(`Canceled: ${details.cancels.map((c) => `${c.name} (${c.plan}${c.atPeriodEnd ? ', at the end of the period' : ''})`).join('; ')}`);
  if (details?.stripe && details.stripe !== 'ok') lines.push(`Stripe numbers missing: ${details.stripe}`);
  return lines;
}

export function readEmail({ read, details, label }) {
  const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif";
  const p = (html, extra = '') => `<p style="margin:0 0 12px;font:400 15px/1.6 ${FONT};color:#2A2C30;${extra}">${html}</p>`;
  const h = (t) => `<p style="margin:18px 0 6px;font:600 13px/1.4 ${FONT};color:#6B6E75;text-transform:uppercase;letter-spacing:.04em;">${esc(t)}</p>`;
  const li = (t) => `<li style="margin:0 0 6px;font:400 15px/1.55 ${FONT};color:#2A2C30;">${t}</li>`;
  const html = [
    `<div style="max-width:600px;margin:0 auto;padding:24px;">`,
    p(`<b style="font-size:17px;color:#17181A;">${esc(read.headline)}</b>`),
    p(esc(label), 'color:#6B6E75;font-size:13px;'),
    h('What happened'),
    `<ul style="margin:0 0 6px;padding-left:20px;">${read.happened.map((t) => li(esc(t))).join('')}</ul>`,
    h('What it means'),
    p(esc(read.means)),
    h('This week'),
    `<ol style="margin:0 0 6px;padding-left:20px;">${read.moves.map((m) => li(`${esc(m.move)}<br><span style="color:#6B6E75;font-size:13px;">${esc(m.why)}</span>`)).join('')}</ol>`,
    ...describeDetails(details).map((t) => p(esc(t), 'color:#6B6E75;font-size:13px;')),
    p(`The numbers behind it are on <a href="https://recruitgrid.app/outreach" style="color:#9A7B1C;">/outreach</a>.`, 'color:#6B6E75;font-size:13px;'),
    `</div>`,
  ].join('');
  return { subject: `Your week at RecruitGrid, ${label}`, html };
}

// ---------------------------------------------------------------------------
// One run: gather, write, save and (Monday) email
// ---------------------------------------------------------------------------

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'info@recruitgrid.app';

/**
 * @param o.admin  Supabase service-role client
 * @param o.email  send it to Angela too (the Monday run)
 * @returns { saved, emailed, label, headline, warnings } or throws
 */
export async function makeWeeklyRead({ admin, email = false, client, now = Date.now() }) {
  let stripe = null;
  if (process.env.STRIPE_SECRET_KEY) {
    const { default: Stripe } = await import('stripe');
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  }
  const { bounds, facts, details } = await gatherWeek({ admin, stripe, now });
  const out = await writeWeeklyRead(facts, { client, timeoutMs: 45000 });

  // Saved first, emailed second: a missing table (supabase/79 not run yet)
  // must not cost her the Monday email.
  const { error: saveErr } = await admin.from('weekly_reads').insert({
    week_start: bounds.weekStart,
    label: bounds.label,
    read: out.read,
    facts,
    details,
    warnings: out.warnings,
    model: out.model,
    input_tokens: out.usage.input,
    output_tokens: out.usage.output,
  });

  let emailed = false;
  if (email && process.env.RESEND_API_KEY) {
    const { subject, html } = readEmail({ read: out.read, details, label: bounds.label });
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: 'RecruitGrid <notifications@recruitgrid.app>', to: ADMIN_EMAIL, subject, html }),
    });
    emailed = res.ok;
    if (!res.ok) console.error(`[weekly-read] email failed: ${res.status} ${(await res.text()).slice(0, 200)}`);
  }

  return {
    saved: !saveErr,
    saveError: saveErr ? `${saveErr.message} (run supabase/79-weekly-reads.sql)` : null,
    emailed,
    label: bounds.label,
    headline: out.read.headline,
    warnings: out.warnings,
    usage: out.usage,
  };
}

// ---------------------------------------------------------------------------
// The numbers, as lines for the page ("The numbers" under the read)
// ---------------------------------------------------------------------------

const andList = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

function helperLine(h) {
  if (!h) return 'not counted';
  const n = (k, one, many) => `${k} ${k === 1 ? one : many}`;
  return `${n(h.presses, 'press', 'presses')} by ${n(h.athletes, 'athlete', 'athletes')}, $${h.costDollars} (began ${h.began})`;
}

export function numbersForPage(f) {
  if (!f) return [];
  const pairs = (xs) => andList((xs || []).map(([k, n]) => `${k} ${n}`)) || 'none';
  const obj = (o) => andList(Object.entries(o || {}).map(([k, n]) => `${k} ${n}`)) || 'none';
  const a = f.athleteActivity?.lastWeek || {};
  const b = f.athleteActivity?.weekBefore || {};
  const vs = (k) => `${a[k] ?? 0} (week before ${b[k] ?? 0})`;
  const s = f.signups || {};
  const so = f.thisWeeksSignupsSoFar || {};
  const all_ = f.accountsNow || {};
  const m = f.money || {};
  const o = f.outreach || {};
  return [
    ['Signups', `${s.thisWeek ?? 0} (week before ${s.weekBefore ?? 0})`],
    ['By role', obj(s.byRole)],
    ['Came from', pairs(s.bySource)],
    ['Sports', pairs(s.bySport)],
    ['Class years', pairs(s.byClassYear)],
    ['Those signups so far', andList([`${so.addedASchool ?? 0} added a school`, `${so.emailedACoach ?? 0} emailed a coach`, `${so.publishedProfile ?? 0} published a profile`])],
    ['Schools added', vs('schoolsAdded')],
    ['Coach emails logged', `${vs('coachEmailsLogged')}, by ${a.athletesEmailing ?? 0} ${a.athletesEmailing === 1 ? 'athlete' : 'athletes'}`],
    ['Coaches who opened a profile', vs('coachesOpenedAProfile')],
    ['Questionnaires done', vs('questionnairesDone')],
    ['All accounts', andList([`${all_.total ?? 0} in all`, `${all_.withASchool ?? 0} with a school`, `${all_.everEmailedACoach ?? 0} ever emailed a coach`, `${all_.publishedProfile ?? 0} published`, `${all_.atOrOverFreeLimit ?? 0} at the Free plan limit`])],
    ['Money', m.stripe ? `Stripe ${m.stripe}` : andList([`${m.newPurchases} ${m.newPurchases === 1 ? 'purchase' : 'purchases'}${m.plansBought?.length ? ` (${pairs(m.plansBought)})` : ''}`, `$${m.moneyInDollars} in`, `$${m.refundedDollars} refunded`, `${m.cancellations} canceled`, `${m.playbookSales} playbook`])],
    ['Paying now', `${m.payingNow ?? 0}${m.giftsActive ? `, plus ${m.giftsActive} on a gift ending ${m.giftsEnd}` : ''}`],
    ...(m.giftCheckInDrafts ? [['Gift check-in drafts', m.giftCheckInDrafts]] : []),
    ...(m.giftEndingEmail ? [['Gift ending email', m.giftEndingEmail]] : []),
    ['Your notes sent', obj(o.notesSentByKind)],
    ['Drafts', andList([`${o.draftsWritten ?? 0} written`, `${o.draftsSent ?? 0} sent`, `${o.draftsSkipped ?? 0} skipped`, `Claude $${o.claudeCostDollars ?? 0}`])],
    ['Stalled lists now', String(f.stalledListsNow ?? 0)],
    ['Coach-email helper', helperLine(f.coachEmailHelper)],
    ['Sent from RecruitGrid', f.sendFromSite ? `${f.sendFromSite.sends} ${f.sendFromSite.sends === 1 ? 'email' : 'emails'} by ${f.sendFromSite.athletes} ${f.sendFromSite.athletes === 1 ? 'athlete' : 'athletes'}` : 'not counted'],
    ['Camps', andList([`${f.camps?.addedLastWeek ?? 0} added`, `${f.camps?.upcoming ?? 0} upcoming`])],
    ['Camp alerts', f.campAlerts
      ? andList([
        `${f.campAlerts.newThisWeek} new`,
        `${f.campAlerts.confirmedThisWeek} confirmed`,
        `${f.campAlerts.unsubscribedThisWeek} unsubscribed`,
        `${f.campAlerts.alertEmailsSentThisWeek} ${f.campAlerts.alertEmailsSentThisWeek === 1 ? 'alert' : 'alerts'} sent`,
        `${f.campAlerts.activeNow} active now${f.campAlerts.topPages?.length ? ` (${pairs(f.campAlerts.topPages)})` : ''}`,
      ])
      : 'not counted'],
  ];
}
