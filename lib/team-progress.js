// A club coach's view of their team (Dec 19 2026, supabase/94).
//
// COUNTS ONLY. For athletes who turned on "Share my progress with my coach"
// (profiles.team_share_progress) this reads their roster, sends and camps
// with the service role and returns numbers: schools on the list, coaches
// emailed, replies, camps, and what happened this week. It never returns a
// school, a coach, an email, a note or film. Athletes who don't share come
// back with shared: false and no numbers at all.
//
// Used by /api/team (the coach's Team tab) and the Sunday team email
// (lib/coach-weekly.js). No Next imports, so a script can load it.

const DAY = 86400000;
export const EMAILED = ['contacted', 'followup', 'responded', 'committed'];
export const REPLIED = ['responded', 'committed'];
export const QUIET_DAYS = 14;

const t = (d) => (d ? new Date(d).getTime() : 0);

/** One athlete's numbers from their own rows. Pure, so it can be tested. */
export function athleteNumbers({ coaches = [], camps = [] }, now = Date.now()) {
  const weekAgo = now - 7 * DAY;
  const emailed = coaches.filter((c) => EMAILED.includes(c.status) || c.last_emailed_at).length;
  const replies = coaches.filter((c) => REPLIED.includes(c.status)).length;
  const week = {
    emailed: coaches.filter((c) => t(c.last_emailed_at) >= weekAgo).length,
    replies: coaches.filter((c) => REPLIED.includes(c.status) && t(c.status_changed_at) >= weekAgo).length,
    questionnaires: coaches.filter((c) => t(c.questionnaire_submitted_at) >= weekAgo).length,
    schools: coaches.filter((c) => t(c.created_at) >= weekAgo).length,
    camps: camps.filter((c) => t(c.created_at) >= weekAgo).length,
  };
  const lastActive = Math.max(
    0,
    ...coaches.map((c) => Math.max(t(c.created_at), t(c.updated_at), t(c.last_emailed_at), t(c.status_changed_at), t(c.questionnaire_submitted_at))),
    ...camps.map((c) => t(c.created_at))
  );
  return { schools: coaches.length, emailed, replies, camps: camps.length, week, lastActive: lastActive || null };
}

/**
 * The short "this week" note for one athlete, and whether it is good news
 * or a nudge for the coach. Nudges are for the coach only.
 */
export function weekNote(n, joinedAt, now = Date.now()) {
  const plural = (k, one, many) => `${k} ${k === 1 ? one : many}`;
  if (n.week.replies) return { tone: 'go', text: n.week.replies === 1 ? 'Got a reply' : `Got ${n.week.replies} replies` };
  if (n.week.emailed) return { tone: 'go', text: `Emailed ${plural(n.week.emailed, 'coach', 'coaches')}` };
  if (n.week.questionnaires) return { tone: 'go', text: n.week.questionnaires === 1 ? 'Sent a questionnaire' : `Sent ${n.week.questionnaires} questionnaires` };
  if (n.week.camps) return { tone: 'go', text: `Tracked ${plural(n.week.camps, 'camp', 'camps')}` };
  if (n.week.schools) return { tone: 'go', text: `Added ${plural(n.week.schools, 'school', 'schools')}` };
  const settled = !joinedAt || now - t(joinedAt) > 7 * DAY;
  if (!n.emailed && settled) return { tone: 'nudge', text: 'No emails yet' };
  if (n.lastActive && now - n.lastActive > QUIET_DAYS * DAY) {
    const weeks = Math.floor((now - n.lastActive) / (7 * DAY));
    return { tone: 'nudge', text: `Quiet ${weeks} weeks` };
  }
  return { tone: 'quiet', text: 'Quiet week' };
}

/**
 * Everything the coach's Team tab shows for one team.
 * @returns {{members: object[], totals: object}}
 */
export async function teamOverview(admin, teamId, now = Date.now()) {
  const { data: people, error } = await admin
    .from('profiles')
    .select('id, name, grad_year, position, public_slug, public_published, team_share_progress, team_showcase, created_at')
    .eq('team_id', teamId)
    .order('name', { ascending: true });
  if (error) throw new Error(error.message);
  const members = people || [];
  const sharing = members.filter((m) => m.team_share_progress).map((m) => m.id);

  let coaches = [];
  let camps = [];
  if (sharing.length) {
    const [c, k] = await Promise.all([
      admin.from('coaches').select('user_id, status, created_at, updated_at, status_changed_at, last_emailed_at, questionnaire_submitted_at').in('user_id', sharing),
      admin.from('user_camps').select('user_id, created_at').in('user_id', sharing),
    ]);
    if (c.error) throw new Error(c.error.message);
    coaches = c.data || [];
    camps = k.data || [];
  }

  const totals = { athletes: members.length, published: 0, sharing: sharing.length, emailed: 0, replies: 0, camps: 0, week: { emailed: 0, replies: 0, camps: 0 } };
  const out = members.map((m) => {
    if (m.public_published) totals.published += 1;
    const base = {
      id: m.id,
      name: m.name || '',
      gradYear: m.grad_year || '',
      position: m.position || '',
      profile: m.public_published && m.public_slug ? `/${m.public_slug}` : '',
      showcase: !!m.team_showcase,
      shared: !!m.team_share_progress,
    };
    if (!m.team_share_progress) return base;
    const n = athleteNumbers({ coaches: coaches.filter((c) => c.user_id === m.id), camps: camps.filter((c) => c.user_id === m.id) }, now);
    totals.emailed += n.emailed;
    totals.replies += n.replies;
    totals.camps += n.camps;
    totals.week.emailed += n.week.emailed;
    totals.week.replies += n.week.replies;
    totals.week.camps += n.week.camps;
    return { ...base, numbers: { schools: n.schools, emailed: n.emailed, replies: n.replies, camps: n.camps }, week: n.week, note: weekNote(n, m.created_at, now) };
  });
  return { members: out, totals };
}
