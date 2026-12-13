import { createAdminClient } from '@/lib/supabase-admin';
import { hasPaidAccess } from '@/lib/plan-access';
import { PLANS } from '@/lib/plans';
import { FREE_COACH_LIMIT } from '@/lib/outreach';
import { challengeEmail } from '@/lib/emails/challenge';
import { ymdIn } from '@/lib/monthly-checklist';

// The 7-day challenge, one email a morning (supabase/67).
//
// Day 1 goes the morning after the account is created, then one a day until
// day 7. Each day is sent at most once, and each is checked against what the
// account has actually done so the email can say "already done" instead of
// asking for something that happened last month.
//
// Enrolment is by trigger on profile INSERT, so only accounts created after
// supabase/67 ran are in it — nobody who signed up before is retro-blasted.
// To invite an existing account, set challenge_started_at by hand; the header
// comment in the migration has the statement.
//
// Runs from the daily cron, after the two nudge jobs, which both skip anyone
// mid-challenge so nobody gets two emails about the same task.

const TZ = 'America/Los_Angeles';
const SITE = 'https://recruitgrid.app';
const LAST_DAY = 7;

const dayPlus = (ts, days) => {
  const [y, m, d] = ymdIn(new Date(ts), TZ).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
};

function isAuthorized(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return request.headers.get('authorization') === `Bearer ${secret}`;
}

async function authEmails(admin) {
  const byId = new Map();
  for (let page = 1; page < 50; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) break;
    for (const u of data?.users || []) if (u.email) byId.set(u.id, u.email);
    if (!data?.users?.length || data.users.length < 1000) break;
  }
  return byId;
}

// What counts as "done" for each day. Deliberately generous: someone who did
// the work outside RecruitGrid and recorded it here should not be nagged.
const isDone = (day, stats) => {
  if (day === 1) return stats.published;
  if (day === 2) return stats.schools >= 10;
  if (day === 3) return stats.addresses >= 3;
  if (day === 4) return stats.questionnaires >= 3;
  if (day === 5) return stats.emailed >= 1;
  if (day === 6) return stats.nextSteps >= 1;
  return false; // day 7 is a summary. There is nothing to have done early
};

export async function GET(request) {
  if (!isAuthorized(request)) return new Response('Unauthorized', { status: 401 });

  const admin = createAdminClient();
  const today = ymdIn(new Date(), TZ);

  const { data: rows, error } = await admin
    .from('profiles')
    .select('id, name, role, public_published, challenge_started_at, challenge_day, email_challenge, unsubscribe_token, setup_nudge1_at')
    .not('challenge_started_at', 'is', null)
    .lt('challenge_day', LAST_DAY);
  if (error) return Response.json({ error: error.message }, { status: 500 });

  const due = [];
  for (const p of rows || []) {
    if (p.role === 'coach' || p.email_challenge === false) continue;
    const nextDay = (p.challenge_day || 0) + 1;
    // Day N is due N days after the start date, so day 1 lands the morning
    // after signup and nobody gets two days in one morning.
    if (today >= dayPlus(p.challenge_started_at, nextDay)) due.push({ p, day: nextDay });
  }
  if (!due.length) return Response.json({ sent: 0, reason: 'nobody due' });

  const ids = due.map(({ p }) => p.id);
  // Questionnaires are the 📋 on roster rows (coaches.questionnaire_submitted_at).
  // Until 2026-12-12 this counted questionnaire_submissions, which is links
  // sent in for the shared finder, so day 4 never showed as done.
  const [{ data: coachRows }, { data: subRows }] = await Promise.all([
    admin.from('coaches').select('user_id, email, last_emailed_at, status, next_step_on, questionnaire_submitted_at').in('user_id', ids),
    admin.from('subscriptions').select('user_id, plan, status, current_period_end').in('user_id', ids),
  ]);
  const seasonPrice = PLANS.find((x) => x.id === 'season')?.price || '';

  const statsFor = (id, published) => {
    const mine = (coachRows || []).filter((c) => c.user_id === id);
    return {
      published: !!published,
      schools: mine.length,
      addresses: mine.filter((c) => (c.email || '').trim()).length,
      questionnaires: mine.filter((c) => c.questionnaire_submitted_at).length,
      emailed: mine.filter((c) => c.last_emailed_at || (c.status && c.status !== 'not_contacted')).length,
      nextSteps: mine.filter((c) => c.next_step_on).length,
    };
  };

  const emails = await authEmails(admin);
  let sent = 0;
  const failures = [];

  for (const { p, day } of due) {
    const to = emails.get(p.id);
    if (!to) {
      // Not a bare `continue`. A due email vanishing without a trace is how
      // this job could return sent:0 with an empty failures list and read as
      // complete success — the same shape as a run where nobody was due.
      // Recorded as a failure because that is what it is: we owed somebody an
      // email and did not send it.
      failures.push({ user: p.id, error: 'no address in auth.users: nothing sent' });
      continue;
    }
    const stats = statsFor(p.id, p.public_published);
    // Nothing started by day 3 (no profile, no school, no questionnaire):
    // day 3 is the last one. Four more mornings of tasks for someone who
    // signed in once and left is what makes a family feel nagged. The setup
    // reminder is marked sent too, so the only email after this is the one
    // gentle check-in four weeks later (setup-nudges). Added 2026-12-10.
    const quietStop = day === 3 && !stats.published && stats.schools === 0 && stats.questionnaires === 0;
    // Day 7 only, Free plan only, and only for a family that did the week's
    // work. Nobody who did nothing is ever shown a price (2026-12-11).
    const earned = day === 7 && stats.published && stats.schools >= 3 && stats.emailed >= 1;
    const onFree = !hasPaidAccess((subRows || []).find((x) => x.user_id === p.id));
    const { subject, html } = challengeEmail({
      last: quietStop,
      upgrade: earned && onFree && seasonPrice ? { price: seasonPrice, limit: FREE_COACH_LIMIT } : null,
      parent: p.role === 'parent',
      day,
      done: isDone(day, stats),
      firstName: String(p.name || '').trim().split(/\s+/)[0] || '',
      stats,
      unsubscribeUrl: `${SITE}/unsubscribe?t=${p.unsubscribe_token}&type=challenge`,
    });

    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: 'Angela at RecruitGrid <notifications@recruitgrid.app>',
          reply_to: 'info@recruitgrid.app',
          to,
          subject,
          html,
          headers: {
            'List-Unsubscribe': `<${SITE}/api/unsubscribe?t=${p.unsubscribe_token}&type=challenge>`,
            'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
          },
        }),
      });
      if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 200)}`);
      await admin
        .from('profiles')
        .update({
          challenge_day: quietStop ? LAST_DAY : day,
          challenge_day_sent_at: new Date().toISOString(),
          ...(quietStop && !p.setup_nudge1_at ? { setup_nudge1_at: new Date().toISOString() } : {}),
        })
        .eq('id', p.id);
      sent++;
    } catch (e) {
      failures.push({ user: p.id, day, error: String(e.message || e) });
    }
  }

  return Response.json({ sent, due: due.length, failures });
}
