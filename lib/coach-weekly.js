import { createHmac, timingSafeEqual } from 'node:crypto';
import { teamOverview } from '@/lib/team-progress';
import { sendEmail } from '@/lib/parent-weekly';
import { coachWeeklyEmail } from '@/lib/emails/coach-weekly';

// The Sunday team email to a club coach (Dec 19 2026, supabase/94). Counts
// only, from athletes who share their progress (lib/team-progress.js), the
// same numbers the coach sees on the Team tab. Sent by
// /api/cron/coach-weekly on Sundays to every team whose coach has an
// active Team / Club plan, at least one athlete and the email turned on
// (teams.weekly_email). teams.weekly_sent_at stops a second send the same
// weekend. One click in the footer turns it off (stopToken).

const SITE = 'https://recruitgrid.app';
export const MIN_GAP_MS = 5 * 86400000;

const secret = () => {
  const s = process.env.SESSION_SECRET;
  if (!s) throw new Error('SESSION_SECRET is not set');
  return s;
};
const mac = (teamId) => createHmac('sha256', secret()).update(`coach-weekly-stop:${teamId}`).digest('base64url').slice(0, 32);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function stopToken(teamId) {
  return `${teamId}.${mac(teamId)}`;
}

export function verifyStopToken(token) {
  const [id, sig] = String(token || '').split('.');
  if (!UUID.test(id || '') || !sig) return null;
  const expected = mac(id);
  if (sig.length !== expected.length) return null;
  return timingSafeEqual(Buffer.from(sig), Buffer.from(expected)) ? id : null;
}

/** What goes in one team's email. Pure apart from the overview it is given. */
export function composeCoachWeekly(team, overview) {
  const shared = overview.members.filter((m) => m.shared);
  const first = (n) => String(n || '').trim() || 'An athlete';
  const good = shared.filter((m) => m.note?.tone === 'go').map((m) => `${first(m.name)}: ${m.note.text.toLowerCase()}`);
  const nudge = shared
    .filter((m) => m.note?.tone === 'nudge')
    .map((m) => {
      const t = m.note.text;
      if (t === 'No emails yet') return `${first(m.name)} hasn’t emailed a college coach yet`;
      return `${first(m.name)} has been quiet for ${t.replace('Quiet ', '')}`;
    });
  return {
    teamName: team.name,
    athletes: overview.members.length,
    sharing: shared.length,
    notSharing: overview.members.length - shared.length,
    week: overview.totals.week,
    good,
    nudge,
  };
}

export async function sendCoachWeekly(admin, team, now = Date.now()) {
  const overview = await teamOverview(admin, team.id, now);
  if (!overview.members.length) return { sent: false, reason: 'no athletes' };
  const { data: u } = await admin.auth.admin.getUserById(team.owner_id);
  const to = u?.user?.email;
  if (!to) return { sent: false, reason: 'no email' };
  const w = composeCoachWeekly(team, overview);
  const stopUrl = `${SITE}/api/team/weekly-stop?t=${stopToken(team.id)}`;
  const { subject, html } = coachWeeklyEmail(w, { teamUrl: `${SITE}/app`, stopUrl });
  await sendEmail({ to, subject, html, headers: { 'List-Unsubscribe': `<${stopUrl}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } });
  return { sent: true };
}
