import { createAdminClient } from '@/lib/supabase-admin';
import { deliverDueGifts, sendGiftEmail } from '@/lib/season-gift';
import { giftEmails } from '@/lib/emails/season-gift';

// Season Pass gifts (Dec 2026): run by the daily cron at 6 AM Pacific. Sends
// every emailed gift whose day has come, and any buyer note that failed when
// the gift was bought.

function isAuthorized(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return request.headers.get('authorization') === `Bearer ${secret}`;
}

export async function GET(request) {
  if (!isAuthorized(request)) return new Response('Unauthorized', { status: 401 });
  const out = await deliverDueGifts(createAdminClient(), { send: sendGiftEmail, emails: giftEmails });
  return Response.json(out);
}
