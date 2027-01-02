// Accounts from before the freshmen and up rule (lib/grad-years.js, Jan 2027).
// Until August 1 before freshman year the app shows a "come back" page
// (app/app/YoungPause.jsx) and the profile and shared film links are not
// found. Both go by the graduation year, so they open again by themselves.
//
// Email is the part that needs a job: this runs first in the daily cron,
// turns every email switch off and remembers how they were, then puts them
// back once the athlete is a freshman (or the year is corrected). Nothing is
// ever deleted.
//
// Tests: scripts/test-young-pause.mjs
import { beforeHighSchool } from './grad-years';
import { all } from './list-notes';

export const SWITCHES = ['email_reminders', 'email_challenge', 'email_product_updates', 'email_newsletter', 'email_open_alerts'];

const must = ({ data, error }) => { if (error) throw new Error(error.message || String(error)); return data; };
const savedSwitches = async (admin, id) => must(await admin.auth.admin.getUserById(id))?.user?.app_metadata?.rg_pause || null;
const save = async (admin, id, rg_pause) => must(await admin.auth.admin.updateUserById(id, { app_metadata: { rg_pause } }));
const set = async (admin, id, patch) => must(await admin.from('profiles').update(patch).eq('id', id));

export async function youngPause(admin, now = new Date()) {
  const rows = await all(() => admin.from('profiles').select(`id, role, grad_year, ${SWITCHES.join(', ')}`).order('id'));
  const out = { paused: 0, reopened: 0, failed: 0 };
  for (const p of rows) {
    if (p.role === 'coach') continue;
    const young = beforeHighSchool(p.grad_year, now);
    const silent = SWITCHES.every((k) => p[k] === false);
    if (young === silent) continue;
    try {
      const before = await savedSwitches(admin, p.id);
      if (young) {
        // Written down first, so a failure here leaves the account as it was.
        // One already written down is kept: that was the family's own choice.
        if (!before) await save(admin, p.id, Object.fromEntries(SWITCHES.map((k) => [k, p[k] !== false])));
        await set(admin, p.id, Object.fromEntries(SWITCHES.map((k) => [k, false])));
        out.paused++;
      } else if (before) {
        // No record means they turned everything off themselves. Leave it.
        await set(admin, p.id, Object.fromEntries(SWITCHES.map((k) => [k, before[k] === true])));
        await save(admin, p.id, null);
        out.reopened++;
      }
    } catch (e) {
      console.error('[young-pause]', p.id, e?.message || e);
      out.failed++;
    }
  }
  return out;
}
