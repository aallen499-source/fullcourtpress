// Give an account two weeks of the full plan, no card (added 2026-12-07).
//
// Angela's thank-you to the families using RecruitGrid the most. The gift is
// an ordinary subscriptions row (plan "Athlete gift", status active, an end
// date 14 days out), so the app, the database limits and Coach Finder all
// treat it like any plan with a fixed end, and it ends on its own. See
// lib/plan-access.js. Three days before the end the reminders cron sends
// lib/emails/gift-ending.js with a button to keep the plan.
//
// With --notes, each family's personal note from a drafts folder is saved on
// the account (auth app_metadata.rg_gift.note) so it shows, ready to send, in
// the Gift section of /outreach. A draft file looks like:
//
//   To: someone@example.com
//   Account: 0b71a7 (Football, class of 2028)
//   Subject: Cal Poly opened your profile
//
//   Hi Massimo, ...
//
// Usage (from the site folder). Dry run unless --yes:
//   node scripts/grant-gift.mjs <account id or first 6+ characters> [...]
//   node scripts/grant-gift.mjs --notes "<drafts folder>" [--yes]
//
// Refuses an account that already pays, already has a gift that hasn't ended,
// or is one of Angela's own. Reads SUPABASE_SERVICE_ROLE_KEY from .env.local
// and never prints it.

import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { GIFT_PLAN, GIFT_DAYS, hasPaidAccess, hasPaidPlan, isGiftPlan } from '../lib/plan-access.js';

const env = Object.fromEntries(
  fs.readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
    .split('\n').filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim().replace(/^"|"$/g, '')])
);
const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });

const args = process.argv.slice(2);
const yes = args.includes('--yes');
const notesAt = args.indexOf('--notes');
const notesDir = notesAt >= 0 ? args[notesAt + 1] : null;
const ids = args.filter((a, i) => !a.startsWith('--') && (notesAt < 0 || i !== notesAt + 1));

/** "Account: 0b71a7 ..." + "Subject: ..." + blank line + body. */
function parseDraft(text) {
  const [head, ...rest] = text.replace(/\r\n/g, '\n').split('\n\n');
  const field = (name) => (head.match(new RegExp(`^${name}:\\s*(.+)$`, 'm')) || [])[1]?.trim() || '';
  return { account: field('Account').split(/\s+/)[0], subject: field('Subject'), body: rest.join('\n\n').trim() };
}

const wanted = [];
for (const id of ids) wanted.push({ id, note: null });
if (notesDir) {
  for (const f of fs.readdirSync(notesDir).filter((f) => f.endsWith('.txt')).sort()) {
    const d = parseDraft(fs.readFileSync(path.join(notesDir, f), 'utf8'));
    if (!d.account) continue; // "Read me first.txt"
    if (!d.subject || !d.body) { console.log(`skip ${f}: no subject or body`); continue; }
    wanted.push({ id: d.account, note: { subject: d.subject, body: d.body }, file: f });
  }
}
if (!wanted.length) {
  console.log('usage: node scripts/grant-gift.mjs <account id> [...] | --notes "<folder>"  [--yes]');
  process.exit(1);
}

let users = [];
for (let page = 1; page < 20; page++) {
  const { data, error } = await sb.auth.admin.listUsers({ page, perPage: 200 });
  if (error) throw error;
  users = users.concat(data.users);
  if (data.users.length < 200) break;
}

const now = Date.now();
const ends = new Date(now + GIFT_DAYS * 24 * 60 * 60 * 1000).toISOString();
let problems = 0;
const plan = [];
for (const w of wanted) {
  const key = String(w.id).toLowerCase();
  const matches = key.length >= 6 ? users.filter((u) => u.id.startsWith(key)) : [];
  if (matches.length !== 1) { console.log(`NO  ${w.id}: ${matches.length ? 'more than one account matches' : 'no account matches'}`); problems++; continue; }
  const u = matches[0];
  const [{ data: profile }, { data: sub }] = await Promise.all([
    sb.from('profiles').select('name, is_owner').eq('id', u.id).maybeSingle(),
    sb.from('subscriptions').select('plan, status, current_period_end').eq('user_id', u.id).maybeSingle(),
  ]);
  const who = `${u.id.slice(0, 6)} ${profile?.name || '(no name)'}`;
  if (profile?.is_owner) { console.log(`NO  ${who}: an owner account`); problems++; continue; }
  if (hasPaidPlan(sub, now)) { console.log(`NO  ${who}: already pays (${sub.plan})`); problems++; continue; }
  if (hasPaidAccess(sub, now) && isGiftPlan(sub.plan)) { console.log(`NO  ${who}: already has a gift until ${sub.current_period_end.slice(0, 10)}`); problems++; continue; }
  plan.push({ u, who, note: w.note });
  console.log(`ok  ${who}${w.note ? `  note: "${w.note.subject}"` : ''}`);
}

console.log(`\n${plan.length} to gift, ending ${ends}${problems ? `, ${problems} refused` : ''}`);
if (!yes) { console.log('Dry run. Add --yes to give the gifts.'); process.exit(problems ? 1 : 0); }

for (const { u, who, note } of plan) {
  const { error } = await sb.from('subscriptions').upsert(
    { user_id: u.id, plan: GIFT_PLAN, status: 'active', current_period_end: ends, updated_at: new Date().toISOString(), reminder_sent_at: null },
    { onConflict: 'user_id' }
  );
  if (error) { console.log(`FAILED ${who}: ${error.message}`); continue; }
  const rg_gift = { granted_at: new Date().toISOString(), ends, ...(note ? { note } : {}) };
  const { error: metaErr } = await sb.auth.admin.updateUserById(u.id, { app_metadata: { ...(u.app_metadata || {}), rg_gift } });
  console.log(metaErr ? `gifted ${who}, but the note wasn't saved: ${metaErr.message}` : `gifted ${who}`);
}
