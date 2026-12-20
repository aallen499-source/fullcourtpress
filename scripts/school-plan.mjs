// Set up (or change) a School / club plan after the school pays (2026-12-20).
//
// The coach account gets the plan "Team / Club School" for a year, and their
// team holds as many athletes as the school paid for. Everything else works
// like the Team plan: the coach creates the team in the app (Team tab), shares
// the invite link, and every athlete who joins gets the full plan to the same
// end date. See lib/school-plan.js and supabase/95-school-plan.sql.
//
// Usage (from the site folder). Dry run unless --yes:
//
//   node scripts/school-plan.mjs --coach <email or account id> --athletes 12 --start 2027-01-05
//       [--school "Sample High School"] [--director <email or account id>] [--note "PO 1234"] [--yes]
//
//   --start      the first day of the school year; the plan ends the same day
//                next year. Access begins now either way, so families can join
//                over break. Leave it off to keep the current end date (for
//                example when only adding athletes).
//   --athletes   how many athletes the team holds (12 for $480, +1 per $40).
//   --school     groups this coach's team under a school, created if new.
//   --director   who sees every team in that school (counts only). Can be the
//                coach themselves.
//
// Refuses an owner account, any account that isn't a coach account, and one
// that pays for an athlete plan (that would overwrite what they bought). Reads
// SUPABASE_SERVICE_ROLE_KEY from .env.local and never prints it.
import fs from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import { SCHOOL_PLAN, yearEnd } from '../lib/school-plan.js';
import { extendTeamMembers } from '../lib/team-access.js';
import { hasPaidPlan } from '../lib/plan-access.js';

const env = Object.fromEntries(
  fs.readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
    .split('\n').filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1).replace(/^["']|["']$/g, '')]; })
);
const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : undefined; };
const yes = args.includes('--yes');
const coachKey = flag('coach');
const athletes = flag('athletes') ? Number(flag('athletes')) : undefined;
const start = flag('start');
const schoolName = flag('school');
const directorKey = flag('director');
const note = flag('note');

if (!coachKey || (athletes !== undefined && !(Number.isInteger(athletes) && athletes >= 1 && athletes <= 200))) {
  console.log('usage: node scripts/school-plan.mjs --coach <email or id> --athletes <n> --start YYYY-MM-DD [--school "..."] [--director <email or id>] [--note "..."] [--yes]');
  process.exit(1);
}
if (start && !/^\d{4}-\d{2}-\d{2}$/.test(start)) { console.log('--start must look like 2027-01-05'); process.exit(1); }
if (directorKey && !schoolName) { console.log('--director needs --school'); process.exit(1); }

let users = [];
for (let page = 1; page < 20; page++) {
  const { data, error } = await sb.auth.admin.listUsers({ page, perPage: 200 });
  if (error) throw error;
  users = users.concat(data.users);
  if (data.users.length < 200) break;
}
function findUser(key) {
  const k = String(key).toLowerCase().trim();
  const m = k.includes('@') ? users.filter((u) => (u.email || '').toLowerCase() === k) : k.length >= 6 ? users.filter((u) => u.id.startsWith(k)) : [];
  return m.length === 1 ? m[0] : null;
}

const coach = findUser(coachKey);
if (!coach) { console.log(`NO  coach ${coachKey}: no single account matches`); process.exit(1); }
const [{ data: profile }, { data: sub }, { data: existing }, { data: team }] = await Promise.all([
  sb.from('profiles').select('name, role, is_owner, sport').eq('id', coach.id).maybeSingle(),
  sb.from('subscriptions').select('plan, status, current_period_end').eq('user_id', coach.id).maybeSingle(),
  sb.from('school_plans').select('*').eq('owner_id', coach.id).maybeSingle(),
  sb.from('teams').select('id, name').eq('owner_id', coach.id).maybeSingle(),
]);
const who = `${coach.id.slice(0, 6)} ${profile?.name || '(no name)'}`;
if (profile?.is_owner) { console.log(`NO  ${who}: an owner account`); process.exit(1); }
if (profile?.role !== 'coach') { console.log(`NO  ${who}: an ${profile?.role || 'unset'} account, not a coach. The coach signs up with their own email and picks "I'm a club/team coach".`); process.exit(1); }
const isSchool = /school/i.test(sub?.plan || '');
const isTeam = /team.*club/i.test(sub?.plan || '');
if (hasPaidPlan(sub) && !isTeam) { console.log(`NO  ${who}: pays for ${sub.plan}. Use a separate coach account (a different email).`); process.exit(1); }

let end = start ? yearEnd(start) : (isSchool ? sub.current_period_end : null);
if (!end) { console.log(`NO  ${who}: no school plan yet, so --start is needed`); process.exit(1); }
const limit = athletes ?? existing?.max_athletes ?? 12;

let director = null;
if (directorKey) {
  director = findUser(directorKey);
  if (!director) { console.log(`NO  director ${directorKey}: no single account matches`); process.exit(1); }
}

const { count: members } = team ? await sb.from('profiles').select('id', { count: 'exact', head: true }).eq('team_id', team.id) : { count: 0 };
console.log(`coach     ${who}`);
console.log(`now       ${sub ? `${sub.plan} · ${sub.status}${sub.current_period_end ? ` · ends ${sub.current_period_end.slice(0, 10)}` : ''}` : 'no plan'}`);
console.log(`plan      ${SCHOOL_PLAN} · active now · ends ${end.slice(0, 10)}`);
console.log(`athletes  ${limit}${team ? ` (team "${team.name}" has ${members} now)` : ' (no team yet: the coach creates it on the Team tab)'}`);
if (team && members > limit) console.log(`WARNING   the team already has ${members}, more than ${limit}. Nobody is removed, but no one new can join.`);
if (schoolName) console.log(`school    ${schoolName}${director ? ` · director ${director.id.slice(0, 6)}` : ''}`);
if (note) console.log(`note      ${note}`);
if (!yes) { console.log('\nDry run. Add --yes to set it up.'); process.exit(0); }

let orgId = existing?.org_id || null;
if (schoolName) {
  const { data: found } = await sb.from('school_orgs').select('id, director_id').ilike('name', schoolName).maybeSingle();
  if (found) {
    orgId = found.id;
    if (director && found.director_id !== director.id) await sb.from('school_orgs').update({ director_id: director.id }).eq('id', orgId);
  } else {
    const { data: made, error } = await sb.from('school_orgs').insert({ name: schoolName, director_id: director?.id || null }).select('id').single();
    if (error) { console.log(`FAILED school: ${error.message}`); process.exit(1); }
    orgId = made.id;
  }
}

const { error: subErr } = await sb.from('subscriptions').upsert(
  {
    user_id: coach.id,
    plan: SCHOOL_PLAN,
    status: 'active',
    current_period_end: end,
    updated_at: new Date().toISOString(),
    ...(sub?.current_period_end !== end ? { reminder_sent_at: null } : {}),
  },
  { onConflict: 'user_id' }
);
if (subErr) { console.log(`FAILED plan: ${subErr.message}`); process.exit(1); }

const { error: spErr } = await sb.from('school_plans').upsert(
  { owner_id: coach.id, max_athletes: limit, org_id: orgId, starts_on: start || existing?.starts_on || null, note: note ?? existing?.note ?? null, updated_at: new Date().toISOString() },
  { onConflict: 'owner_id' }
);
if (spErr) { console.log(`FAILED school plan row: ${spErr.message}`); process.exit(1); }

const moved = await extendTeamMembers(sb, coach.id);
console.log(`\nset up ${who}: ${SCHOOL_PLAN} to ${end.slice(0, 10)}, ${limit} athletes${orgId ? `, school ${schoolName || orgId.slice(0, 6)}` : ''}${moved ? `, ${moved} athletes moved to the new end date` : ''}`);
