// Team / Club plan access for athletes on a team (Dec 19 2026).
//
// The coach buys a Team/Club Pass (Stripe webhook, a fixed 4-month window).
// Athletes who join with the invite code get the plan "Team Member" until
// the coach's pass ends. Shared by /api/grant-team-access (on joining) and
// the Stripe webhook (when the coach buys or renews).

export const TEAM_MEMBER_PLAN = 'Team Member';
const isTeamPass = (plan) => /^team.*club/i.test(String(plan || ''));

/** The coach's active Team/Club Pass for a team: { ownerId, end } or null. */
export async function ownerTeamPass(admin, teamId) {
  const { data: team } = await admin.from('teams').select('owner_id').eq('id', teamId).maybeSingle();
  if (!team) return null;
  const { data: sub } = await admin
    .from('subscriptions')
    .select('plan, status, current_period_end')
    .eq('user_id', team.owner_id)
    .maybeSingle();
  if (!sub || sub.status !== 'active' || !isTeamPass(sub.plan)) return null;
  if (sub.current_period_end && new Date(sub.current_period_end) <= new Date()) return null;
  return { ownerId: team.owner_id, end: sub.current_period_end };
}

/**
 * Give one athlete the Team Member plan until `end` (the coach's pass end).
 * Leaves alone an athlete whose own active access already runs longer.
 */
export async function grantTeamMember(admin, userId, end) {
  if (!end) return { error: 'The team plan has no end date.' };
  const { data: existing } = await admin
    .from('subscriptions')
    .select('plan, status, current_period_end')
    .eq('user_id', userId)
    .maybeSingle();
  const renews = existing?.status === 'active' && !existing.current_period_end;
  const longer = existing?.status === 'active' && existing.current_period_end && new Date(existing.current_period_end) >= new Date(end);
  if (renews || longer) return { skipped: 'already has longer access' };
  const { error } = await admin.from('subscriptions').upsert(
    { user_id: userId, plan: TEAM_MEMBER_PLAN, status: 'active', current_period_end: end, updated_at: new Date().toISOString() },
    { onConflict: 'user_id' }
  );
  return error ? { error: error.message } : { current_period_end: end };
}

/** After the coach buys or renews: every athlete on their team runs to the new end. */
export async function extendTeamMembers(admin, ownerId) {
  const { data: team } = await admin.from('teams').select('id').eq('owner_id', ownerId).maybeSingle();
  if (!team) return 0;
  const pass = await ownerTeamPass(admin, team.id);
  if (!pass) return 0;
  const { data: members } = await admin.from('profiles').select('id').eq('team_id', team.id);
  let n = 0;
  for (const m of members || []) {
    const r = await grantTeamMember(admin, m.id, pass.end);
    if (r.current_period_end) n += 1;
  }
  return n;
}

/** "Sample Elite 17U" -> "sample-elite-17u", for /team/<slug>. */
export function teamSlug(name) {
  return String(name || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'team';
}

/** A free slug for a team, adding -2, -3 ... when the name is taken. */
export async function freeTeamSlug(admin, name) {
  const base = teamSlug(name);
  for (let i = 1; i < 50; i += 1) {
    const slug = i === 1 ? base : `${base}-${i}`;
    const { data } = await admin.from('teams').select('id').eq('slug', slug).maybeSingle();
    if (!data) return slug;
  }
  return `${base}-${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * An athlete leaves (or is removed from) a team: off the team, and the
 * Team Member access the coach paid for ends today. Their own plan, if they
 * have one, is left alone. Ending it here is what keeps a coach from
 * cycling more than 12 athletes through one season.
 */
export async function leaveTeam(admin, userId) {
  const { error } = await admin.from('profiles').update({ team_id: null, team_share_progress: false, team_showcase: false }).eq('id', userId);
  if (error) return { error: error.message };
  const { data: sub } = await admin.from('subscriptions').select('plan, status').eq('user_id', userId).maybeSingle();
  if (sub?.plan === TEAM_MEMBER_PLAN && sub.status === 'active') {
    await admin.from('subscriptions').update({ status: 'canceled', current_period_end: new Date().toISOString(), updated_at: new Date().toISOString() }).eq('user_id', userId);
  }
  return { ok: true };
}
