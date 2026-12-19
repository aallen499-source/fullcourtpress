// The Free plan's ten coach addresses, read from the database (supabase/82).
// Shared by the add-coach suggestion (/api/coach-suggest) and the College
// Finder's Add to roster (/api/coach-finder/add), so both spend from the
// same ten. The pure rules live in lib/coach-reveals.js.

import { staffDirectoryFor } from './staff-directory.js';
import { canUseFinder } from './coach-finder.js';
import { FREE_ADDRESSES, revealKey, revealState } from './coach-reveals.js';

/** Can this account see every coach address (paid, gift, owner, before Nov 11)? */
export async function finderAccess(admin, userId) {
  const [{ data: me }, { data: sub }] = await Promise.all([
    admin.from('profiles').select('created_at, is_owner').eq('id', userId).maybeSingle(),
    admin.from('subscriptions').select('status, current_period_end').eq('user_id', userId).maybeSingle(),
  ]);
  const isPaid = !!sub && sub.status === 'active' && (!sub.current_period_end || new Date(sub.current_period_end) > new Date());
  return canUseFinder({ isPaid, isOwner: !!me?.is_owner, createdAt: me?.created_at });
}

/**
 * Unlimited, or the Free plan's spent pages for one school's page key.
 * The first time, the schools already on the roster WITH an address count,
 * so a family that built its list before the limit starts where it is. A
 * school added with no address never uses one of the ten.
 */
export async function freeState(admin, userId, page, { unlimited } = {}) {
  const open = unlimited ?? (await finderAccess(admin, userId));
  if (open) return { unlimited: true };

  let { data: rows, error } = await admin.from('coach_reveals').select('page').eq('user_id', userId);
  if (error) return { unlimited: true }; // table not created yet: no limit, as before

  if (!rows.length) {
    const { data: roster } = await admin.from('coaches').select('school, level, email').eq('user_id', userId);
    const seed = new Map();
    for (const c of roster || []) {
      if (!String(c.email || '').trim()) continue;
      const k = revealKey(staffDirectoryFor(c.school, { level: c.level }));
      if (k && !seed.has(k)) seed.set(k, { user_id: userId, page: k, school: c.school });
    }
    if (seed.size) {
      await admin.from('coach_reveals').upsert([...seed.values()], { onConflict: 'user_id,page', ignoreDuplicates: true });
      rows = [...seed.values()];
    }
  }
  const taken = rows.map((r) => r.page);
  return { unlimited: false, taken, used: new Set(taken).size, of: FREE_ADDRESSES, ...revealState(taken, page) };
}
