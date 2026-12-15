import { planLabel } from '@/lib/plans';
import { createAdminClient } from '@/lib/supabase-admin';
import { isFreeGrant, GIFT_REMINDER_DAYS } from '@/lib/plan-access';
import { giftEndingEmail } from '@/lib/emails/gift-ending';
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

function emailFor(plan, endDate) {
  const formatted = new Date(endDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const isFixedTerm = (plan || '').toLowerCase().includes('season') || (plan || '').toLowerCase().includes('team');

  if (isFixedTerm) {
    return {
      subject: `Your ${plan} access ends ${formatted}`,
      html: `
        <p>Hey, quick heads up that your <b>${plan}</b> access on RecruitGrid ends on <b>${formatted}</b>.</p>
        <p>This plan doesn't auto-renew, so once that date passes you'll drop back to the Free plan's limits
        (10 coaches, 2 uploaded videos, and no verified camp list; film links stay unlimited).
        If you want to keep full access, head to
        <a href="https://recruitgrid.app/app">recruitgrid.app/app</a> → Plans to renew.</p>
      `,
    };
  }
  return {
    subject: `Your ${planLabel(plan) || 'Athlete Yearly'} plan renews ${formatted}`,
    html: `
      <p>Just a heads up, your <b>${planLabel(plan) || 'Athlete Yearly'}</b> plan on RecruitGrid will automatically renew on
      <b>${formatted}</b>.</p>
      <p>Nothing to do if that's what you want. If you'd rather cancel or make changes first, head to
      <a href="https://recruitgrid.app/app">recruitgrid.app/app</a> → My Info → Manage Billing.</p>
    `,
  };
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
        : emailFor(sub.plan, sub.current_period_end);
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
