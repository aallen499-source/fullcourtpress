import { createClient } from '@/lib/supabase-server';
import { createAdminClient } from '@/lib/supabase-admin';
import { NextResponse } from 'next/server';
import { grantTeamMember, ownerTeamPass } from '@/lib/team-access';

// Only the Stripe webhook (service role) may write subscriptions — regular
// users have no insert/update policy there on purpose, so nobody can grant
// themselves a plan. This route is the one deliberate exception: joining a
// team by invite code means the coach paid for up to 12 athletes on the
// Team/Club plan, so the athlete gets the full plan without paying.
//
// Since Dec 19 2026 the athlete's access runs to the END OF THE COACH'S
// SEASON (the coach's Team/Club Pass end date), not four months from
// whenever they join. Calling this again can't stretch it, and nothing is
// granted once the coach's pass has ended. When the coach renews, the
// Stripe webhook moves every athlete on the team forward to the new end
// (extendTeamMembers in lib/team-access.js). It never shortens an
// athlete's own longer paid access.

export async function POST() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  const { data: profile } = await supabase.from('profiles').select('team_id').eq('id', user.id).single();
  if (!profile?.team_id) return NextResponse.json({ error: 'Not on a team' }, { status: 400 });

  const admin = createAdminClient();
  const pass = await ownerTeamPass(admin, profile.team_id);
  if (!pass) return NextResponse.json({ error: 'This team’s plan isn’t active right now.' }, { status: 403 });

  const result = await grantTeamMember(admin, user.id, pass.end);
  if (result.error) return NextResponse.json({ error: result.error }, { status: 500 });
  return NextResponse.json({ ok: true, ...result });
}
