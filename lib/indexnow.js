// IndexNow: tells Bing (and Yandex, Seznam, Naver) the moment pages are new,
// instead of waiting for a crawl. Added Dec 10 2026 because ChatGPT search
// leans on Bing's index, and ChatGPT visitors sign up far more often than
// Google ones (5 of 50 tracked signups from 12 visits). Google ignores
// IndexNow; Search Console and the sitemap still cover Google.
//
// The key is not a secret: IndexNow proves we own the site by finding this
// same key at https://recruitgrid.app/<key>.txt (public/<key>.txt). Changing
// it means renaming that file too.
export const INDEXNOW_KEY = '44f9ae1fa0e6e8c8092a44a197ca9cc1';

const SITE = 'https://recruitgrid.app';
const ENDPOINT = 'https://api.indexnow.org/indexnow';

/** POST urls to IndexNow, 10,000 per request (its limit). Returns statuses. */
export async function submitToIndexNow(urls) {
  const list = [...new Set(urls)].filter((u) => u.startsWith(SITE + '/'));
  const statuses = [];
  for (let i = 0; i < list.length; i += 10000) {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: 'recruitgrid.app',
        key: INDEXNOW_KEY,
        keyLocation: `${SITE}/${INDEXNOW_KEY}.txt`,
        urlList: list.slice(i, i + 10000),
      }),
    });
    statuses.push(res.status);
  }
  return { submitted: list.length, statuses };
}
