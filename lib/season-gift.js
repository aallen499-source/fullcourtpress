// Season Pass gifts (Dec 2026).
//
// Anyone can buy a Season Pass for an athlete without an account: a
// grandparent, an aunt, a coach. They pay $39 at Stripe and either we email
// the gift on a day they pick (6 AM Pacific, with the daily cron) or they get
// a card to print. The athlete starts the 4 months when they're ready, so a
// gift on December 25 can wait for camp season. Gifts don't expire.
//
// The order details ride on the Stripe checkout session as metadata, and the
// gift is recorded from the paid session by both the webhook and the
// thank-you page (keyed on the session id, so once). The two are
// belt-and-braces: the thank-you page makes the card appear at once, the
// webhook covers a buyer who closes the tab.
//
// Starting a gift (redeemGift):
//   no paid plan          Season Pass, 4 months from today
//   fixed-term plan       4 months added to its end (Season Pass, a two-week
//                         gift or invite, Team Member)
//   Athlete (renewing)    $39 credit on their next Stripe renewal, because
//                         their end date belongs to Stripe
//
// No Next imports: the routes, the webhook and the cron share this.

import { randomInt } from 'node:crypto';
import { PLANS } from './plans.js';
import { hasPaidAccess, renewsOnItsOwn } from './plan-access.js';

export const SITE = 'https://recruitgrid.app';
export const GIFT_MONTHS = 4;
export const GIFT_PLAN_NAME = 'Season Pass';
export const GIFT_PRODUCT_NAME = 'Season Pass gift';
// Same price as the Season Pass itself, read from the one price list.
export const GIFT_PRICE_CENTS = Math.round(Number(String(PLANS.find((p) => p.id === 'season')?.price || '').replace(/[^0-9.]/g, '')) * 100);
export const GIFT_PRICE = `$${GIFT_PRICE_CENTS / 100}`;
const MAX_DAYS_AHEAD = 120;
const PT = 'America/Los_Angeles';

const EMAIL = /^[^\s@<>"(),;:]+@[^\s@<>"(),;:]+\.[a-z]{2,}$/i;
// No 0/O, 1/I/L: a code read off a printed card has to survive handwriting.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CODE = /^[A-HJKMNP-Z2-9]{8}$/;

/** Today's date in Pacific time, YYYY-MM-DD. */
export function todayPT(now = Date.now()) {
  return new Date(now).toLocaleDateString('en-CA', { timeZone: PT });
}

function addDays(ymd, days) {
  const d = new Date(`${ymd}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** "Friday, December 25" */
export function longDay(ymd) {
  return new Date(`${ymd}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

export function newCode() {
  let s = '';
  for (let i = 0; i < 8; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return s;
}

/** "K7MP-Q2RX": how a code is shown. Typed with or without the dash. */
export const showCode = (c) => `${c.slice(0, 4)}-${c.slice(4)}`;

export function cleanCode(v) {
  const c = String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return CODE.test(c) ? c : null;
}

const oneLine = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

/**
 * The gift form, checked. Returns { gift } or { error } (words for the page).
 * @param {object} b  the posted form
 */
export function cleanGiftForm(b, now = Date.now()) {
  const recipientName = oneLine(b?.recipientName, 40);
  const buyerName = oneLine(b?.buyerName, 40);
  const note = oneLine(b?.note, 300);
  const delivery = b?.delivery === 'print' ? 'print' : 'email';
  if (!recipientName) return { error: 'Who is the gift for?' };
  if (!buyerName) return { error: 'Who is it from?' };
  if (delivery === 'print') return { gift: { recipientName, buyerName, note, delivery, recipientEmail: null, sendOn: null } };

  const recipientEmail = String(b?.recipientEmail || '').trim().toLowerCase();
  if (!(recipientEmail.length <= 200 && EMAIL.test(recipientEmail))) return { error: 'Check their email address.' };
  const today = todayPT(now);
  const sendOn = String(b?.sendOn || '').trim() || today;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(sendOn) || sendOn < today) return { error: 'Pick today or a day after.' };
  if (sendOn > addDays(today, MAX_DAYS_AHEAD)) return { error: `Pick a day in the next ${MAX_DAYS_AHEAD} days.` };
  return { gift: { recipientName, buyerName, note, delivery, recipientEmail, sendOn } };
}

/** What the gift page suggests for the send day: Christmas while it's ahead. */
export function suggestedSendOn(now = Date.now()) {
  const today = todayPT(now);
  const xmas = `${today.slice(0, 4)}-12-25`;
  return today >= `${today.slice(0, 4)}-11-15` && today <= xmas ? xmas : today;
}

/** Stripe metadata values are strings of up to 500 characters. */
export function giftMetadata(g) {
  return {
    kind: 'season_gift',
    recipient_name: g.recipientName,
    buyer_name: g.buyerName,
    note: g.note || '',
    delivery: g.delivery,
    recipient_email: g.recipientEmail || '',
    send_on: g.sendOn || '',
  };
}

export const isGiftSession = (s) => s?.metadata?.kind === 'season_gift';

/** The Checkout Session for one gift. */
export function checkoutParams(g) {
  return {
    mode: 'payment',
    line_items: [{
      quantity: 1,
      price_data: {
        currency: 'usd',
        unit_amount: GIFT_PRICE_CENTS,
        product_data: {
          name: GIFT_PRODUCT_NAME,
          description: `${GIFT_MONTHS} months of everything in Athlete for ${g.recipientName}, started when they're ready.`,
        },
      },
    }],
    metadata: giftMetadata(g),
    payment_intent_data: { description: `${GIFT_PRODUCT_NAME} for ${g.recipientName}` },
    success_url: `${SITE}/gift/thanks?s={CHECKOUT_SESSION_ID}`,
    cancel_url: `${SITE}/gift`,
  };
}

// ---------------------------------------------------------------------------
// Recording a paid gift
// ---------------------------------------------------------------------------

const GIFT_COLUMNS = 'id, code, stripe_session_id, buyer_email, buyer_name, recipient_name, recipient_email, delivery, send_on, note, amount_cents, created_at, buyer_notified_at, sent_at, redeemed_at, redeemed_by, redeemed_as';

/**
 * Records the gift for a paid checkout session, once. Returns the row, or
 * null when the session isn't a paid gift.
 */
export async function recordGift(admin, session) {
  if (!isGiftSession(session) || session.payment_status !== 'paid') return null;
  const { data: had } = await admin.from('season_gifts').select(GIFT_COLUMNS).eq('stripe_session_id', session.id).maybeSingle();
  if (had) return had;
  const md = session.metadata || {};
  const delivery = md.delivery === 'print' ? 'print' : 'email';
  const row = {
    stripe_session_id: session.id,
    buyer_email: String(session.customer_details?.email || session.customer_email || '').toLowerCase(),
    buyer_name: oneLine(md.buyer_name, 40),
    recipient_name: oneLine(md.recipient_name, 40),
    recipient_email: delivery === 'email' ? String(md.recipient_email || '').toLowerCase() || null : null,
    delivery,
    send_on: delivery === 'email' ? md.send_on || null : null,
    note: oneLine(md.note, 300),
    amount_cents: session.amount_total || 0,
  };
  for (let tries = 0; tries < 4; tries++) {
    const { data, error } = await admin.from('season_gifts').insert({ ...row, code: newCode() }).select(GIFT_COLUMNS).single();
    if (!error) return data;
    // The other caller recorded it first: use theirs.
    const { data: now } = await admin.from('season_gifts').select(GIFT_COLUMNS).eq('stripe_session_id', session.id).maybeSingle();
    if (now) return now;
    // Otherwise a code collision, which is rare; try another code.
    if (!/code/.test(error.message || '')) throw new Error(`Saving the gift failed: ${error.message}`);
  }
  throw new Error('Saving the gift failed: no free code');
}

export const redeemUrl = (code) => `${SITE}/redeem?c=${showCode(code)}`;
export const cardUrl = (code) => `${SITE}/gift/card?c=${showCode(code)}`;

/** Claims a send (sets the column if still empty) so two runs never both send. */
async function claim(admin, id, column) {
  const { data } = await admin.from('season_gifts').update({ [column]: new Date().toISOString() }).eq('id', id).is(column, null).select('id');
  return Boolean(data?.length);
}
const unclaim = (admin, id, column) => admin.from('season_gifts').update({ [column]: null }).eq('id', id);

/**
 * After recording: the buyer's note, and the gift itself when it's due today.
 * Never throws; a failed send is retried by the next caller or the cron.
 * @param send  ({ to, subject, html, replyTo }) => Promise
 * @param emails { buyerEmail, recipientEmail } builders (lib/emails/season-gift.js)
 */
export async function deliverGift(admin, gift, { send, emails, now = Date.now() }) {
  const out = { recipient: false, buyer: false };
  try {
    if (gift.delivery === 'email' && !gift.sent_at && gift.recipient_email && gift.send_on && gift.send_on <= todayPT(now)) {
      if (await claim(admin, gift.id, 'sent_at')) {
        try {
          const m = emails.recipientEmail(gift);
          await send({ to: gift.recipient_email, subject: m.subject, html: m.html });
          gift = { ...gift, sent_at: new Date(now).toISOString() };
          out.recipient = true;
        } catch (e) {
          await unclaim(admin, gift.id, 'sent_at');
          console.error('season gift: recipient email failed:', e?.message || e);
        }
      }
    }
    if (!gift.buyer_notified_at && gift.buyer_email) {
      if (await claim(admin, gift.id, 'buyer_notified_at')) {
        try {
          const m = emails.buyerEmail(gift, { now });
          await send({ to: gift.buyer_email, subject: m.subject, html: m.html });
          out.buyer = true;
        } catch (e) {
          await unclaim(admin, gift.id, 'buyer_notified_at');
          console.error('season gift: buyer email failed:', e?.message || e);
        }
      }
    }
  } catch (e) {
    console.error('season gift: delivery failed:', e?.message || e);
  }
  return out;
}

/** For the daily cron: every emailed gift due today or earlier and not sent. */
export async function deliverDueGifts(admin, opts) {
  const today = todayPT(opts.now ?? Date.now());
  const { data, error } = await admin.from('season_gifts').select(GIFT_COLUMNS)
    .eq('delivery', 'email').is('sent_at', null).lte('send_on', today).limit(100);
  // Before supabase/85 is run the table doesn't exist; that's not a failure.
  if (error) return { sent: 0, reason: error.message };
  let sent = 0;
  for (const g of data || []) if ((await deliverGift(admin, g, opts)).recipient) sent++;
  // A buyer note that failed when the gift was bought.
  const { data: owed } = await admin.from('season_gifts').select(GIFT_COLUMNS).is('buyer_notified_at', null).limit(50);
  for (const g of owed || []) await deliverGift(admin, g, opts);
  return { sent, due: data?.length || 0 };
}

// ---------------------------------------------------------------------------
// Starting a gift
// ---------------------------------------------------------------------------

export function addMonths(ms, months) {
  const d = new Date(ms);
  d.setMonth(d.getMonth() + months);
  return d.getTime();
}

/**
 * What starting a gift does to this account's plan. Pure, for the tests.
 * @returns {{ kind: 'credit' } | { kind: 'season', plan: string, end: string }}
 */
export function giftOutcome(sub, now = Date.now()) {
  const paid = hasPaidAccess(sub, now);
  if (paid && renewsOnItsOwn(sub.plan) && sub.stripe_customer_id) return { kind: 'credit' };
  const end = paid ? Date.parse(sub.current_period_end || '') : NaN;
  const from = Number.isFinite(end) && end > now ? end : now;
  const keepPlan = paid && /team/i.test(sub.plan || '');
  return { kind: 'season', plan: keepPlan ? sub.plan : GIFT_PLAN_NAME, end: new Date(addMonths(from, GIFT_MONTHS)).toISOString() };
}

/**
 * Starts a gift on an account.
 * @returns {{ ok: true, as: 'season'|'credit', end?: string, gift } | { error: string, status: number }}
 */
export async function redeemGift(admin, { code, userId, stripe, now = Date.now() }) {
  const c = cleanCode(code);
  if (!c) return { error: 'That code doesn’t look right. It’s 8 letters and numbers.', status: 400 };
  const { data: gift } = await admin.from('season_gifts').select(GIFT_COLUMNS).eq('code', c).maybeSingle();
  if (!gift) return { error: 'We couldn’t find that code. Check it and try again.', status: 404 };
  if (gift.redeemed_at) {
    if (gift.redeemed_by === userId) return { ok: true, as: gift.redeemed_as || 'season', already: true, gift };
    return { error: 'This gift has already been started on another account.', status: 409 };
  }

  const { data: sub } = await admin.from('subscriptions').select('user_id, plan, status, current_period_end, stripe_customer_id').eq('user_id', userId).maybeSingle();
  const outcome = giftOutcome(sub, now);

  const { data: claimed } = await admin.from('season_gifts')
    .update({ redeemed_at: new Date(now).toISOString(), redeemed_by: userId, redeemed_as: outcome.kind })
    .eq('id', gift.id).is('redeemed_at', null).select('id');
  if (!claimed?.length) return { error: 'This gift has just been started. Refresh the page.', status: 409 };
  const undo = () => admin.from('season_gifts').update({ redeemed_at: null, redeemed_by: null, redeemed_as: null }).eq('id', gift.id);

  try {
    if (outcome.kind === 'credit') {
      if (!stripe) throw new Error('Stripe is not set up');
      await stripe.customers.createBalanceTransaction(sub.stripe_customer_id, {
        amount: -(gift.amount_cents || GIFT_PRICE_CENTS),
        currency: 'usd',
        description: `${GIFT_PRODUCT_NAME} from ${gift.buyer_name || 'a friend'} (code ${showCode(gift.code)})`,
      });
      return { ok: true, as: 'credit', gift };
    }
    const { error } = await admin.from('subscriptions').upsert({
      user_id: userId,
      plan: outcome.plan,
      status: 'active',
      current_period_end: outcome.end,
      updated_at: new Date(now).toISOString(),
      reminder_sent_at: null,
    }, { onConflict: 'user_id' });
    if (error) throw new Error(error.message);
    return { ok: true, as: 'season', end: outcome.end, gift };
  } catch (e) {
    await undo();
    console.error('season gift: start failed:', e?.message || e);
    return { error: 'Something went wrong starting the gift. Nothing was used up; try again in a minute.', status: 500 };
  }
}

/** The public view of a gift for the start page: no emails, no ids. */
export async function giftForCode(admin, code) {
  const c = cleanCode(code);
  if (!c) return null;
  const { data } = await admin.from('season_gifts').select('code, buyer_name, recipient_name, note, redeemed_at').eq('code', c).maybeSingle();
  return data || null;
}

/** Gift emails come from notifications@ with replies to the read mailbox. */
export async function sendGiftEmail({ to, subject, html }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: 'RecruitGrid <notifications@recruitgrid.app>', reply_to: 'info@recruitgrid.app', to, subject, html }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 200)}`);
}
