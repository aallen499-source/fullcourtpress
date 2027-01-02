// Accounts below freshman year (lib/young-pause.js). The database is pretend:
// nothing real is read or changed.
// Run: node scripts/test-young-pause.mjs
import { createJiti } from 'jiti';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const jiti = createJiti(import.meta.url, { alias: { '@': root }, moduleCache: true, fsCache: false });
const { SWITCHES, youngPause } = await jiti.import(`${root}/lib/young-pause.js`);
let failed = 0;
const ok = (name, cond) => { console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${name}`); if (!cond) failed++; };
const src = (f) => readFileSync(`${root}/${f}`, 'utf8');

const jan2 = new Date(2027, 0, 2, 6), jul31 = new Date(2027, 6, 31, 6), aug1 = new Date(2027, 7, 1, 6), aug28 = new Date(2028, 7, 1, 6);
const DEFAULTS = { email_reminders: true, email_challenge: true, email_product_updates: true, email_newsletter: false, email_open_alerts: true };
const person = (id, grad_year, more = {}) => ({ id, role: 'athlete', grad_year, public_published: true, ...DEFAULTS, ...more });
const flags = (p) => SWITCHES.map((k) => (p[k] ? 1 : 0)).join('');

function pretend(people, { noMeta = false, noUpdate = false } = {}) {
  const meta = {}; const log = [];
  const admin = {
    from: (t) => {
      if (t !== 'profiles') throw new Error(`unexpected table ${t}`);
      let patch = null;
      const q = {
        select: () => q, order: () => q,
        range: async (a, b) => ({ data: people.slice(a, b + 1).map((p) => ({ ...p })), error: null }),
        update: (p) => { patch = p; return q; },
        eq: async (c, id) => {
          if (c !== 'id') throw new Error('wrong column');
          if (noUpdate) return { error: { message: 'down' } };
          Object.assign(people.find((p) => p.id === id), patch); log.push([id, patch]); return { data: null, error: null };
        },
      };
      return q;
    },
    auth: { admin: {
      getUserById: async (id) => ({ data: { user: { id, app_metadata: meta[id] || {} } }, error: null }),
      updateUserById: async (id, { app_metadata }) => {
        if (noMeta) return { data: null, error: { message: 'down' } };
        meta[id] = { provider: 'google', ...meta[id], ...app_metadata }; return { data: {}, error: null };
      },
    } },
  };
  return { admin, meta, log };
}

const people = [person('eighth', '2031'), person('seventh', '2032', { email_newsletter: true, email_reminders: false }), person('fresh', '2030'), person('senior', '2027'), person('blank', null), person('coach', '2031', { role: 'coach' }), person('quiet', '2029', Object.fromEntries(SWITCHES.map((k) => [k, false])))];
const by = (id) => people.find((p) => p.id === id);
const world = pretend(people);

let r = await youngPause(world.admin, jan2);
ok('8th and 7th graders are paused', r.paused === 2 && r.reopened === 0 && r.failed === 0 && flags(by('eighth')) === '00000' && flags(by('seventh')) === '00000');
ok('nobody else is touched', world.log.length === 2 && ['fresh', 'senior', 'blank', 'coach'].every((id) => flags(by(id)) === '11101'));
ok('only the email switches change', world.log.every(([, patch]) => Object.keys(patch).sort().join() === [...SWITCHES].sort().join()) && by('eighth').public_published === true);
r = await youngPause(world.admin, jan2);
ok('the next day does nothing', r.paused === 0 && r.reopened === 0 && world.log.length === 2);
by('seventh').email_open_alerts = true;
await youngPause(world.admin, jul31);
ok('an email turned back on during the pause is turned off again, and their first choices are kept', flags(by('seventh')) === '00000' && world.meta.seventh.rg_pause.email_newsletter === true && world.meta.seventh.rg_pause.email_reminders === false);
r = await youngPause(world.admin, aug1);
ok('August 1: the 8th grader is back exactly as before', r.reopened === 1 && flags(by('eighth')) === '11101' && world.meta.eighth.rg_pause === null && flags(by('seventh')) === '00000');
r = await youngPause(world.admin, aug28);
ok('a year later the 7th grader is too', r.reopened === 1 && flags(by('seventh')) === '01111');
ok('someone who turned every email off themselves stays off', flags(by('quiet')) === '00000');

const fixed = [person('typo', '2031')]; const w2 = pretend(fixed);
await youngPause(w2.admin, jan2); fixed[0].grad_year = '2030'; r = await youngPause(w2.admin, jan2);
ok('a corrected year reopens the next morning', r.reopened === 1 && flags(fixed[0]) === '11101');
const stuck = [person('x', '2031')]; const w3 = pretend(stuck, { noMeta: true }); r = await youngPause(w3.admin, jan2);
ok('can’t write down their choices: nothing changes, and it is reported', r.failed === 1 && r.paused === 0 && flags(stuck[0]) === '11101');
const stuck2 = [person('x', '2031')]; r = await youngPause(pretend(stuck2, { noUpdate: true }).admin, jan2);
ok('can’t save: reported, tried again tomorrow', r.failed === 1 && r.paused === 0);

const daily = src('app/api/cron/daily/route.js');
ok('it runs before every email job', daily.indexOf("['youngPause'") > 0 && daily.indexOf("['youngPause'") < daily.indexOf("['seasonGifts'"));
ok('profile pages and shared film check the year', ['app/[slug]/page.jsx', 'app/f/[shareId]/page.jsx'].every((f) => /beforeHighSchool\(profile\??\.grad_year\)\) return null/.test(src(f))));
ok('the app shows the come back page', /role !== 'coach' && beforeHighSchool\(profile\?\.grad_year\)\) return <YoungPause/.test(src('app/app/page.jsx')));
ok('nothing here deletes', !/delete|remove\(/i.test(src('lib/young-pause.js').replace(/^\/\/.*$/gm, '')));

if (failed) { console.log(`\n${failed} failed`); process.exit(1); }
console.log('\nyoung pause: all passed');
