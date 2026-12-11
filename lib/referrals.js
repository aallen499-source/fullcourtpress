// Teammate invites (Dec 2026).
//
// Every athlete has an invite link, recruitgrid.app/join/<code>. The ask comes
// at the moment the product proves itself: right after a coach opens their
// profile (the open-alert email and a strip in the app). A teammate who signs
// up from the link and adds their first school earns two weeks of Athlete for
// both of them.
//
//   claimReferral   a new account (under 3 days old) that arrived with a code
//   rewardIfReady   once the new athlete has a school on their list
//
// The inviter is rewarded for their first MAX_REWARDED teammates; the new
// athlete always gets their two weeks. The reward (grantDays):
//   no paid plan          two weeks of the full plan (INVITE_PLAN)
//   fixed-term plan       two weeks added to its end
//   Athlete (renewing)    two weeks' worth of credit on their next renewal
//
// No Next imports: the routes, the opened route and the cron share this.

import { randomInt } from 'node:crypto';
import { hasPaidAccess, renewsOnItsOwn, INVITE_PLAN } from './plan-access.js';

export const SITE = 'https://recruitgrid.app';
export const INVITE_DAYS = 14;
export const MAX_REWARDED = 3;
const NEW_ACCOUNT_DAYS = 3;
const DAY = 86400000;

const CODE = /^[a-z]{1,12}-[a-z2-9]{3}$/;
const TAIL = 'abcdefghjkmnpqrstuvwxyz23456789';

export const inviteUrl = (code) => `${SITE}/join/${code}`;

export function cleanInviteCode(v) {
  const c = String(v || '').trim().toLowerCase();
  return CODE.test(c) ? c : null;
}

/** "jordan-k7m": the first name, so the link reads as theirs, and a tail. */
export function makeInviteCode(name) {
  const first = String(name || '').trim().split(/\s+/)[0].normalize('NFD').replace(/[^a-zA-Z]/g, '').toLowerCase().slice(0, 12) || 'rg';
  let tail = '';
  for (let i = 0; i < 3; i++) tail += TAIL[randomInt(TAIL.length)];
  return `${first}-${tail}`;
}

export const firstName = (name) => String(name || '').trim().split(/\s+/)[0] || '';

/** The account's invite code, made the first time it's asked for. */
export async function ensureInviteCode(admin, userId) {
  const { data: p } = await admin.from('profiles').select('id, name, invite_code').eq('id', userId).maybeSingle();
  if (!p) return null;
  if (p.invite_code) return p.invite_code;
  for (let tries = 0; tries < 5; tries++) {
    const code = makeInviteCode(p.name);
    const { data, error } = await admin.from('profiles').update({ invite_code: code }).eq('id', userId).is('invite_code', null).select('invite_code');
    if (!error && data?.length) return code;
    if (!error) {
      // Someone else set it at the same moment: use theirs.
      const { data: again } = await admin.from('profiles').select('invite_code').eq('id', userId).maybeSingle();
      if (again?.invite_code) return again.invite_code;
    }
    // Otherwise a code collision; try another tail. Before supabase/85 the
    // column doesn't exist, and there's nothing to make.
    if (error && !/duplicate|unique/i.test(error.message || '')) return null;
  }
  return null;
}

/** Who a code belongs to, for the join page: first name only. */
export async function inviterForCode(admin, code) {
  const c = cleanInviteCode(code);
  if (!c) return null;
  const { data } = await admin.from('profiles').select('id, name, role').eq('invite_code', c).maybeSingle();
  return data ? { id: data.id, firstName: firstName(data.name), role: data.role } : null;
}

/** The value of `days` of a renewing plan, in cents. */
export function creditCents(plan, days) {
  const monthly = /month/i.test(plan || '');
  return monthly ? Math.round((1200 * days) / 30) : Math.round((7900 * days) / 365);
}

/**
 * What `days` of the full plan does to this account. Pure, for the tests.
 * @returns {{ kind: 'credit', cents: number } | { kind: 'time', plan: string, end: string }}
 */
export function grantOutcome(sub, days, now = Date.now()) {
  const paid = hasPaidAccess(sub, now);
  if (paid && renewsOnItsOwn(sub.plan) && sub.stripe_customer_id) return { kind: 'credit', cents: creditCents(sub.plan, days) };
  const end = paid ? Date.parse(sub.current_period_end || '') : NaN;
  const from = Number.isFinite(end) && end > now ? end : now;
  return { kind: 'time', plan: paid && sub.plan ? sub.plan : INVITE_PLAN, end: new Date(from + days * DAY).toISOString() };
}

/** Gives one account `days` of the full plan. Returns the new end, or null for a credit. */
export async function grantDays(admin, userId, days, { stripe = null, now = Date.now() } = {}) {
  const { data: sub } = await admin.from('subscriptions').select('user_id, plan, status, current_period_end, stripe_customer_id').eq('user_id', userId).maybeSingle();
  const out = grantOutcome(sub, days, now);
  if (out.kind === 'credit') {
    if (!stripe) throw new Error('Stripe is not set up');
    await stripe.customers.createBalanceTransaction(sub.stripe_customer_id, {
      amount: -out.cents,
      currency: 'usd',
      description: `Two weeks of Athlete for a teammate invite`,
    });
    return null;
  }
  const { error } = await admin.from('subscriptions').upsert({
    user_id: userId,
    plan: out.plan,
    status: 'active',
    current_period_end: out.end,
    updated_at: new Date(now).toISOString(),
    reminder_sent_at: null,
  }, { onConflict: 'user_id' });
  if (error) throw new Error(error.message);
  return out.end;
}

/**
 * Records that a new account came from an invite. Returns the referral row,
 * or { skipped } with the reason.
 */
export async function claimReferral(admin, { inviteeId, inviteeCreatedAt, code, now = Date.now() }) {
  const c = cleanInviteCode(code);
  if (!c) return { skipped: 'bad code' };
  const age = now - Date.parse(inviteeCreatedAt || '');
  if (!(age >= 0 && age < NEW_ACCOUNT_DAYS * DAY)) return { skipped: 'not a new account' };
  const inviter = await inviterForCode(admin, c);
  if (!inviter) return { skipped: 'no such code' };
  if (inviter.id === inviteeId) return { skipped: 'own code' };
  const { data: had } = await admin.from('referrals').select('*').eq('invitee_id', inviteeId).maybeSingle();
  if (had) return had;
  const { data, error } = await admin.from('referrals').insert({ inviter_id: inviter.id, invitee_id: inviteeId, code: c }).select('*').single();
  if (error) {
    const { data: again } = await admin.from('referrals').select('*').eq('invitee_id', inviteeId).maybeSingle();
    return again || { skipped: error.message };
  }
  return data;
}

/**
 * Rewards both athletes once the new one has a school on their list. Safe to
 * call any number of times: the reward is claimed on the row first.
 * @param notify  optional ({ inviterId, inviteeFirstName, until }) => Promise, for the inviter's push/email
 */
export async function rewardIfReady(admin, ref, { stripe = null, notify = null, now = Date.now() } = {}) {
  if (!ref?.id || ref.rewarded_at) return { rewarded: false, reason: ref?.rewarded_at ? 'already' : 'no referral' };
  const { count } = await admin.from('coaches').select('id', { count: 'exact', head: true }).eq('user_id', ref.invitee_id);
  if (!count) return { rewarded: false, reason: 'no school yet' };

  const stamp = new Date(now).toISOString();
  const { data: claimed } = await admin.from('referrals').update({ rewarded_at: stamp }).eq('id', ref.id).is('rewarded_at', null).select('id');
  if (!claimed?.length) return { rewarded: false, reason: 'already' };

  let inviteeUntil = null;
  let inviterUntil = null;
  let inviterRewarded = false;
  try {
    inviteeUntil = await grantDays(admin, ref.invitee_id, INVITE_DAYS, { stripe, now });
  } catch (e) {
    // Put it back so the next call tries again.
    await admin.from('referrals').update({ rewarded_at: null }).eq('id', ref.id);
    return { rewarded: false, reason: `invitee grant failed: ${e?.message || e}` };
  }
  const { count: before } = await admin.from('referrals').select('id', { count: 'exact', head: true })
    .eq('inviter_id', ref.inviter_id).eq('inviter_rewarded', true);
  if ((before || 0) < MAX_REWARDED) {
    try {
      inviterUntil = await grantDays(admin, ref.inviter_id, INVITE_DAYS, { stripe, now });
      inviterRewarded = true;
    } catch (e) {
      console.error('referrals: inviter grant failed:', e?.message || e);
    }
  }
  await admin.from('referrals').update({ inviter_rewarded: inviterRewarded, inviter_until: inviterUntil, invitee_until: inviteeUntil }).eq('id', ref.id);

  if (notify) {
    try {
      const { data: invitee } = await admin.from('profiles').select('name').eq('id', ref.invitee_id).maybeSingle();
      await notify({ inviterId: ref.inviter_id, inviteeFirstName: firstName(invitee?.name), until: inviterUntil, rewarded: inviterRewarded });
    } catch (e) {
      console.error('referrals: notify failed:', e?.message || e);
    }
  }
  return { rewarded: true, inviteeUntil, inviterUntil, inviterRewarded };
}

/** How many teammates this inviter has been rewarded for. */
export async function rewardedCount(admin, inviterId) {
  const { count } = await admin.from('referrals').select('id', { count: 'exact', head: true }).eq('inviter_id', inviterId).eq('inviter_rewarded', true);
  return count || 0;
}
