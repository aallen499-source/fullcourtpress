// One "getting the most from your plan" email, a week after someone pays
// (supabase/89, 2026-12-11). Run from the daily cron.
//
// Only real payers (not gifts or teammate invites, which get Angela's own
// check-ins) and never coach accounts. Lists only the tools not tried yet:
//   Coach Finder  no coach added since the plan started (Coach Finder use isn't
//                 logged on its own; adding coaches is what it is for)
//   camps         no camp saved on the Camps tab
//   clips         no film with a share link
// Nothing untried means nothing to say: marked sent, no email.
import { planLabel } from '@/lib/plans';
import { createAdminClient } from '@/lib/supabase-admin';
import { hasPaidPlan, isFixedTerm } from '@/lib/plan-access';
import { planTipsEmail } from '@/lib/emails/plan-tips';

const SITE = 'https://recruitgrid.app';
const WAIT_DAYS = 7;
// A plan bought long ago that somehow has no mark yet is not "a week in".
const LATEST_DAYS = 21;
const DAY = 86400000;

function isAuthorized(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return request.headers.get('authorization') === `Bearer ${secret}`;
}

export async function GET(request) {
  if (!isAuthorized(request)) return new Response('Unauthorized', { status: 401 });
  const admin = createAdminClient();
  const now = Date.now();

  const { data: rows, error } = await admin
    .from('profiles')
    .select('id, name, role, paid_started_at, plan_tips_sent_at, email_product_updates')
    .not('paid_started_at', 'is', null)
    .is('plan_tips_sent_at', null);
  if (error) return Response.json({ error: error.message }, { status: 500 });

  const due = (rows || []).filter((p) => {
    const age = now - Date.parse(p.paid_started_at);
    return p.role !== 'coach' && p.email_product_updates !== false && age >= WAIT_DAYS * DAY && age < LATEST_DAYS * DAY;
  });
  if (!due.length) return Response.json({ sent: 0, reason: 'nobody due' });

  let sent = 0;
  const skipped = [];
  const failures = [];
  for (const p of due) {
    const [{ data: sub }, { data: coaches }, { count: campCount }, { data: film }, { data: authRes }] = await Promise.all([
      admin.from('subscriptions').select('plan, status, current_period_end').eq('user_id', p.id).maybeSingle(),
      admin.from('coaches').select('created_at').eq('user_id', p.id),
      admin.from('user_camps').select('id', { count: 'exact', head: true }).eq('user_id', p.id),
      admin.from('film').select('share_id').eq('user_id', p.id),
      admin.auth.admin.getUserById(p.id),
    ]);
    const mark = () => admin.from('profiles').update({ plan_tips_sent_at: new Date().toISOString() }).eq('id', p.id);
    if (!hasPaidPlan(sub, now)) {
      await mark();
      skipped.push({ user: p.id, why: 'no paid plan now' });
      continue;
    }
    const unused = [];
    if (!(coaches || []).some((c) => Date.parse(c.created_at) >= Date.parse(p.paid_started_at))) unused.push('coachFinder');
    if (!campCount) unused.push('camps');
    if (!(film || []).some((f) => f.share_id)) unused.push('clips');
    if (!unused.length) {
      await mark();
      skipped.push({ user: p.id, why: 'tried everything' });
      continue;
    }
    const to = authRes?.user?.email;
    if (!to) {
      failures.push({ user: p.id, error: 'no address in auth.users: nothing sent' });
      continue;
    }
    const { subject, html } = planTipsEmail({
      firstName: String(p.name || '').trim().split(/\s+/)[0] || '',
      parent: p.role === 'parent',
      planName: planLabel(sub.plan) || 'plan',
      endsOn: isFixedTerm(sub.plan) && sub.current_period_end ? String(sub.current_period_end).slice(0, 10) : '',
      unused,
    });
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `plan-tips-${p.id}-${p.paid_started_at}` },
        body: JSON.stringify({ from: 'Angela at RecruitGrid <notifications@recruitgrid.app>', reply_to: 'info@recruitgrid.app', to, subject, html }),
      });
      if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 200)}`);
      await mark();
      sent++;
    } catch (e) {
      failures.push({ user: p.id, error: String(e.message || e) });
    }
  }
  return Response.json({ sent, due: due.length, skipped, failures, site: SITE });
}
