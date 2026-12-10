import { createAdminClient } from '@/lib/supabase-admin';
import { campAlertEmail } from '@/lib/emails/camp-alert';
import { isListable } from '@/lib/showcases';
import { sportKey } from '@/lib/camp-directory';
import {
  alertWhat, campPageUrl, unsubscribeUrl, sendEmail, MIN_DAYS_BETWEEN,
} from '@/lib/camp-alerts';

// Camp alerts (Dec 10 2026): run by the daily cron. For every confirmed alert,
// the camps for its sport and state verified since it last heard from us (or
// since it was confirmed), not yet happened. Nothing new, no email. At most one
// email per alert every MIN_DAYS_BETWEEN days, so a big Sunday data check
// arrives as one email, not several.

function isAuthorized(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return request.headers.get('authorization') === `Bearer ${secret}`;
}

// Stays well under Resend's daily cap with the other daily emails.
const MAX_PER_RUN = 60;
const MAX_CAMPS_IN_EMAIL = 8;

export async function GET(request) {
  if (!isAuthorized(request)) return new Response('Unauthorized', { status: 401 });

  const admin = createAdminClient();
  const now = new Date();
  const today = now.toISOString().slice(0, 10);

  const { data: alerts, error } = await admin
    .from('camp_alerts')
    .select('id, email, sport, state, token, confirmed_at, last_sent_at')
    .not('confirmed_at', 'is', null)
    .is('unsubscribed_at', null);
  // Before supabase/84 is run the table doesn't exist; that's not a failure.
  if (error) return Response.json({ sent: 0, reason: error.message });
  if (!alerts?.length) return Response.json({ sent: 0, reason: 'no alerts' });

  const lookback = new Date(now.getTime() - 45 * 86400000).toISOString();
  const { data: camps } = await admin
    .from('camps')
    .select('school, camp_name, date, city, state, cost, source_url, sport, verified_at, type, attending_programs')
    .gte('verified_at', lookback)
    .gte('date', today)
    .order('date')
    .limit(1000);
  const listable = (camps || []).filter(isListable);

  let sent = 0;
  let quiet = 0;
  const failures = [];
  for (const a of alerts) {
    if (sent >= MAX_PER_RUN) break;
    if (a.last_sent_at && now - new Date(a.last_sent_at) < MIN_DAYS_BETWEEN * 86400000) { quiet++; continue; }
    const since = Math.max(...[a.last_sent_at, a.confirmed_at].filter(Boolean).map((t) => new Date(t).getTime()));
    const fresh = listable
      .filter((c) => c.state === a.state && sportKey(c.sport) === a.sport && new Date(c.verified_at).getTime() > since)
      .slice(0, MAX_CAMPS_IN_EMAIL);
    if (!fresh.length) { quiet++; continue; }

    const { subject, html } = campAlertEmail({
      what: alertWhat(a.sport, a.state),
      camps: fresh,
      pageUrl: campPageUrl(a.sport, a.state),
      unsubscribeUrl: unsubscribeUrl(a.token),
    });
    try {
      await sendEmail({ to: a.email, subject, html, unsubscribe: unsubscribeUrl(a.token) });
      await admin.from('camp_alerts').update({ last_sent_at: now.toISOString() }).eq('id', a.id);
      sent++;
    } catch (e) {
      failures.push({ alert: a.id, error: String(e.message || e).slice(0, 200) });
    }
  }

  return Response.json({ sent, quiet, alerts: alerts.length, failures });
}
