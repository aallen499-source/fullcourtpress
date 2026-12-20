import { createClient } from '@/lib/supabase-server';
import { createAdminClient } from '@/lib/supabase-admin';
import { teamOverview } from '@/lib/team-progress';
import { freeTeamSlug, leaveTeam } from '@/lib/team-access';
import { isSchoolPlan, teamLimit } from '@/lib/school-plan';

// /api/team: the club coach's Team tab (app/app/CoachTeam.jsx, Dec 19 2026).
//
// GET   the coach's team, season end, the progress board (lib/team-progress:
//       counts only, from athletes who share), team updates with how many
//       athletes have seen each, and the invite link.
// POST  { action }:
//       post_update { body }    a short note for every athlete's Today list
//       delete_update { id }
//       remove { userId }       takes an athlete off the team; their Team
//                               Member access ends (lib/team-access)
//       rename { name }         the team page address stays the same
//       new_code                a new invite code; the old one stops working
//       weekly { on }           the Sunday team email
//
// Only the team's owner. Ownership is read with the coach's own session
// (the teams policies), then the service role does the counting.

export const maxDuration = 30;

async function ownTeam() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { res: Response.json({ error: 'Sign in again.' }, { status: 401 }) };
  const { data: team } = await supabase.from('teams').select('*').eq('owner_id', user.id).maybeSingle();
  if (!team) return { res: Response.json({ error: 'No team yet.' }, { status: 404 }) };
  return { user, team, admin: createAdminClient() };
}

const newCode = () => Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');

export async function GET() {
  const o = await ownTeam();
  if (o.res) return o.res;
  const { user, admin } = o;
  let { team } = o;

  if (!team.slug) {
    const slug = await freeTeamSlug(admin, team.name);
    const { data } = await admin.from('teams').update({ slug }).eq('id', team.id).select('*').single();
    if (data) team = data;
  }

  const [overview, { data: sub }, { data: updates }, limit] = await Promise.all([
    teamOverview(admin, team.id),
    admin.from('subscriptions').select('plan, status, current_period_end').eq('user_id', user.id).maybeSingle(),
    admin.from('team_updates').select('id, body, created_at').eq('team_id', team.id).order('created_at', { ascending: false }).limit(10),
    teamLimit(admin, user.id),
  ]);

  const ids = (updates || []).map((u) => u.id);
  const seen = {};
  if (ids.length) {
    const { data: rows } = await admin.from('team_update_seen').select('update_id').in('update_id', ids);
    for (const r of rows || []) seen[r.update_id] = (seen[r.update_id] || 0) + 1;
  }

  return Response.json(
    {
      team: { id: team.id, name: team.name, code: team.invite_code, slug: team.slug, weeklyEmail: team.weekly_email !== false },
      season: { plan: sub?.plan || '', status: sub?.status || '', end: sub?.current_period_end || null, limit, school: isSchoolPlan(sub?.plan) },
      ...overview,
      updates: (updates || []).map((u) => ({ ...u, seen: seen[u.id] || 0 })),
    },
    { headers: { 'Cache-Control': 'private, no-store' } }
  );
}

export async function POST(request) {
  const o = await ownTeam();
  if (o.res) return o.res;
  const { team, admin } = o;
  const b = await request.json().catch(() => ({}));

  switch (b.action) {
    case 'post_update': {
      const body = String(b.body || '').trim().slice(0, 600);
      if (!body) return Response.json({ error: 'Write something first.' }, { status: 400 });
      const { data, error } = await admin.from('team_updates').insert({ team_id: team.id, body }).select('id, body, created_at').single();
      if (error) return Response.json({ error: error.message }, { status: 500 });
      return Response.json({ ok: true, update: { ...data, seen: 0 } });
    }
    case 'delete_update': {
      await admin.from('team_updates').delete().eq('id', String(b.id || '')).eq('team_id', team.id);
      return Response.json({ ok: true });
    }
    case 'remove': {
      const userId = String(b.userId || '');
      const { data: m } = await admin.from('profiles').select('id').eq('id', userId).eq('team_id', team.id).maybeSingle();
      if (!m) return Response.json({ error: 'That athlete isn’t on your team.' }, { status: 404 });
      const r = await leaveTeam(admin, userId);
      return r.error ? Response.json({ error: r.error }, { status: 500 }) : Response.json({ ok: true });
    }
    case 'rename': {
      const name = String(b.name || '').trim().slice(0, 80);
      if (!name) return Response.json({ error: 'The team needs a name.' }, { status: 400 });
      await admin.from('teams').update({ name }).eq('id', team.id);
      return Response.json({ ok: true, name });
    }
    case 'new_code': {
      for (let i = 0; i < 5; i += 1) {
        const code = newCode();
        const { error } = await admin.from('teams').update({ invite_code: code }).eq('id', team.id);
        if (!error) return Response.json({ ok: true, code });
      }
      return Response.json({ error: 'Could not make a new code. Try again.' }, { status: 500 });
    }
    case 'weekly': {
      const on = !!b.on;
      await admin.from('teams').update({ weekly_email: on }).eq('id', team.id);
      return Response.json({ ok: true, weeklyEmail: on });
    }
    default:
      return Response.json({ error: 'Unknown action.' }, { status: 400 });
  }
}
