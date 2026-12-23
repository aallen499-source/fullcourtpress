import { createAdminClient } from '@/lib/supabase-admin';
import { isFreeGrant, GIFT_REMINDER_DAYS } from '@/lib/plan-access';
import { giftEndingEmail } from '@/lib/emails/gift-ending';
import { planNoticeEmail } from '@/lib/emails/plan-notices';
import { upgradeToken } from '@/lib/parent-upgrade';

// Vercel Cron calls this on a schedule (see vercel.json) with an
// Authorization header matching CRON_SECRET, so nobody else can trigger it.
function isAuthorized(request) {
  // Fail closed. Interpolating an unset CRON_SECRET produced the literal
  // string "Bearer undefined", which anyone could send to authenticate — so a
  // missing env var silently opened the endpoint instead of closing it.
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return request.headers.get('authorization') === `Bearer ${secret}`;
}

async function sendReminderEmail(to, subject, html) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'RecruitGrid <notifications@recruitgrid.app>',
      reply_to: 'info@recruitgrid.app',
      to,
      subject,
      html,
    }),
  });
  if (!res.ok) {
    throw new Error(`Resend API error (${res.status}): ${await res.text()}`);
  }
}

export async function GET(request) {
  if (!isAuthorized(request)) {
    return new Response('Unauthorized', { status: 401 });
  }

  const admin = createAdminClient();
  const now = new Date();
  const soon = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const { data: subs, error } = await admin
    .from('subscriptions')
    .select('user_id, plan, status, current_period_end')
    .eq('status', 'active')
    .is('reminder_sent_at', null)
    .not('current_period_end', 'is', null)
    .lte('current_period_end', soon.toISOString())
    .gte('current_period_end', now.toISOString());

  if (error) {
    return new Response(`Query failed: ${error.message}`, { status: 500 });
  }

  const results = [];
  for (const sub of subs || []) {
    try {
      // A two-week gift gets its heads-up closer to the end (lib/plan-access.js);
      // a week's notice would arrive halfway through it.
      // A teammate invite's two weeks get the same heads-up as a gift.
      const gift = isFreeGrant(sub.plan);
      if (gift && new Date(sub.current_period_end) - now > GIFT_REMINDER_DAYS * 24 * 60 * 60 * 1000) continue;
      const { data: profile } = await admin.from('profiles').select('login_email, name, role, created_at').eq('id', sub.user_id).maybeSingle();
      if (!profile?.login_email) {
        results.push({ user_id: sub.user_id, skipped: 'no login_email on file' });
        continue;
      }
      const { subject, html } = gift
        ? giftEndingEmail({
            firstName: String(profile.name || '').trim().split(/\s+/)[0],
            parent: profile.role === 'parent',
            endsOn: sub.current_period_end,
            upgradeUrl: `https://recruitgrid.app/upgrade?t=${upgradeToken(sub.user_id)}`,
            // Accounts made before Nov 11 2026 keep Coach Finder free (GRANDFATHER_BEFORE
            // in lib/coach-finder.js, not imported here because it pulls in the
            // whole college list).
            keepsFinder: Date.parse(profile.created_at) < Date.parse('2026-11-11T00:00:00Z'),
          })
        : planNoticeEmail(sub.plan, sub.current_period_end);
      await sendReminderEmail(profile.login_email, subject, html);
      await admin.from('subscriptions').update({ reminder_sent_at: new Date().toISOString() }).eq('user_id', sub.user_id);
      results.push({ user_id: sub.user_id, sent: true });
    } catch (err) {
      results.push({ user_id: sub.user_id, error: err.message });
    }
  }

  return new Response(JSON.stringify({ checked: subs?.length || 0, results }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}
