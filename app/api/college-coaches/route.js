import { createClient } from '@/lib/supabase-server';
import { createAdminClient } from '@/lib/supabase-admin';
import { sportOf } from '@/lib/staff-page-parser';
import { buildResults, fetchContactRows } from '@/lib/coach-finder';
import { finderAccess, freeState } from '@/lib/coach-reveals-db';

// GET /api/college-coaches?sport=&gender=
//
// The coach line for the College Finder tab (lib/college-finder.js), one
// best contact per school for one sport, every state and division (the tab
// filters). The Athlete plans, gifts, the owner and accounts from before
// 2026-11-11 get the coach's name, title and address. A Free account gets
// school, state, division, staff page, checked date and which team the line
// is for, never a name or an address: Add to roster looks the coach up on
// the server (/api/coach-finder/add) and spends one of the ten free
// addresses there. "free" says how many of the ten are used.

export const maxDuration = 30;

// One sport's rows are up to ~8,500 and change weekly at most. Kept per
// server instance for an hour, like /api/coach-finder/count.
const CACHE = new Map();
const TTL_MS = 60 * 60 * 1000;

export async function GET(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Sign in again.' }, { status: 401 });

  const q = new URL(request.url).searchParams;
  const key = sportOf(q.get('sport') || '');
  if (!key) return Response.json({ error: 'Pick a sport.' }, { status: 400 });
  const gender = ['men', 'women'].includes(q.get('gender')) ? q.get('gender') : '';

  const admin = createAdminClient();
  const allowed = await finderAccess(admin, user.id);

  const cacheKey = `${key}|${gender}`;
  let hit = CACHE.get(cacheKey);
  if (!hit || Date.now() - hit.at > TTL_MS) {
    const { rows, truncated, error } = await fetchContactRows(admin, key);
    if (error) return Response.json({ error }, { status: 500 });
    hit = { at: Date.now(), results: buildResults(rows, { gender }), truncated };
    CACHE.set(cacheKey, hit);
  }

  const team = (r) => (['men', 'women'].includes(r.best.gender) ? r.best.gender : gender || '');
  const results = allowed
    ? hit.results.map((r) => ({
        school: r.school, state: r.state, division: r.division, sourceUrl: r.sourceUrl, checkedAt: r.checkedAt, team: team(r),
        best: { name: r.best.name, title: r.best.title || '', email: r.best.email, kind: r.best.kind || 'coach' },
        more: Math.max(0, (r.coachesWithAddress || 0) - 1),
      }))
    : hit.results.map((r) => ({
        school: r.school, state: r.state, division: r.division, sourceUrl: r.sourceUrl, checkedAt: r.checkedAt, team: team(r),
        kind: r.best.kind || 'coach', hasEmail: true,
      }));

  let free = null;
  if (!allowed) {
    const st = await freeState(admin, user.id, '', { unlimited: false });
    free = st.unlimited ? null : { used: st.used, of: st.of };
  }

  return Response.json(
    { sport: key, gender, allowed, free, truncated: hit.truncated, results },
    { headers: { 'Cache-Control': 'private, max-age=300' } }
  );
}
