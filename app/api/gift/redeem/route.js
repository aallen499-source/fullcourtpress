import Stripe from 'stripe';
import { createClient } from '@/lib/supabase-server';
import { createAdminClient } from '@/lib/supabase-admin';
import { redeemGift } from '@/lib/season-gift';

// Starts a Season Pass gift on the signed-in account (Dec 2026).
export async function POST(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Sign in first.' }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;
  const out = await redeemGift(createAdminClient(), { code: body?.code, userId: user.id, stripe });
  if (out.error) return Response.json({ error: out.error }, { status: out.status || 400 });
  return Response.json({ ok: true, as: out.as, end: out.end || null, already: Boolean(out.already) });
}
