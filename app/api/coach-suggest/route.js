import { createClient } from '@/lib/supabase-server';
import { createAdminClient } from '@/lib/supabase-admin';
import { staffDirectoryFor } from '@/lib/staff-directory';
import { sportOf } from '@/lib/staff-page-parser';
import { chooseSuggestion } from '@/lib/coach-suggest';
import { canUseFinder } from '@/lib/coach-finder';
import { FREE_ADDRESSES, revealKey, revealState, withoutEmails } from '@/lib/coach-reveals';

// GET  /api/coach-suggest?school=&level=&sport=&gender=
// POST /api/coach-suggest  { school, level, sport, gender }   ("Use this address")
//
// The suggestion under the add-coach form's email field. Signed-in only.
//
// School matching is NOT done here. staffDirectoryFor() is the resolver the
// rest of the app already trusts for the staff-page link; it turns whatever
// the athlete typed ("University of Arkansas at Monticello") into the
// directory URL ("https://www.uamsports.com/staff-directory"), and that URL
// is exactly what coach_contacts.source_url holds. Matching on it means the
// suggestion and the staff-page link can never disagree about which school
// this is.
//
// Ten free addresses (Dec 8 2026, lib/coach-reveals.js, supabase/82). A
// Free plan account sees the coach's name and title for any school, and
// the email for ten schools, ever: GET leaves the email out until the
// school is spent, and POST spends it. Accounts that can use the Coach
// Finder are never counted. Until the table exists there is no limit.

async function lookup(request, params) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { res: Response.json({ error: 'Sign in again.' }, { status: 401 }) };

  const school = String(params.school || '').trim();
  const level = String(params.level || '').trim();
  const sport = String(params.sport || '').trim();
  const gender = ['men', 'women'].includes(params.gender) ? params.gender : '';
  if (!school) return { res: Response.json({ reason: 'no-school', best: null }) };

  const url = staffDirectoryFor(school, { level });
  if (!url) return { res: Response.json({ reason: 'no-directory', best: null }) };

  const key = sportOf(sport);
  if (!key) return { res: Response.json({ reason: 'no-sport', url, best: null }) };

  // Service role, not the session client. coach_contacts is gated to paid
  // or founding accounts for DIRECT reads (supabase/77) so the Coach Finder
  // cannot be bypassed from the browser console. This route checked the
  // session above and only ever returns the rows for the one school typed.
  const admin = createAdminClient();
  const { data, error } = await admin
    .from('coach_contacts')
    .select('name, title, email, kind, rank, gender, heading, checked_at')
    .eq('source_url', url)
    .eq('sport', key)
    .limit(200);
  if (error) return { res: Response.json({ error: error.message }, { status: 500 }) };

  const picked = chooseSuggestion(data || [], { gender });
  const reason = picked.best ? 'ok' : picked.unlisted.length ? 'unlisted' : 'none';
  return { user, admin, school, level, url, key, picked, reason };
}

/** Unlimited, or the Free plan's spent pages (seeded once from the roster). */
async function freeState(admin, userId, page) {
  const [{ data: me }, { data: sub }] = await Promise.all([
    admin.from('profiles').select('created_at, is_owner').eq('id', userId).maybeSingle(),
    admin.from('subscriptions').select('status, current_period_end').eq('user_id', userId).maybeSingle(),
  ]);
  const isPaid = !!sub && sub.status === 'active' && (!sub.current_period_end || new Date(sub.current_period_end) > new Date());
  if (canUseFinder({ isPaid, isOwner: !!me?.is_owner, createdAt: me?.created_at })) return { unlimited: true };

  let { data: rows, error } = await admin.from('coach_reveals').select('page').eq('user_id', userId);
  if (error) return { unlimited: true }; // table not created yet: no limit, as before

  // First time for this account: the schools already on its roster count,
  // so a family that built its list before the limit starts where it is.
  if (!rows.length) {
    const { data: roster } = await admin.from('coaches').select('school, level').eq('user_id', userId);
    const seed = new Map();
    for (const c of roster || []) {
      const k = revealKey(staffDirectoryFor(c.school, { level: c.level }));
      if (k && !seed.has(k)) seed.set(k, { user_id: userId, page: k, school: c.school });
    }
    if (seed.size) {
      await admin.from('coach_reveals').upsert([...seed.values()], { onConflict: 'user_id,page', ignoreDuplicates: true });
      rows = [...seed.values()];
    }
  }
  return { unlimited: false, taken: rows.map((r) => r.page), ...revealState(rows.map((r) => r.page), page) };
}

export async function GET(request) {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const l = await lookup(request, params);
  if (l.res) return l.res;
  const { admin, user, url, key, picked, reason } = l;

  let body = { reason, url, sport: key, ...picked };
  if (picked.best) {
    const st = await freeState(admin, user.id, revealKey(url));
    if (!st.unlimited && !st.show) {
      body = st.spend
        ? { reason, url, sport: key, ...withoutEmails(picked), reveal: { left: st.left, of: FREE_ADDRESSES } }
        : { reason: 'limit', url, sport: key, best: null, coaches: [], staff: [], unlisted: [], checkedAt: picked.checkedAt, limit: FREE_ADDRESSES };
    }
  }
  return Response.json(body, { headers: { 'Cache-Control': 'private, no-store' } });
}

export async function POST(request) {
  const params = await request.json().catch(() => ({}));
  const l = await lookup(request, params);
  if (l.res) return l.res;
  const { admin, user, school, url, key, picked, reason } = l;
  if (!picked.best) return Response.json({ reason, url, sport: key, ...picked });

  const page = revealKey(url);
  const st = await freeState(admin, user.id, page);
  if (!st.unlimited && !st.show) {
    if (!st.spend) {
      return Response.json({ reason: 'limit', url, best: null, limit: FREE_ADDRESSES, error: `You've used your ${FREE_ADDRESSES} free coach addresses.` }, { status: 403 });
    }
    const { error } = await admin.from('coach_reveals').upsert({ user_id: user.id, page, school }, { onConflict: 'user_id,page', ignoreDuplicates: true });
    if (error) return Response.json({ error: 'Could not save that. Try again.' }, { status: 500 });
  }
  return Response.json({ reason, url, sport: key, ...picked }, { headers: { 'Cache-Control': 'private, no-store' } });
}
