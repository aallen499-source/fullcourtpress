// Tests for lib/school-plan.js (School / club plan, Dec 20 2026).
// A fake database stands in for Supabase, so nothing real is read or written.
import assert from 'node:assert/strict';
import { SCHOOL_PLAN, isSchoolPlan, yearEnd, teamLimit, schoolsFor } from '../lib/school-plan.js';

let passed = 0;
const t = async (name, fn) => { await fn(); passed += 1; console.log(`ok  ${name}`); };

// A tiny query builder over in-memory tables: select / eq / in / order /
// maybeSingle, enough for lib/school-plan.js and lib/team-progress.js.
function fakeDb(tables) {
  return {
    from(name) {
      let rows = [...(tables[name] || [])];
      const q = {
        select() { return q; },
        eq(k, v) { rows = rows.filter((r) => r[k] === v); return q; },
        in(k, vs) { rows = rows.filter((r) => vs.includes(r[k])); return q; },
        order(k) { rows.sort((a, b) => String(a[k]).localeCompare(String(b[k]))); return q; },
        maybeSingle() { return Promise.resolve({ data: rows[0] || null, error: null }); },
        then(res, rej) { return Promise.resolve({ data: rows, error: null }).then(res, rej); },
      };
      return q;
    },
  };
}

const NOW = Date.parse('2027-02-01T12:00:00Z');
const DAY = 86400000;
const iso = (ms) => new Date(ms).toISOString();

await t('the school plan name still counts as a Team / Club plan everywhere', () => {
  assert.ok(/^team.*club/i.test(SCHOOL_PLAN));
  assert.ok(isSchoolPlan(SCHOOL_PLAN));
  assert.ok(!isSchoolPlan('Team / Club'));
  assert.ok(!isSchoolPlan('Team/Club Pass'));
  assert.ok(!isSchoolPlan('Team Member'));
  assert.ok(!isSchoolPlan(''));
});

await t('a year runs to the end of the same day next year', () => {
  assert.equal(yearEnd('2027-01-05'), '2028-01-05T23:59:59.000Z');
  assert.equal(yearEnd('2028-02-29'), '2029-03-01T23:59:59.000Z');
  assert.equal(yearEnd('not a date'), null);
});

await t('a coach with no school plan holds 12, a school coach holds what was paid for', async () => {
  const db = fakeDb({ school_plans: [{ owner_id: 'c2', max_athletes: 20 }] });
  assert.equal(await teamLimit(db, 'c1'), 12);
  assert.equal(await teamLimit(db, 'c2'), 20);
});

await t('someone who directs no school sees nothing', async () => {
  assert.deepEqual(await schoolsFor(fakeDb({}), 'nobody', NOW), []);
});

const db = fakeDb({
  school_orgs: [{ id: 'o1', name: 'Sample High School', director_id: 'dir' }],
  school_plans: [
    { owner_id: 'fb', max_athletes: 20, org_id: 'o1' },
    { owner_id: 'vb', max_athletes: 12, org_id: 'o1' },
    { owner_id: 'bb', max_athletes: 12, org_id: 'o1' },
    { owner_id: 'other', max_athletes: 12, org_id: 'o2' },
  ],
  teams: [
    { id: 't-fb', name: 'Sample Football', owner_id: 'fb' },
    { id: 't-vb', name: 'Sample Volleyball', owner_id: 'vb' },
  ],
  profiles: [
    { id: 'fb', name: 'Jordan Coach', sport: 'Football' },
    { id: 'vb', name: 'Casey Coach', sport: 'Volleyball' },
    { id: 'bb', name: '', sport: 'Basketball' },
    { id: 'a1', name: 'Sample One', team_id: 't-fb', team_share_progress: true, created_at: iso(NOW - 40 * DAY) },
    { id: 'a2', name: 'Sample Two', team_id: 't-fb', team_share_progress: false, created_at: iso(NOW - 40 * DAY) },
    { id: 'a3', name: 'Sample Three', team_id: 't-vb', team_share_progress: true, created_at: iso(NOW - 40 * DAY) },
  ],
  subscriptions: [
    { user_id: 'fb', status: 'active', current_period_end: '2028-01-05T23:59:59.000Z' },
    { user_id: 'vb', status: 'active', current_period_end: '2028-01-05T23:59:59.000Z' },
  ],
  coaches: [
    { user_id: 'a1', status: 'emailed', created_at: iso(NOW - 30 * DAY), last_emailed_at: iso(NOW - 2 * DAY) },
    { user_id: 'a1', status: 'responded', created_at: iso(NOW - 30 * DAY), last_emailed_at: iso(NOW - 20 * DAY), status_changed_at: iso(NOW - 3 * DAY) },
    { user_id: 'a1', status: 'not_contacted', created_at: iso(NOW - 30 * DAY) },
    { user_id: 'a2', status: 'emailed', created_at: iso(NOW - 30 * DAY), last_emailed_at: iso(NOW - 2 * DAY) },
    { user_id: 'a3', status: 'emailed', created_at: iso(NOW - 10 * DAY), last_emailed_at: iso(NOW - 9 * DAY) },
  ],
  user_camps: [{ user_id: 'a3', created_at: iso(NOW - 5 * DAY) }],
});

await t('the director sees every team in the school, and only that school', async () => {
  const [s, ...more] = await schoolsFor(db, 'dir', NOW);
  assert.equal(more.length, 0);
  assert.equal(s.name, 'Sample High School');
  assert.deepEqual(s.teams.map((x) => x.name), ['Sample Football', 'Sample Volleyball', '']);
});

await t('a team not set up yet shows its spots and coach, with no numbers', async () => {
  const [s] = await schoolsFor(db, 'dir', NOW);
  const bb = s.teams.find((x) => !x.created);
  assert.equal(bb.limit, 12);
  assert.equal(bb.coach, 'Coach');
  assert.equal(bb.sport, 'Basketball');
  assert.equal(bb.totals, null);
});

await t('team totals count only athletes who share, and never list athletes', async () => {
  const [s] = await schoolsFor(db, 'dir', NOW);
  const fb = s.teams.find((x) => x.name === 'Sample Football');
  assert.equal(fb.coach, 'Jordan');
  assert.equal(fb.limit, 20);
  assert.equal(fb.totals.athletes, 2);
  assert.equal(fb.totals.sharing, 1);
  assert.equal(fb.totals.schools, 3);
  assert.equal(fb.totals.emailed, 2);
  assert.equal(fb.totals.replies, 1);
  assert.ok(!('members' in fb));
  assert.ok(!JSON.stringify(s).includes('Sample One'));
  assert.ok(!JSON.stringify(s).includes('Sample Two'));
});

await t('school totals add up the teams', async () => {
  const [s] = await schoolsFor(db, 'dir', NOW);
  assert.equal(s.totals.athletes, 3);
  assert.equal(s.totals.sharing, 2);
  assert.equal(s.totals.schools, 4);
  assert.equal(s.totals.emailed, 3);
  assert.equal(s.totals.replies, 1);
  assert.equal(s.totals.camps, 1);
});

console.log(`\n${passed} passed`);
