import Stripe from 'stripe';
import { createAdminClient } from '@/lib/supabase-admin';
import { rewardIfReady } from '@/lib/referrals';
import { inviteNotifier } from '@/lib/referral-notify';

// Teammate invites (Dec 2026): run by the daily cron. The app rewards an
// invite the moment the new athlete adds a school; this catches the ones it
// missed (a school added from another device, a failed call).

function isAuthorized(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return request.headers.get('authorization') === `Bearer ${secret}`;
}

export async function GET(request) {
  if (!isAuthorized(request)) return new Response('Unauthorized', { status: 401 });
  const admin = createAdminClient();
  // Invites older than 60 days without a school are left alone.
  const since = new Date(Date.now() - 60 * 86400000).toISOString();
  const { data, error } = await admin.from('referrals').select('*').is('rewarded_at', null).gte('created_at', since).limit(200);
  if (error) return Response.json({ rewarded: 0, reason: error.message });
  const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;
  const notify = inviteNotifier(admin);
  let rewarded = 0;
  for (const ref of data || []) if ((await rewardIfReady(admin, ref, { stripe, notify })).rewarded) rewarded++;
  return Response.json({ pending: data?.length || 0, rewarded });
}
