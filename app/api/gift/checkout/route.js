import Stripe from 'stripe';
import { cleanGiftForm, checkoutParams } from '@/lib/season-gift';

// Starts a Season Pass gift checkout (Dec 2026). No account needed: the buyer
// is usually a grandparent or a relative, not a RecruitGrid user. The order
// rides on the session as metadata; nothing is stored until Stripe says paid
// (lib/season-gift.js recordGift).

export async function POST(request) {
  const body = await request.json().catch(() => null);
  // A field only bots fill in. Answer as if it worked.
  if (body?.company) return Response.json({ url: '/gift' });
  const { gift, error } = cleanGiftForm(body || {});
  if (error) return Response.json({ error }, { status: 400 });
  if (!process.env.STRIPE_SECRET_KEY) return Response.json({ error: 'Checkout is not available right now. Please try again later.' }, { status: 503 });
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const session = await stripe.checkout.sessions.create(checkoutParams(gift));
    return Response.json({ url: session.url });
  } catch (e) {
    console.error('gift checkout failed:', e?.message || e);
    return Response.json({ error: 'Checkout could not start. Please try again in a minute.' }, { status: 502 });
  }
}
