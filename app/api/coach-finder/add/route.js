import { createClient } from '@/lib/supabase-server';
import { createAdminClient } from '@/lib/supabase-admin';
import { sportOf } from '@/lib/staff-page-parser';
import { chooseSuggestion } from '@/lib/coach-suggest';
import { FREE_ADDRESSES, revealKey } from '@/lib/coach-reveals';
import { finderAccess, freeState } from '@/lib/coach-reveals-db';

// POST /api/coach-finder/add  { school, level, sport, sportKey, sourceUrl, team }
//
// "Add to roster" from the College Finder. The coach is looked up HERE from
// the school's staff page row, so a Free account's page never holds an
// address it hasn't earned. Accounts with Coach Finder (paid, gift, owner,
// before Nov 11) are never counted. A Free account spends one of its ten
// coach addresses (lib/coach-reveals-db.js), and only once the coach is
// actually on the roster: a school with no address on file never comes
// through here (the tab opens the add-coach form instead), so it never
// uses one of the ten.
//
// Inserted with the athlete's OWN session, not the service role, on
// purpose: the free plan's ten-coach roster cap lives in the insert policy
// on coaches (supabase/21, 83) and applies here like everywhere else.
export async function POST(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Sign in again.' }, { status: 401 });
  const b = await request.json().catch(() => ({}));
  const school = String(b.school || '').trim();
  const sourceUrl = String(b.sourceUrl || '').trim();
  const key = sportOf(String(b.sportKey || b.sport || ''));
  const team = ['men', 'women'].includes(b.team) ? b.team : '';
  if (!school || !sourceUrl || !key) return Response.json({ error: 'Missing school or coach.' }, { status: 400 });
  const level = ['D1', 'D2', 'D3', 'NAIA', 'JUCO'].includes(b.level) ? b.level : 'D1';

  const admin = createAdminClient();
  const { data: rows, error: lookErr } = await admin
    .from('coach_contacts')
    .select('name, title, email, kind, rank, gender, heading, checked_at')
    .eq('source_url', sourceUrl)
    .eq('sport', key)
    .limit(200);
  if (lookErr) return Response.json({ error: 'Could not look that coach up. Try again.' }, { status: 500 });
  const best = chooseSuggestion(rows || [], { gender: team }).best;
  if (!best?.email) return Response.json({ error: 'No coach address on file for this school.', none: true }, { status: 404 });

  const unlimited = await finderAccess(admin, user.id);
  const page = revealKey(sourceUrl);
  const st = await freeState(admin, user.id, page, { unlimited });
  if (!st.unlimited && !st.show && !st.spend) {
    return Response.json({ error: `You've used your ${FREE_ADDRESSES} free coach addresses. Season Pass shows every coach's address.`, limit: true }, { status: 403 });
  }

  const { data, error } = await supabase
    .from('coaches')
    .insert({ user_id: user.id, name: best.name, school, level, sport: String(b.sport || '').trim() || null, email: best.email, status: 'not_contacted' })
    .select('id')
    .single();
  if (error) {
    // 42501 is the row-level policy saying no: on the free plan, that is the
    // ten-coach cap. Say that, not "new row violates row-level security".
    if (error.code === '42501') {
      return Response.json({ error: 'Your roster has the ten coaches the Free plan holds. Season Pass lifts that.', cap: true }, { status: 403 });
    }
    return Response.json({ error: error.message }, { status: 500 });
  }
  if (!st.unlimited && !st.show) {
    await admin.from('coach_reveals').upsert({ user_id: user.id, page, school }, { onConflict: 'user_id,page', ignoreDuplicates: true });
  }
  return Response.json({ ok: true, id: data.id, spent: !st.unlimited && !st.show });
}
