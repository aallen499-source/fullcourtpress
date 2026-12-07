// "Send to my parent" at the ten-school limit (built 2026-12-07).
//
// Why: by Dec 4, 0 of 27 accounts since Nov 10 had paid, 4 had hit the
// ten-school wall that week, and most recent athletes were 14 to 16 (7 of 17
// were class of 2029). The person with the card was not in the app, and only
// 1 account had ever linked a parent. So the limit box offers to send the
// parent one email: what the athlete has built and a button that upgrades the
// athlete's own account.
//
// The parent pays with their own card and email, so checkout cannot be
// matched by email the way the athlete's own checkout is. The button goes to
// /upgrade?t=<token>, which names the athlete and opens Stripe with
// client_reference_id set to the athlete's account id; the webhook reads that
// first. The token is signed so a link can't be edited to point at someone
// else's account and read their first name.
//
// Server only (node:crypto). The parts the browser needs are in
// lib/checkout-link.js. Both run directly in scripts/test-parent-upgrade.mjs.

import { createHmac, timingSafeEqual } from 'node:crypto';
import { isAccountId } from './checkout-link.js';

export { isAccountId, checkoutUrl, maskEmail } from './checkout-link.js';

// One email per address, and at most this many addresses per account, so the
// box can fix a typo or reach the other parent but can't be used to mail a list.
export const MAX_PARENT_ADDRESSES = 2;
// Between two sends from the same account.
export const RESEND_AFTER_MS = 2 * 60 * 1000;

const secret = () => {
  const s = process.env.SESSION_SECRET;
  // Fail closed: an empty secret would make every forged link valid.
  if (!s) throw new Error('SESSION_SECRET is not set');
  return s;
};

const mac = (userId) =>
  createHmac('sha256', secret()).update(`parent-upgrade:${String(userId).toLowerCase()}`).digest('base64url').slice(0, 32);

/** The code in the parent's upgrade link. No expiry: a parent may act weeks later. */
export function upgradeToken(userId) {
  if (!isAccountId(userId)) throw new Error('Not an account id');
  return `${Buffer.from(String(userId).toLowerCase()).toString('base64url')}.${mac(userId)}`;
}

/** The account id in a link, or null when the link was cut short or edited. */
export function verifyUpgradeToken(token) {
  const [b64, sig] = String(token || '').split('.');
  if (!b64 || !sig) return null;
  let id;
  try { id = Buffer.from(b64, 'base64url').toString('utf8'); } catch { return null; }
  if (!isAccountId(id)) return null;
  const expected = mac(id);
  if (sig.length !== expected.length) return null;
  return timingSafeEqual(Buffer.from(sig), Buffer.from(expected)) ? id.toLowerCase() : null;
}

/**
 * What the account has sent so far, from the auth user's app_metadata
 * (writable only with the service role, so the browser can't reset it).
 * @returns {{ to: string[], at: string|null }}
 */
export function pitchRecord(appMetadata) {
  const r = appMetadata?.rg_parent_pitch || {};
  return { to: Array.isArray(r.to) ? r.to.filter(Boolean) : [], at: r.at || null };
}

/**
 * Whether one more email may go to `email`.
 * @returns {{ ok: true } | { ok: false, reason: 'already' | 'too_many' | 'too_soon' }}
 */
export function canSendPitch(record, email, now = Date.now()) {
  const to = record.to.map((e) => e.toLowerCase());
  if (to.includes(String(email).toLowerCase())) return { ok: false, reason: 'already' };
  if (to.length >= MAX_PARENT_ADDRESSES) return { ok: false, reason: 'too_many' };
  if (record.at && now - new Date(record.at).getTime() < RESEND_AFTER_MS) return { ok: false, reason: 'too_soon' };
  return { ok: true };
}
