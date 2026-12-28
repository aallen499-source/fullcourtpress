import { createClient } from '@/lib/supabase-server';
import { createAdminClient } from '@/lib/supabase-admin';
import { staffDirectoryFor } from '@/lib/staff-directory';
import { contactFor, publicItem, rowPatch, schoolsToLookUp } from '@/lib/first-coach';
import { FREE_ADDRESSES, revealKey, revealState } from '@/lib/coach-reveals';
import { freeState } from '@/lib/coach-reveals-db';

// GET  /api/first-coach?gender=men|women
//      The athlete's own schools with no coach address that RecruitGrid has
//      one for: who to write to at each, never the address.
// POST /api/first-coach  { coachId, gender }
//      Puts that address on the athlete's own roster row and returns the row.
//
// The same people and the same ten free addresses as the add-coach form
// (/api/coach-suggest) and the College Finder. The roster row is read and
// saved with the athlete's OWN session, so nobody can reach another family's.

const COLUMNS = 'id, name, school, level, sport, email, status, tier, last_emailed_at, questionnaire_submitted_at, created_at';
const genderFrom = (v) => (['men', 'women'].includes(v) ? v : '');

async function load(gender) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { res: Response.json({ error: 'Sign in again.' }, { status: 401 }) };

  const [{ data: coaches, error }, { data: me }] = await Promise.all([
    supabase.from('coaches').select(COLUMNS).eq('user_id', user.id).order('created_at', { ascending: true }),
    supabase.from('profiles').select('sport').eq('id', user.id).maybeSingle(),
  ]);
  if (error) return { res: Response.json({ error: 'Could not read your list. Try again.' }, { status: 500 }) };
  return { supabase, user, coaches: coaches || [], opts: { sport: me?.sport || '', gender, directoryFor: staffDirectoryFor } };
}

// coach_contacts is closed to direct reads (supabase/77), so this uses the
// service role, for these pages only.
async function contactsOn(admin, targets) {
  const { data, error } = await admin
    .from('coach_contacts')
    .select('source_url, sport, name, title, email, kind, rank, gender, heading, checked_at')
    .in('source_url', [...new Set(targets.map((t) => t.url))])
    .in('sport', [...new Set(targets.map((t) => t.sport))])
    .not('email', 'is', null)
    .limit(1000);
  return { error, rowsFor: (t) => (data || []).filter((r) => r.source_url === t.url && r.sport === t.sport) };
}

export async function GET(request) {
  const l = await load(genderFrom(new URL(request.url).searchParams.get('gender')));
  if (l.res) return l.res;
  const headers = { 'Cache-Control': 'private, no-store' };
  const targets = schoolsToLookUp(l.coaches, l.opts);
  if (!targets.length) return Response.json({ items: [] }, { headers });

  const admin = createAdminClient();
  const { error, rowsFor } = await contactsOn(admin, targets);
  if (error) return Response.json({ error: 'Could not look those schools up.' }, { status: 500 });
  const found = targets.map((t) => ({ t, f: contactFor(t, rowsFor(t)) })).filter((x) => x.f);
  if (!found.length) return Response.json({ items: [] }, { headers });

  const st = await freeState(admin, l.user.id, '');
  const items = found.map(({ t, f }) => {
    const item = publicItem(t, f);
    if (st.unlimited) return item;
    const one = revealState(st.taken, revealKey(t.url));
    if (one.show) return item;
    if (one.spend) return { ...item, spends: true };
    // Ten used: no name either, the same as the add-coach form.
    return { coachId: item.coachId, school: item.school, url: item.url, host: item.host, limit: true };
  });
  return Response.json({ items, ...(st.unlimited ? {} : { left: st.left, of: FREE_ADDRESSES }) }, { headers });
}

export async function POST(request) {
  const b = await request.json().catch(() => ({}));
  const l = await load(genderFrom(b.gender));
  if (l.res) return l.res;
  const row = l.coaches.find((c) => c.id === b.coachId);
  if (!row) return Response.json({ error: 'That school is no longer on your list.' }, { status: 404 });

  const reply = async () => {
    const { data } = await l.supabase.from('coaches').select('*').eq('id', row.id).eq('user_id', l.user.id).single();
    return Response.json({ coach: data }, { headers: { 'Cache-Control': 'private, no-store' } });
  };
  // Pressed twice, or added on another device: nothing to do or to count.
  if (String(row.email || '').trim()) return reply();

  const [target] = schoolsToLookUp([row], l.opts);
  const admin = createAdminClient();
  const { error: lookErr, rowsFor } = target ? await contactsOn(admin, [target]) : { rowsFor: () => [] };
  if (lookErr) return Response.json({ error: 'Could not look that coach up. Try again.' }, { status: 500 });
  const f = target ? contactFor(target, rowsFor(target)) : null;
  if (f?.needTeam) return Response.json({ error: 'Pick men’s or women’s first.', needTeam: true }, { status: 400 });
  if (!f) return Response.json({ error: 'There’s no coach address on file for that school anymore.' }, { status: 404 });

  const page = revealKey(target.url);
  const st = await freeState(admin, l.user.id, page);
  if (!st.unlimited && !st.show && !st.spend) {
    return Response.json({ error: `You've used your ${FREE_ADDRESSES} free coach addresses.`, limit: true }, { status: 403 });
  }
  const { error } = await l.supabase
    .from('coaches')
    .update({ ...rowPatch(target, f.contact), updated_at: new Date().toISOString() })
    .eq('id', row.id)
    .eq('user_id', l.user.id);
  if (error) return Response.json({ error: 'Could not save that. Try again.' }, { status: 500 });
  // Counted only once the address is really on the list.
  if (!st.unlimited && !st.show) {
    await admin.from('coach_reveals').upsert({ user_id: l.user.id, page, school: target.school }, { onConflict: 'user_id,page', ignoreDuplicates: true });
  }
  return reply();
}
