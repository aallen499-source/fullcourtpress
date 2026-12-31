// "Can a coach open this clip?" for Google Drive links (Dec 31 2026).
//
// A family published a profile with seven game clips, all of them private in
// Google Drive. The links worked for them, because they were signed in, and
// nothing told them a coach would be asked to request access. This opens the
// link the way a coach would, signed out, and says so only when Google gives
// a definite answer. Anything else (a timeout, a rate limit, a deleted file)
// is 'unknown' and shows nothing: a false alarm is worse than none.
//
// Relative imports only, so scripts/test-film-link-check.mjs loads it in node.

/** Most links looked at in one request, and how many at the same time. */
export const MAX_LINKS = 40;
const AT_ONCE = 10;
const MAX_HOPS = 4;
const TIMEOUT_MS = 6000;

const DRIVE_HOSTS = new Set(['drive.google.com', 'docs.google.com']);
const ID = /^[A-Za-z0-9_-]{10,200}$/;

/**
 * The address to check for one saved link, or '' when it isn't a Drive file
 * or folder. Built from the file's id alone and always on drive.google.com,
 * so whatever a link says, the server only ever asks Google Drive.
 */
export function driveCheckUrl(link) {
  let u;
  try { u = new URL(String(link || '').trim()); } catch { return ''; }
  if (!/^https?:$/.test(u.protocol) || !DRIVE_HOSTS.has(u.hostname.toLowerCase())) return '';
  const key = u.searchParams.get('resourcekey');
  const tail = key && ID.test(key) ? `?resourcekey=${key}` : '';
  const file = u.pathname.match(/\/file\/(?:u\/\d+\/)?d\/([^/]+)/);
  if (file && ID.test(file[1])) return `https://drive.google.com/file/d/${file[1]}/view${tail}`;
  const folder = u.pathname.match(/^\/drive\/(?:u\/\d+\/)?folders\/([^/]+)/);
  if (folder && ID.test(folder[1])) return `https://drive.google.com/drive/folders/${folder[1]}${tail}`;
  const id = u.searchParams.get('id');
  if (/^\/(open|uc)$/.test(u.pathname) && id && ID.test(id)) return `https://drive.google.com/open?id=${id}`;
  return '';
}

/**
 * One answer from Google, read without signing in:
 * 'open' | 'private' | 'unknown', or { next } to follow a redirect.
 */
export function readAnswer(status, location, from) {
  if (status === 200) return 'open';
  if (status === 401) return 'private';
  if (status >= 300 && status < 400 && location) {
    let to;
    try { to = new URL(location, from); } catch { return 'unknown'; }
    if (to.protocol !== 'https:') return 'unknown';
    // Sent to a sign-in page: only people with an account it was shared with get in.
    if (to.hostname === 'accounts.google.com') return 'private';
    if (DRIVE_HOSTS.has(to.hostname)) return { next: to.href };
  }
  return 'unknown';
}

async function checkOne(link, fetchImpl) {
  let url = driveCheckUrl(link);
  if (!url) return 'unknown';
  try {
    for (let hop = 0; hop < MAX_HOPS; hop++) {
      const res = await fetchImpl(url, { redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(TIMEOUT_MS) });
      const answer = readAnswer(res.status, res.headers.get('location'), url);
      // Only the status matters. Don't download the page.
      res.body?.cancel?.().catch?.(() => {});
      if (typeof answer === 'string') return answer;
      url = answer.next;
    }
  } catch {
    // Timed out or no connection: no answer, so no warning.
  }
  return 'unknown';
}

/** { [link]: 'open' | 'private' | 'unknown' } for the Drive links in a list. */
export async function checkFilmLinks(links, fetchImpl = fetch) {
  const todo = [...new Set((Array.isArray(links) ? links : []).filter((l) => typeof l === 'string' && driveCheckUrl(l)))].slice(0, MAX_LINKS);
  const out = {};
  for (let i = 0; i < todo.length; i += AT_ONCE) {
    const batch = todo.slice(i, i + AT_ONCE);
    const answers = await Promise.all(batch.map((l) => checkOne(l, fetchImpl)));
    batch.forEach((l, n) => { out[l] = answers[n]; });
  }
  return out;
}

/** The Film Locker's heading, or '' when every clip is fine as far as we know. */
export function lockerHeading(privateCount, total) {
  if (!privateCount) return '';
  if (total === 1) return 'Coaches can’t open your clip yet';
  if (privateCount === 2 && total === 2) return 'Coaches can’t open either of your clips';
  if (privateCount === total) return `Coaches can’t open any of your ${total} clips`;
  return `Coaches can’t open ${privateCount} of your ${total} clips`;
}
