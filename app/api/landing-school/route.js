import { createClient } from '@supabase/supabase-js';
import { getAllQuestionnaires, schoolIndex } from '@/lib/questionnaire-directory';
import { staffDirectoryBySlug } from '@/lib/staff-directory';
import { questionnaireSlugForCoachPage } from '@/lib/school-aliases';

// GET /api/landing-school?kind=questionnaires|coaches&slug=<slug>
//
// The school behind a single-school page, for lib/landing-school.js: its
// name, level and questionnaire links. Everything here is already public on
// that school's page, so no sign-in is needed and nothing personal is read.
export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const kind = params.get('kind') === 'coaches' ? 'coaches' : 'questionnaires';
  const slug = String(params.get('slug') || '');
  if (!/^[a-z0-9-]{2,80}$/.test(slug)) return Response.json({ school: null });

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { auth: { persistSession: false } }
  );
  const qSlug = kind === 'coaches' ? questionnaireSlugForCoachPage(slug) : slug;
  const entry = schoolIndex(await getAllQuestionnaires(supabase))[qSlug] || null;
  const dir = kind === 'coaches' ? staffDirectoryBySlug()[slug] || null : null;
  const name = dir?.school || entry?.name || '';
  if (!name) return Response.json({ school: null });

  return Response.json({
    school: {
      name,
      level: entry?.level || dir?.level || '',
      page: entry ? `/questionnaires/school/${entry.slug}` : '',
      forms: (entry?.rows || []).map((r) => ({ sport: r[4], gender: r[3] || 'Both', url: r[5] })),
    },
  }, { headers: { 'Cache-Control': 'public, max-age=3600' } });
}
