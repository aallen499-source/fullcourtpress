// One cron to run every scheduled email job in sequence.
//
// Why this exists: Vercel's Hobby plan caps a project at 2 cron jobs, and we
// have more scheduled jobs than that (subscription reminders, the signups
// digest, camp reminders, and the weekly newsletter). Rather than pay for Pro
// to schedule them, one cron hits this endpoint and it fans out to each route
// handler in turn. Jobs that aren't due — the newsletter on six days out of
// seven — decide that for themselves and return a no-op.
//
// The routes are left exactly as they were — still independently
// callable, still doing their own auth. This dispatcher just invokes each
// GET(request) with the same request, so the CRON_SECRET header Vercel sends
// reaches each one. Each job is wrapped so one failure can't abort the others:
// a bad address in camp reminders must not stop the subscription reminders.

import { GET as subscriptionReminders } from '@/app/api/cron/subscription-reminders/route';
import { GET as dailyDigest } from '@/app/api/cron/daily-digest/route';
import { GET as campReminders } from '@/app/api/cron/camp-reminders/route';
import { GET as newsletter } from '@/app/api/cron/newsletter/route';
import { GET as parentWeekly } from '@/app/api/cron/parent-weekly/route';
import { GET as coachWeekly } from '@/app/api/cron/coach-weekly/route';
import { GET as nextSteps } from '@/app/api/cron/next-steps/route';
import { GET as setupNudges } from '@/app/api/cron/setup-nudges/route';
import { GET as firstEmail } from '@/app/api/cron/first-email/route';
import { GET as challenge } from '@/app/api/cron/challenge/route';
import { GET as signupReminder } from '@/app/api/cron/signup-reminder/route';
import { GET as indexNow } from '@/app/api/cron/indexnow/route';
import { GET as campAlerts } from '@/app/api/cron/camp-alerts/route';
import { GET as seasonGifts } from '@/app/api/cron/season-gifts/route';
import { GET as referrals } from '@/app/api/cron/referrals/route';
import { GET as planTips } from '@/app/api/cron/plan-tips/route';
import { GET as freeLimit } from '@/app/api/cron/free-limit/route';
import { createAdminClient } from '@/lib/supabase-admin';
import { youngPause } from '@/lib/young-pause';

function isAuthorized(request) {
  // Fail closed — an unset CRON_SECRET would otherwise make "Bearer undefined"
  // a valid credential. Same guard the individual routes use.
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return request.headers.get('authorization') === `Bearer ${secret}`;
}

export async function GET(request) {
  if (!isAuthorized(request)) {
    return new Response('Unauthorized', { status: 401 });
  }

  const jobs = [
    // Before anything that sends email: accounts below freshman year get none
    // until August 1 before 9th grade (lib/young-pause.js).
    ['youngPause', async () => {
      const done = await youngPause(createAdminClient());
      return Response.json(done, { status: done.failed ? 500 : 200 });
    }],
    // First: a Season Pass gift someone picked a day for (lib/season-gift.js),
    // often December 25, should be waiting when the athlete wakes up.
    ['seasonGifts', seasonGifts],
    // Teammate invites whose new athlete has since added a school
    // (lib/referrals.js); the app usually does this the moment it happens.
    ['referrals', referrals],
    ['subscriptionReminders', subscriptionReminders],
    ['dailyDigest', dailyDigest],
    ['campReminders', campReminders],
    // Weekly, not daily: the route no-ops on six days out of seven. Running it
    // from here rather than as its own Vercel cron leaves the Hobby plan's
    // second slot free.
    ['newsletter', newsletter],
    // Sundays only; the route no-ops the rest of the week.
    ['parentWeekly', parentWeekly],
    // Sundays only: the club coach's team email (lib/coach-weekly.js).
    ['coachWeekly', coachWeekly],
    ['nextSteps', nextSteps],
    ['setupNudges', setupNudges],
    // Published but hasn't written to anybody — the wall after publishing.
    ['firstEmail', firstEmail],
    // Last, so the two nudges above have already skipped anyone mid-week.
    ['challenge', challenge],
    // A week after someone pays: the paid tools they haven't tried (supabase/89).
    ['planTips', planTips],
    // A Free list that just reached 10 coaches: one heads-up with the plans (supabase/90).
    ['freeLimit', freeLimit],
    // Reaches people the four jobs above cannot: unconfirmed signups, who have
    // no profiles row and are therefore invisible to everything that selects
    // from it. Sends one link, once (supabase/73).
    ['signupReminder', signupReminder],
    // Camp alerts for visitors without an account (lib/camp-alerts.js): only
    // sends when a new camp is posted for someone's sport and state.
    ['campAlerts', campAlerts],
    // New sitemap pages to Bing via IndexNow (lib/indexnow.js). Sends
    // nothing to anyone's inbox; last so it can never delay an email.
    ['indexNow', indexNow],
    // health USED to run here, last in the fan-out, and that was the flaw.
    // A watchdog inside the process it watches can report anything except the
    // one failure that matters most — the process not running. If this cron
    // stopped firing, the check stopped with it, and a dead cron and a quiet
    // day looked identical from the outside. It has its own Vercel schedule
    // now (vercel.json), six hours later, and reads the heartbeat written at
    // the bottom of this function to decide whether this job still runs.
  ];

  const results = {};
  const summary = [];
  for (const [name, run] of jobs) {
    try {
      const res = await run(request);
      const body = await res.json().catch(() => null);
      results[name] = { status: res.status, body };
      // One short human-readable clause per job. `sent` is the field the two
      // reminder jobs return; the digest reports differently, so fall back to
      // the status. This is what shows in Vercel's log "Messages" column, so
      // a glance at the daily run tells you what happened without opening
      // anything or checking an inbox.
      // For the reminder jobs, log the whole breakdown — sent, why others were
      // skipped, and any send failures — so a run that sends nothing explains
      // itself instead of just reading "sent 0".
      if (body && typeof body.sent === 'number') {
        summary.push(`${name}: ${JSON.stringify(body)}`);
      } else {
        summary.push(`${name}: status ${res.status}`);
      }
    } catch (err) {
      results[name] = { error: String(err?.message || err) };
      summary.push(`${name}: ERROR ${err?.message || err}`);
    }
  }

  // console.log because this runs unattended — the line lands in Vercel's
  // function logs, which is the only place anyone sees a cron's output.
  console.log(`[cron/daily] ${summary.join(' | ')}`);

  // Heartbeat (supabase/69). The health check runs on its own Vercel schedule
  // now, and this row is the only way it can tell that THIS job is still
  // running — a cron that has stopped firing produces no error anywhere, just
  // silence that looks like a quiet day.
  //
  // Wrapped and ignored on failure on purpose. This is monitoring; it must
  // never be the reason an email run reports a failure, and the table may not
  // exist yet if the code deploys before the migration is run.
  try {
    const failed = Object.entries(results)
      .filter(([, r]) => r.error || (r.status && r.status >= 400))
      .map(([name]) => name);
    await createAdminClient().from('cron_runs').upsert({
      job: 'daily',
      last_run_at: new Date().toISOString(),
      last_status: failed.length ? 'partial' : 'ok',
      detail: { summary, failed },
    }, { onConflict: 'job' });
  } catch (err) {
    console.error(`[cron/daily] heartbeat not recorded: ${err?.message || err}`);
  }

  // The morning list check (lib/list-notes.js, added 2026-12-08) runs as its
  // own request, after everything above and the heartbeat, so a slow Claude
  // call can never hold up the emails or make this job look dead. It only
  // drafts notes for /outreach; nothing is sent. The wait is capped: if this
  // function is stopped first, that request carries on by itself.
  try {
    const origin = process.env.VERCEL_ENV === 'production' ? 'https://recruitgrid.app' : new URL(request.url).origin;
    const listNotes = await Promise.race([
      fetch(`${origin}/api/cron/list-notes`, {
        headers: { authorization: request.headers.get('authorization') || '' },
      }).then(async (r) => `status ${r.status} ${JSON.stringify(await r.json().catch(() => null))}`),
      new Promise((resolve) => setTimeout(() => resolve('still running'), 50000)),
    ]);
    console.log(`[cron/daily] listNotes: ${listNotes}`);
    results.listNotes = listNotes;
  } catch (err) {
    console.error(`[cron/daily] listNotes not started: ${err?.message || err}`);
  }

  return Response.json({ ran: new Date().toISOString(), results });
}
