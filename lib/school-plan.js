import { teamOverview } from './team-progress.js';

// The School / club plan (Dec 20 2026, supabase/95-school-plan.sql).
//
// A Team / Club plan that runs a full year and can hold more than 12
// athletes, set up by hand after a school pays (scripts/school-plan.mjs).
// The coach's subscription plan is SCHOOL_PLAN. Its name still matches
// /team.*club/, so everything the Team plan does (creating the team,
// join_team, Team Member access to the season end, renewal carrying
// athletes forward) works the same with no second code path.
//
// A director (school_orgs.director_id) sees every team in the school as
// counts only: athletes, how many share, schools on lists, coaches emailed,
// replies and camps. Never single athletes' numbers: an athlete agreed to
// share with their own coach, not with everyone at the school.

export const SCHOOL_PLAN = 'Team / Club School';
export const TEAM_LIMIT = 12;

export const isSchoolPlan = (plan) => /team.*club.*school/i.test(String(plan || ''));

/** How many athletes this coach's team holds: the school plan's number, else 12. */
export async function teamLimit(admin, ownerId) {
  const { data } = await admin.from('school_plans').select('max_athletes').eq('owner_id', ownerId).maybeSingle();
  return data?.max_athletes || TEAM_LIMIT;
}

/** Same day next year, at the end of that day UTC, so the whole last day counts. */
export function yearEnd(startIso) {
  const d = new Date(`${String(startIso).slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  d.setUTCFullYear(d.getUTCFullYear() + 1);
  d.setUTCHours(23, 59, 59, 0);
  return d.toISOString();
}

/**
 * Every school this user directs, each with its teams as counts only.
 * Empty when they direct none.
 */
export async function schoolsFor(admin, directorId, now = Date.now()) {
  const { data: orgs } = await admin.from('school_orgs').select('id, name').eq('director_id', directorId).order('name');
  if (!orgs?.length) return [];

  const out = [];
  for (const org of orgs) {
    const { data: plans } = await admin.from('school_plans').select('owner_id, max_athletes').eq('org_id', org.id);
    const ownerIds = (plans || []).map((p) => p.owner_id);
    const limitOf = Object.fromEntries((plans || []).map((p) => [p.owner_id, p.max_athletes]));

    let teams = [];
    if (ownerIds.length) {
      const [{ data: rows }, { data: owners }, { data: subs }] = await Promise.all([
        admin.from('teams').select('id, name, owner_id').in('owner_id', ownerIds),
        admin.from('profiles').select('id, name, sport').in('id', ownerIds),
        admin.from('subscriptions').select('user_id, status, current_period_end').in('user_id', ownerIds),
      ]);
      const ownerOf = Object.fromEntries((owners || []).map((o) => [o.id, o]));
      const subOf = Object.fromEntries((subs || []).map((s) => [s.user_id, s]));
      const teamOf = Object.fromEntries((rows || []).map((t) => [t.owner_id, t]));

      for (const ownerId of ownerIds) {
        const t = teamOf[ownerId];
        const owner = ownerOf[ownerId] || {};
        const sub = subOf[ownerId];
        const base = {
          coach: String(owner.name || '').trim().split(/\s+/)[0] || 'Coach',
          sport: owner.sport || '',
          limit: limitOf[ownerId] || TEAM_LIMIT,
          end: sub?.current_period_end || null,
        };
        if (!t) {
          teams.push({ ...base, name: '', created: false, totals: null });
          continue;
        }
        const { totals, members } = await teamOverview(admin, t.id, now);
        const schools = members.reduce((n, m) => n + (m.numbers?.schools || 0), 0);
        teams.push({ ...base, name: t.name, created: true, totals: { ...totals, schools } });
      }
      teams = teams.sort((a, b) => (b.created - a.created) || a.name.localeCompare(b.name) || a.sport.localeCompare(b.sport));
    }

    const sum = (k) => teams.reduce((n, t) => n + (t.totals?.[k] || 0), 0);
    out.push({
      id: org.id,
      name: org.name,
      teams,
      totals: {
        athletes: sum('athletes'),
        sharing: sum('sharing'),
        schools: sum('schools'),
        emailed: sum('emailed'),
        replies: sum('replies'),
        camps: sum('camps'),
        weekEmailed: teams.reduce((n, t) => n + (t.totals?.week?.emailed || 0), 0),
      },
    });
  }
  return out;
}
