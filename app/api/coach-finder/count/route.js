import { createClient } from '@/lib/supabase-server';
import { createAdminClient } from '@/lib/supabase-admin';
import { sportOf } from '@/lib/staff-page-parser';
import { genderOfText } from '@/lib/list-matches';
import { STATE_NAMES } from '@/lib/questionnaire-directory';
import { canUseFinder, buildResults, fetchContactRows, finderTeaser } from '@/lib/coach-finder';

// GET /api/coach-finder/count
//
// The numbers behind the Coach Finder strip on the roster, for any signed-in
// account: how many programs in the athlete's sport have a coach address,
// and how many of those are in the states their own list leans toward.
//
// Why it exists (2026-12-01): of 17 families who started a school list, 14
// stopped at three or four schools, so the ten-school limit, the only place
// the paid plan used to show itself, was a wall almost nobody reached. Coach
// Finder is the paid feature that answers "who else should I write to", and
// the moment for it is the third school, not the tenth.
//
// Counts only, never a name or an address: this answers free accounts too.
// The sport and gender come from the profile, the same defaults the Finder
// opens with, so the number on the strip is the number the Finder shows.

export const maxDuration = 30;

// One sport's rows are up to ~8,500 and change weekly at most. Kept per
// server instance for an hour so a family flipping tabs does not re-read them.
const CACHE = new Map();
const TTL_MS = 60 * 60 * 1000;

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Sign in again.' }, { status: 401 });

  const admin = createAdminClient();
  const [{ data: me }, { data: sub }, { data: roster }] = await Promise.all([
    admin.from('profiles').select('id, sport, created_at, is_owner').eq('id', user.id).maybeSingle(),
    admin.from('subscriptions').select('status, current_period_end').eq('user_id', user.id).maybeSingle(),
    admin.from('coaches').select('school').eq('user_id', user.id),
  ]);
  const isPaid = !!sub && sub.status === 'active' && (!sub.current_period_end || new Date(sub.current_period_end) > new Date());
  const allowed = canUseFinder({ isPaid, isOwner: !!me?.is_owner, createdAt: me?.created_at });

  const sport = me?.sport || '';
  const key = sportOf(sport);
  if (!key) return Response.json({ allowed, count: 0 });
  const gender = genderOfText(sport) || '';

  const cacheKey = `${key}|${gender}`;
  let hit = CACHE.get(cacheKey);
  if (!hit || Date.now() - hit.at > TTL_MS) {
    const { rows, truncated, error } = await fetchContactRows(admin, key);
    if (error) return Response.json({ error }, { status: 500 });
    const results = buildResults(rows, { gender }).map((r) => ({ school: r.school, state: r.state }));
    hit = { at: Date.now(), results, truncated };
    CACHE.set(cacheKey, hit);
  }

  const t = finderTeaser(hit.results, (roster || []).map((c) => c.school));
  return Response.json(
    {
      allowed,
      sport,
      count: t.count,
      atLeast: hit.truncated,
      nearby: t.nearby,
      states: t.states.map((s) => STATE_NAMES[s] || s),
    },
    { headers: { 'Cache-Control': 'private, max-age=300' } }
  );
}
