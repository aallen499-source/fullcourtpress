import { createClient } from '@supabase/supabase-js';
import { getAllQuestionnaires, REGION_NAMES } from '@/lib/questionnaire-directory';
import { allStaffDirectories } from '@/lib/staff-directory';
import { schoolPicks, schoolNames } from '@/lib/school-picks';

// GET /api/school-picks?sport=&gender=&state=
//
// For the setup wizard's schools step (lib/school-picks.js): a few schools to
// tap from the athlete's state, and every school name to type against. All of
// it is already public on the questionnaire and coach pages, so no sign-in is
// needed and nothing personal is read or kept.
export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const sport = String(params.get('sport') || '').slice(0, 40);
  const gender = ['men', 'women'].includes(params.get('gender')) ? params.get('gender') : '';
  const state = String(params.get('state') || '').toUpperCase();
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { auth: { persistSession: false } }
  );
  const rows = await getAllQuestionnaires(supabase);
  return Response.json({
    picks: REGION_NAMES[state] ? schoolPicks(rows, { sport, gender, state }) : [],
    names: schoolNames(rows, allStaffDirectories()),
  }, { headers: { 'Cache-Control': 'public, max-age=3600' } });
}
