import { createClient } from '@/lib/supabase-server';
import { createAdminClient } from '@/lib/supabase-admin';
import { schoolsFor } from '@/lib/school-plan';

// /api/school: the director's view of every team in their school (School /
// club plan, Dec 20 2026; app/app/SchoolOverview.jsx). Counts per team
// only, never single athletes' numbers (lib/school-plan.js). Anyone who
// directs no school gets an empty list.

export const maxDuration = 30;

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Sign in again.' }, { status: 401 });
  const schools = await schoolsFor(createAdminClient(), user.id);
  return Response.json({ schools }, { headers: { 'Cache-Control': 'private, no-store' } });
}
