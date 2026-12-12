// One email when a Free list reaches 10 coaches (supabase/90, 2026-12-11).
// Run from the daily cron.
//
// Only lists that reached the limit in the last week, so nobody who sat at 10
// for months is suddenly written to. Never to paid, gifted or coach accounts,
// Angela's own or family accounts, anyone who turned off product emails, or
// anyone she already sent an "At the wall" note in the last 60 days. In the
// other direction, /outreach "At the wall" skips anyone who got this email.
import { createAdminClient } from '@/lib/supabase-admin';
import { hasPaidAccess } from '@/lib/plan-access';
import { PLANS } from '@/lib/plans';
import { FREE_COACH_LIMIT } from '@/lib/outreach';
import { familyCheck } from '@/lib/list-check';
import { all } from '@/lib/list-notes';
import { freeLimitEmail } from '@/lib/emails/free-limit';

const DAY = 86400000;
const RECENT_DAYS = 7;
const WALL_NOTE_DAYS = 60;

function isAuthorized(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return request.headers.get('authorization') === `Bearer ${secret}`;
}

export async function GET(request) {
  if (!isAuthorized(request)) return new Response('Unauthorized', { status: 401 });
  const admin = createAdminClient();
  const now = Date.now();
  const price = (id) => PLANS.find((p) => p.id === id)?.price || '';
  const prices = { season: price('season'), monthly: price('monthly'), annual: price('annual') };
  if (!prices.season || !prices.monthly || !prices.annual) return Response.json({ error: 'plan prices missing' }, { status: 500 });

  let profiles, coaches, subs, wallNotes;
  try {
    // all() reads page by page: a plain select stops at 1,000 rows.
    [profiles, coaches, subs, wallNotes] = await Promise.all([
      all(() => admin.from('profiles').select('id, name, role, is_owner, login_email, parent_email, parent_confirmed_email, email_product_updates, free_limit_email_at')),
      all(() => admin.from('coaches').select('user_id, created_at')),
      all(() => admin.from('subscriptions').select('user_id, plan, status, current_period_end')),
      all(() => admin.from('outreach_sends').select('user_id, sent_at').eq('kind', 'wall')),
    ]);
  } catch (e) {
    return Response.json({ error: String(e.message || e) }, { status: 500 });
  }

  const byUser = new Map();
  for (const c of coaches || []) {
    if (!byUser.has(c.user_id)) byUser.set(c.user_id, []);
    byUser.get(c.user_id).push(c.created_at);
  }
  for (const list of byUser.values()) list.sort((a, b) => Date.parse(a) - Date.parse(b));
  const isFamily = familyCheck(profiles || []);
  const wroteWall = new Set((wallNotes || []).filter((w) => now - Date.parse(w.sent_at) < WALL_NOTE_DAYS * DAY).map((w) => w.user_id));

  const due = (profiles || []).filter((p) => {
    if (p.free_limit_email_at || p.is_owner || p.role === 'coach' || isFamily(p)) return false;
    if (p.email_product_updates === false || wroteWall.has(p.id)) return false;
    const added = byUser.get(p.id) || [];
    if (added.length < FREE_COACH_LIMIT) return false;
    if (hasPaidAccess((subs || []).find((s) => s.user_id === p.id), now)) return false;
    // When the list reached the limit: the 10th coach still on it.
    const reached = Date.parse(added[FREE_COACH_LIMIT - 1]);
    return now - reached < RECENT_DAYS * DAY;
  });
  if (!due.length) return Response.json({ sent: 0, reason: 'nobody due' });

  let sent = 0;
  const failures = [];
  for (const p of due) {
    const { data: authRes } = await admin.auth.admin.getUserById(p.id);
    const to = authRes?.user?.email;
    if (!to) {
      failures.push({ user: p.id, error: 'no address in auth.users: nothing sent' });
      continue;
    }
    const { subject, html } = freeLimitEmail({
      firstName: String(p.name || '').trim().split(/\s+/)[0] || '',
      parent: p.role === 'parent',
      limit: FREE_COACH_LIMIT,
      prices,
    });
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `free-limit-${p.id}` },
        body: JSON.stringify({ from: 'Angela at RecruitGrid <notifications@recruitgrid.app>', reply_to: 'info@recruitgrid.app', to, subject, html }),
      });
      if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 200)}`);
      await admin.from('profiles').update({ free_limit_email_at: new Date().toISOString() }).eq('id', p.id);
      sent++;
    } catch (e) {
      failures.push({ user: p.id, error: String(e.message || e) });
    }
  }
  return Response.json({ sent, due: due.length, failures });
}
