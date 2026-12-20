import { createClient } from '@/lib/supabase-server';
import { createAdminClient } from '@/lib/supabase-admin';
import { leaveTeam } from '@/lib/team-access';

// POST /api/team/leave: an athlete leaves their team (Dec 19 2026). Off the
// team, sharing and the team page switched off, and the Team Member access
// the coach paid for ends today (lib/team-access.js). Their own data stays.
export async function POST() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Sign in again.' }, { status: 401 });
  const r = await leaveTeam(createAdminClient(), user.id);
  return r.error ? Response.json({ error: r.error }, { status: 500 }) : Response.json({ ok: true });
}
