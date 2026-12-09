import { createClient } from '@/lib/supabase-server';
import { createAdminClient } from '@/lib/supabase-admin';
import { sportOf } from '@/lib/staff-page-parser';
import { canUseFinder, buildResults, fetchContactRows } from '@/lib/coach-finder';

// GET /api/college-coaches?sport=&gender=
//
// The coach line for the College Finder tab (lib/college-finder.js), one
// best contact per school for one sport, every state and division (the tab
// filters). The Athlete plans, the owner and accounts from before
// 2026-11-11 get the coach's name, title and address. Everyone else gets
// school, state and division only, so their rows can show "head coach and
// address on the Athlete plan" where there is one and nothing where there
// isn't, plus whether that contact is a coach or program staff and the
// school's public staff page (the join key; free rows already link to it).
// Never an address or a name for them.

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
  const [{ data: me }, { data: sub }] = await Promise.all([
    admin.from('profiles').select('id, created_at, is_owner').eq('id', user.id).maybeSingle(),
    admin.from('subscriptions').select('status, current_period_end').eq('user_id', user.id).maybeSingle(),
  ]);
  const isPaid = !!sub && sub.status === 'active' && (!sub.current_period_end || new Date(sub.current_period_end) > new Date());
  const allowed = canUseFinder({ isPaid, isOwner: !!me?.is_owner, createdAt: me?.created_at });

  const cacheKey = `${key}|${gender}`;
  let hit = CACHE.get(cacheKey);
  if (!hit || Date.now() - hit.at > TTL_MS) {
    const { rows, truncated, error } = await fetchContactRows(admin, key);
    if (error) return Response.json({ error }, { status: 500 });
    hit = { at: Date.now(), results: buildResults(rows, { gender }), truncated };
    CACHE.set(cacheKey, hit);
  }

  const results = allowed
    ? hit.results.map((r) => ({
        school: r.school, state: r.state, division: r.division, sourceUrl: r.sourceUrl, checkedAt: r.checkedAt,
        best: { name: r.best.name, title: r.best.title || '', email: r.best.email, kind: r.best.kind || 'coach' },
        more: Math.max(0, (r.coachesWithAddress || 0) - 1),
      }))
    : hit.results.map((r) => ({ school: r.school, state: r.state, division: r.division, sourceUrl: r.sourceUrl, kind: r.best.kind || 'coach' }));

  return Response.json(
    { sport: key, gender, allowed, truncated: hit.truncated, results },
    { headers: { 'Cache-Control': 'private, max-age=300' } }
  );
}
