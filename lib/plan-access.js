// Who has the paid plan right now, decided in one place.
//
// Until 2026-12-07 the app treated any subscriptions row with status 'active'
// as paid, forever. Stripe keeps Athlete rows honest (it sends a webhook when a
// subscription ends), but the plans that don't renew never get one: a Season
// Pass bought Aug 1 ended Dec 1 and its row still said 'active', so the app
// kept showing a paid account. The database was already stricter: the insert
// limits and the coach contacts policy (fcp_is_paid_or_trial in
// supabase/36-remove-trial.sql) check current_period_end. So the screen said
// "paid" while the database said "free", and the first sign was an error.
//
// The rule now matches the database for every plan that has a fixed end:
// Season Pass, Team/Club, Team Member and the two-week gift. Plans that renew
// on their own (Athlete, Athlete Monthly) still count as paid while the row
// says active, whatever the date: Stripe moves the date forward at each
// renewal, and a late webhook must never paywall someone who is paying.
//
// The gift (added 2026-12-07): Angela can give an active free account two
// weeks of the full plan, no card. It is an ordinary subscriptions row with
// plan GIFT_PLAN and an end date, granted by scripts/grant-gift.mjs, so the
// database rules above treat it like any fixed-term plan with no new SQL.
// It is not a payment: the digest and the purchase pages keep it apart.

export const GIFT_PLAN = 'Athlete gift';
// The teammate invite (Dec 2026, lib/referrals.js): two weeks of the full plan
// for the athlete who invited and the one who joined. Like the gift it is a
// fixed-term row with no payment; unlike the gift it isn't Angela's thank-you,
// so her gift check-in drafts (lib/gift-notes.js) leave it alone.
export const INVITE_PLAN = 'Athlete invite';
export const GIFT_DAYS = 14;
// The heads-up email goes out this close to a gift's end (the cron's own
// window for paid plans is 7 days, which is half of a two-week gift).
export const GIFT_REMINDER_DAYS = 3;

const lower = (plan) => String(plan || '').trim().toLowerCase();

export function isGiftPlan(plan) {
  return lower(plan) === GIFT_PLAN.toLowerCase();
}

export function isInvitePlan(plan) {
  return lower(plan) === INVITE_PLAN.toLowerCase();
}

/** Full-plan time nobody paid for: Angela's gift or a teammate invite. */
export function isFreeGrant(plan) {
  return isGiftPlan(plan) || isInvitePlan(plan);
}

/** Athlete and Athlete Monthly renew through Stripe; nothing else does. */
export function renewsOnItsOwn(plan) {
  return !isFreeGrant(plan) && lower(plan).includes('athlete');
}

/** Plans with a fixed end the account holder should see. */
export function isFixedTerm(plan) {
  const p = lower(plan);
  return isFreeGrant(plan) || p.includes('season') || p.includes('team');
}

/**
 * @param {{status?: string, plan?: string, current_period_end?: string|null}|null} sub
 * @param {number} [now] ms since epoch
 */
export function hasPaidAccess(sub, now = Date.now()) {
  if (!sub || sub.status !== 'active') return false;
  if (!sub.current_period_end) return true;
  if (renewsOnItsOwn(sub.plan)) return true;
  const end = Date.parse(sub.current_period_end);
  // An unreadable date fails open, like the app always has.
  return !Number.isFinite(end) || end > now;
}

/** Paid access that someone actually paid for (not a gift or an invite). */
export function hasPaidPlan(sub, now = Date.now()) {
  return hasPaidAccess(sub, now) && !isFreeGrant(sub?.plan);
}
