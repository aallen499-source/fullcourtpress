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

  // Team plans (Dec 19 2026): the athlete didn't pay, their coach did, so
  // they hear that the team's season ends and they can ask the coach or
  // pick their own plan. The coach hears that renewing keeps the athletes.
  const lowerPlan = (plan || '').toLowerCase();
  if (lowerPlan === 'team member') {
    return {
      subject: `Your team's RecruitGrid season ends ${formatted}`,
      html: `
        <p>Hi! A quick heads up that your team's RecruitGrid plan, the one your coach set up, ends on <b>${formatted}</b>.</p>
        <p>After that your account moves to the Free plan. Everything you've added stays: your coaches, notes, film and profile.
        The Free plan holds 10 coaches and 2 uploaded videos, and camp prices, sign-up links and Coach Finder are on the paid plans.</p>
        <p>If your coach renews the team, your access carries on by itself. You can also pick your own plan any time at
        <a href="https://recruitgrid.app/app">recruitgrid.app/app</a> → Plans.</p>
      `,
    };
  }
  // School / club plan (Dec 20 2026): set up by hand and renewed by email,
  // so there is no checkout to point to.
  if (/team.*club.*school/.test(lowerPlan)) {
    return {
      subject: `Your RecruitGrid school year ends ${formatted}`,
      html: `
        <p>Hi! A quick heads up that your school's RecruitGrid plan ends on <b>${formatted}</b>. It doesn't auto-renew.</p>
        <p>After that date your athletes move to the Free plan. Everything they've added stays, and your team and invite link stay too.</p>
        <p>To renew for next year, or change how many athletes it covers, just reply to this email. When it's renewed, every athlete
        on your team carries on automatically, with nothing for them to do.</p>
      `,
    };
  }
  if (/team.*club/.test(lowerPlan)) {
    return {
      subject: `Your Team / Club season ends ${formatted}`,
      html: `
        <p>Hi! A quick heads up that your <b>Team / Club</b> plan on RecruitGrid ends on <b>${formatted}</b>. It doesn't auto-renew.</p>
        <p>After that date your athletes move to the Free plan. Everything they've added stays, and your team and invite code stay too.
        If you renew, every athlete on your team gets the new season automatically, with nothing for them to do.</p>
        <p>To renew, head to <a href="https://recruitgrid.app/app">recruitgrid.app/app</a> → Team.</p>
      `,
    };
  }
  if (isFixedTerm) {
    return {
      subject: `Your ${plan} access ends ${formatted}`,
      html: `
        <p>Hey, quick heads up that your <b>${plan}</b> access on RecruitGrid ends on <b>${formatted}</b>.</p>
        <p>This plan doesn't auto-renew, so once that date passes you'll drop back to the Free plan's limits
        (10 coaches and 2 uploaded videos; camp prices, sign-up links and Coach Finder are on the paid plans).
        Everything you've added stays. If you want to keep full access, head to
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
