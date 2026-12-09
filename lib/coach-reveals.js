// Ten free coach addresses (Dec 8 2026, supabase/82).
//
// The add-coach suggestion shows a Free plan account the right coach at any
// school it types. Before this, deleting a coach and adding another school
// opened a new roster spot and a new address every time, and the form could
// be opened just to read an address and closed again. Now the address
// itself is what's counted: ten schools, ever. The coach's name and title
// still show for any school; the email is given out when the athlete
// presses "Use this address", which is when one of the ten is spent.
//
// Accounts that can use the Coach Finder (paid plans, gifts, the owner,
// accounts from before 2026-11-11) are never counted.
//
// No Next imports, so scripts/test-coach-reveals.mjs can load it.

export const FREE_ADDRESSES = 10;

/** A staff directory address reduced to host and path, the row key. */
export function revealKey(url) {
  return String(url || '').trim().toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/[?#].*$/, '').replace(/\/+$/, '');
}

/**
 * What a Free account may see for one school.
 * @param {string[]} taken revealKey()s already spent
 * @param {string} page this school's revealKey()
 * @returns {{show:boolean, spend:boolean, left:number}} show: give the email
 *   now (already spent); spend: pressing Use this will spend one; left:
 *   addresses left before this one.
 */
export function revealState(taken, page, limit = FREE_ADDRESSES) {
  const set = new Set(taken || []);
  const left = Math.max(0, limit - set.size);
  if (page && set.has(page)) return { show: true, spend: false, left };
  return { show: false, spend: left > 0, left };
}

/**
 * The suggestion with every email taken out, for a Free account that has
 * not spent an address on this school. Names, titles and counts stay, so
 * the athlete still learns who to write to and that an address exists.
 */
export function withoutEmails(picked) {
  const strip = (r) => (r ? { ...r, email: '' } : r);
  return {
    ...picked,
    best: strip(picked.best || null),
    coaches: (picked.coaches || []).map(strip),
    staff: (picked.staff || []).map(strip),
    unlisted: picked.unlisted || [],
  };
}
