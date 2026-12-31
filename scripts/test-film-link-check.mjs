// Private Google Drive clips (lib/film-link-check.js, Dec 31 2026).
// Google is pretend here: no test ever opens a real link.
// Run: node scripts/test-film-link-check.mjs
import { createJiti } from 'jiti';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const mocks = `${root}/scripts/fixtures/coach-send-mocks.mjs`;
const jiti = createJiti(import.meta.url, { alias: { '@/lib/supabase-server': mocks, '@/lib/supabase-admin': mocks, '@': root }, moduleCache: true, fsCache: false });
const { MAX_LINKS, checkFilmLinks, driveCheckUrl, lockerHeading, readAnswer } = await jiti.import(`${root}/lib/film-link-check.js`);
let failed = 0;
const ok = (name, cond) => { console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${name}`); if (!cond) failed++; };

const A = '1aB2cD3eF4gH5iJ6kL7mN8oP9qR0sT1uV';
const view = `https://drive.google.com/file/d/${A}/view`;

// Which links are looked at, and at what address
ok('a shared file', driveCheckUrl(`${view}?usp=sharing`) === view);
ok('a file from the Drive list', driveCheckUrl(`${view}?usp=drive_link`) === view);
ok('spaces around it', driveCheckUrl(`  ${view} `) === view);
ok('a second signed-in account', driveCheckUrl(`https://drive.google.com/file/u/1/d/${A}/view`) === view);
ok('the old open?id= form', driveCheckUrl(`https://drive.google.com/open?id=${A}`) === `https://drive.google.com/open?id=${A}`);
ok('a folder', driveCheckUrl(`https://drive.google.com/drive/u/0/folders/${A}?usp=sharing`) === `https://drive.google.com/drive/folders/${A}`);
ok('an older file keeps its resource key', driveCheckUrl(`${view}?usp=sharing&resourcekey=0-abcDEF123456`) === `${view}?resourcekey=0-abcDEF123456`);
for (const [what, link] of [
  ['Hudl', 'https://www.hudl.com/video/3/1/abc'], ['YouTube', 'https://youtu.be/abcdefghijk'], ['nothing', ''], ['no link at all', null], ['half a link', 'drive.google.com/file'],
  ['the Drive home page', 'https://drive.google.com/drive/my-drive'], ['a lookalike host', `https://drive.google.com.evil.example/file/d/${A}/view`],
  ['a host before an @', `https://drive.google.com@evil.example/file/d/${A}/view`], ['another scheme', `ftp://drive.google.com/file/d/${A}/view`],
  ['an address inside the network', 'http://169.254.169.254/file/d/aaaaaaaaaaaaaaa/view'], ['an id with other characters', 'https://drive.google.com/file/d/..%2f..%2fsecret-page/view'],
]) ok(`not looked at: ${what}`, driveCheckUrl(link) === '');

// What Google's answer means
ok('200 is open', readAnswer(200, null, view) === 'open');
ok('401 is private', readAnswer(401, null, view) === 'private');
ok('sent to sign in is private', readAnswer(302, 'https://accounts.google.com/v3/signin/identifier?x=1', view) === 'private');
ok('moved within Drive is followed', readAnswer(303, `/file/d/${A}/view`, 'https://drive.google.com/open?id=x').next === view);
ok('sent anywhere else: no answer', readAnswer(302, 'https://evil.example/', view) === 'unknown' && readAnswer(302, 'https://www.google.com/sorry/index', view) === 'unknown');
for (const s of [403, 404, 429, 500, 503]) ok(`${s} never raises the warning`, readAnswer(s, null, view) === 'unknown');

// A whole list
const asked = [];
let busy = 0, most = 0;
const pretend = (answers) => async (url, o) => {
  asked.push(url); busy++; most = Math.max(most, busy);
  await new Promise((r) => setTimeout(r, 2));
  busy--;
  if (o.redirect !== 'manual') throw new Error('must not follow redirects on its own');
  const a = answers(url);
  if (a instanceof Error) throw a;
  return new Response(a.status === 200 ? 'page' : null, a);
};
const id = (n) => `clip${String(n).padStart(12, '0')}`;
const link = (n) => `https://drive.google.com/file/d/${id(n)}/view?usp=sharing`;
let r = await checkFilmLinks([link(1), link(2), link(3), link(4), link(1), 'https://youtu.be/abcdefghijk'], pretend((u) => (u.includes(id(1)) ? { status: 401 } : u.includes(id(2)) ? { status: 200 } : u.includes(id(3)) ? new Error('timed out') : { status: 404 })));
ok('private, open, no connection, deleted', r[link(1)] === 'private' && r[link(2)] === 'open' && r[link(3)] === 'unknown' && r[link(4)] === 'unknown');
ok('the same link is asked about once, and YouTube never', asked.length === 4 && Object.keys(r).length === 4);
r = await checkFilmLinks([`https://drive.google.com/open?id=${id(5)}`], pretend((u) => (u.includes('open?id=') ? { status: 303, headers: { location: `/file/d/${id(5)}/view` } } : { status: 401 })));
ok('a private file behind open?id=', Object.values(r)[0] === 'private');
asked.length = 0;
r = await checkFilmLinks([link(6)], pretend(() => ({ status: 302, headers: { location: `/file/d/${id(6)}/view` } })));
ok('going round in circles stops', Object.values(r)[0] === 'unknown' && asked.length <= 5);
asked.length = 0; most = 0;
await checkFilmLinks(Array.from({ length: 90 }, (_, n) => link(n)), pretend(() => ({ status: 200 })));
ok(`never more than ${MAX_LINKS} links, or 10 at once`, asked.length === MAX_LINKS && most <= 10);
ok('nonsense in the list is ignored', Object.keys(await checkFilmLinks([null, 7, {}, ''], pretend(() => ({ status: 401 })))).length === 0 && Object.keys(await checkFilmLinks('x')).length === 0);

// The heading
ok('no private clips: no heading', lockerHeading(0, 3) === '');
ok('one clip', lockerHeading(1, 1) === 'Coaches can’t open your clip yet');
ok('some', lockerHeading(2, 3) === 'Coaches can’t open 2 of your 3 clips');
ok('both', lockerHeading(2, 2) === 'Coaches can’t open either of your clips');
ok('all', lockerHeading(7, 7) === 'Coaches can’t open any of your 7 clips');

// The endpoint
const { world } = await jiti.import(mocks);
const { POST } = await jiti.import(`${root}/app/api/film-check/route.js`);
const real = globalThis.fetch;
globalThis.fetch = pretend(() => ({ status: 401 }));
const post = (body) => POST(new Request('https://recruitgrid.app/api/film-check', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) }));
world.user = null;
ok('signed out: refused', (await post({ links: [link(1)] })).status === 401);
world.user = { id: 'u1' };
ok('no list: refused', (await post({})).status === 400 && (await post('{')).status === 400);
const res = await post({ links: [link(1)] });
ok('signed in: answered, never cached', res.status === 200 && (await res.json()).results[link(1)] === 'private' && /no-store/.test(res.headers.get('cache-control')));
globalThis.fetch = real;

console.log(failed ? `\n${failed} failed` : '\nAll good.');
process.exit(failed ? 1 : 0);
