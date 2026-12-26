// Partner Season Pass codes (added 2026-12-19). Every partner gets their own
// coupon and promotion code so Stripe shows who sent which families. Terms
// are copied from Tyler's HOOPFANATIC25 coupon rather than written down here,
// so a new partner's code always matches the ones already handed out:
// $14 off once, Season Pass only, 100 uses, no expiry.

import Stripe from 'stripe';

export const TEMPLATE_CODE = 'HOOPFANATIC25';

// Partners from before the finder. Codes made from /outreach are on their
// partner_leads row (promo_code) instead.
export const KNOWN_PARTNERS = [
  { code: 'HOOPFANATIC25', who: 'Tyler' },
  { code: 'LOGAN25', who: 'Logan' },
];

export function stripeOrNull() {
  return process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;
}

export function cleanCode(code) {
  return String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20);
}

async function findPromo(stripe, code) {
  const list = await stripe.promotionCodes.list({ code, limit: 1 });
  return list.data[0] || null;
}

/** Uses so far for each code, for the strip on /outreach. Never throws. */
export async function codeUsage(stripe, partners) {
  if (!stripe) return partners.map((p) => ({ ...p, used: null, max: null }));
  return Promise.all(
    partners.map(async (p) => {
      try {
        const promo = await findPromo(stripe, p.code);
        return { ...p, used: promo?.times_redeemed ?? 0, max: promo?.max_redemptions ?? null, active: promo?.active ?? false };
      } catch {
        return { ...p, used: null, max: null };
      }
    })
  );
}

/** What a code gives right now, read from Stripe, so an email never promises something else. */
export async function codeTerms(stripe, code) {
  if (!stripe) throw new Error('Stripe isn’t set up here.');
  const promo = await findPromo(stripe, cleanCode(code));
  if (!promo) throw new Error(`${code} isn’t in Stripe.`);
  if (!promo.active) throw new Error(`${code} is turned off or used up in Stripe.`);
  const c = promo.promotion?.coupon;
  const coupon = await stripe.coupons.retrieve(typeof c === 'string' ? c : c?.id);
  if (!coupon.amount_off || coupon.amount_off % 100) throw new Error(`${code} isn’t a whole-dollar discount, so this email doesn’t fit it.`);
  return { off: coupon.amount_off / 100, uses: promo.max_redemptions || coupon.max_redemptions || null };
}

/** Make a code with the same terms as Tyler's. Throws a short message on failure. */
export async function makePartnerCode(stripe, { code, label, leadId }) {
  if (!stripe) throw new Error('Stripe isn’t set up here.');
  const clean = cleanCode(code);
  if (clean.length < 4) throw new Error('Pick a code with at least 4 letters or numbers.');
  if (await findPromo(stripe, clean)) throw new Error(`${clean} is already taken. Try another.`);

  const template = await findPromo(stripe, TEMPLATE_CODE);
  const couponId = typeof template?.promotion?.coupon === 'string' ? template.promotion.coupon : template?.promotion?.coupon?.id;
  if (!couponId) throw new Error(`Couldn’t read ${TEMPLATE_CODE} to copy its terms.`);
  const t = await stripe.coupons.retrieve(couponId, { expand: ['applies_to'] });
  const products = t.applies_to?.products || [];
  if (!t.amount_off || !products.length) throw new Error(`${TEMPLATE_CODE} isn’t limited to the Season Pass, so its terms weren’t copied.`);

  const coupon = await stripe.coupons.create({
    name: `${String(label || clean).slice(0, 22)} Season Pass offer`.slice(0, 40),
    amount_off: t.amount_off,
    currency: t.currency,
    duration: 'once',
    max_redemptions: t.max_redemptions || 100,
    applies_to: { products },
    metadata: { partner: String(label || '').slice(0, 100), source: 'partner-finder', lead_id: leadId || '' },
  });
  const promo = await stripe.promotionCodes.create({
    promotion: { type: 'coupon', coupon: coupon.id },
    code: clean,
    metadata: { partner: String(label || '').slice(0, 100), source: 'partner-finder' },
  });
  return { code: promo.code, promoId: promo.id, couponId: coupon.id };
}
