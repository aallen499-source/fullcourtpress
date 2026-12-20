import { createAdminClient } from '@/lib/supabase-admin';
import { sendCoachWeekly, MIN_GAP_MS } from '@/lib/coach-weekly';

// The Sunday team email to club coaches (lib/coach-weekly.js). Called every
// day by /api/cron/daily and a no-op except on Sunday. Only teams whose
// coach has an active Team / Club plan and the email turned on.

function isAuthorized(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return request.headers.get('authorization') === `Bearer ${secret}`;
}

export async function GET(request) {
  if (!isAuthorized(request)) return new Response('Unauthorized', { status: 401 });
  const now = new Date();
  const forced = new URL(request.url).searchParams.get('force') === '1';
  if (!forced && now.getUTCDay() !== 0) return Response.json({ sent: 0, reason: 'not send day' });

  const admin = createAdminClient();
  const { data: teams, error } = await admin.from('teams').select('id, name, owner_id, weekly_email, weekly_sent_at').eq('weekly_email', true);
  if (error) return Response.json({ error: error.message }, { status: 500 });

  let sent = 0;
  const skipped = { noPlan: 0, alreadySent: 0, noAthletes: 0, noEmail: 0 };
  const failures = [];
  for (const team of teams || []) {
    if (team.weekly_sent_at && now.getTime() - new Date(team.weekly_sent_at).getTime() < MIN_GAP_MS) { skipped.alreadySent++; continue; }
    const { data: sub } = await admin.from('subscriptions').select('plan, status, current_period_end').eq('user_id', team.owner_id).maybeSingle();
    const active = sub && sub.status === 'active' && /team.*club/i.test(sub.plan || '') && (!sub.current_period_end || new Date(sub.current_period_end) > now);
    if (!active) { skipped.noPlan++; continue; }
    try {
      const r = await sendCoachWeekly(admin, team, now.getTime());
      if (!r.sent) { if (r.reason === 'no athletes') skipped.noAthletes++; else skipped.noEmail++; continue; }
      await admin.from('teams').update({ weekly_sent_at: now.toISOString() }).eq('id', team.id);
      sent++;
    } catch (e) {
      failures.push({ team: team.id, error: String(e.message || e) });
    }
  }
  return Response.json({ sent, skipped, failures });
}
