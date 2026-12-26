// Resend webhooks (added 2026-12-11), kept free of the database and the
// network so scripts/test-resend-webhook.mjs can test every branch.
//
// Resend signs webhooks the Svix way: HMAC-SHA256 over
// "<svix-id>.<svix-timestamp>.<raw body>", keyed with the base64 part of the
// whsec_ secret, sent as a space-separated list of "v1,<base64>" in
// svix-signature. Checked against resend.com/docs/webhooks/verify-webhooks-requests
// and docs.svix.com/receiving/verifying-payloads/how-manual on 2026-12-11.
import crypto from 'node:crypto';

// Svix's own libraries allow five minutes either way.
export const TOLERANCE_SECONDS = 5 * 60;

export function signResendPayload({ id, timestamp, body, secret }) {
  const key = Buffer.from(String(secret).replace(/^whsec_/, ''), 'base64');
  return crypto.createHmac('sha256', key).update(`${id}.${timestamp}.${body}`).digest('base64');
}

export function verifyResendSignature({ id, timestamp, signature, body, secret, now = Date.now() }) {
  if (!id || !timestamp || !signature || !secret) return false;
  const ts = Number(timestamp);
  if (!Number.isFinite(ts) || Math.abs(now / 1000 - ts) > TOLERANCE_SECONDS) return false;
  const expected = Buffer.from(signResendPayload({ id, timestamp, body, secret }), 'base64');
  return String(signature)
    .split(' ')
    .some((part) => {
      const [version, sig] = part.split(',');
      if (version !== 'v1' || !sig) return false;
      const got = Buffer.from(sig, 'base64');
      return got.length === expected.length && crypto.timingSafeEqual(got, expected);
    });
}

/** A bounce that will never deliver. Temporary bounces (a full mailbox) are left alone. */
export function isHardBounce(event) {
  if (event?.type !== 'email.bounced') return false;
  const type = String(event?.data?.bounce?.type || 'Permanent').toLowerCase();
  return type !== 'temporary' && type !== 'transient';
}

/** Someone pressed "report spam" and their mail provider told Resend. Many don't tell. */
export function isComplaint(event) {
  return event?.type === 'email.complained';
}

/**
 * Whether it was the coach's address that bounced. A coach email also copies
 * the athlete and sometimes a parent, and the bounce names one message, not one
 * address. When the server's reason names an address, trust it; when it names
 * none, it was the coach: the athlete's address signs them in and the parent's
 * was confirmed, so those almost never bounce.
 */
export function coachAddressBounced({ bounce, coachEmail, otherAddresses = [] }) {
  const codes = Array.isArray(bounce?.diagnosticCode) ? bounce.diagnosticCode : [bounce?.diagnosticCode];
  const text = [bounce?.message, ...codes].filter(Boolean).join(' ').toLowerCase();
  const coach = String(coachEmail || '').trim().toLowerCase();
  if (coach && text.includes(coach)) return true;
  if (otherAddresses.some((a) => a && text.includes(String(a).trim().toLowerCase()))) return false;
  return true;
}
