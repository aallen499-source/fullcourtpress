// The morning list check, run by hand (added 2026-12-08). See lib/list-notes.js.
//
// Usage, from the site folder:
//   node scripts/list-notes.mjs                 who would get a note today, and why (no Claude, nothing saved)
//   node scripts/list-notes.mjs --facts 6a677d  the exact facts Claude would get for one account
//   node scripts/list-notes.mjs --write [--limit 3]
//                                               draft notes with Claude and save them for /outreach
//
// --write needs ANTHROPIC_API_KEY in .env.local. Reads SUPABASE_SERVICE_ROLE_KEY
// from .env.local and never prints either.

import fs from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const env = Object.fromEntries(
  fs.readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
    .split('\n').filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim().replace(/^"|"$/g, '')])
);
if (env.ANTHROPIC_API_KEY) process.env.ANTHROPIC_API_KEY = env.ANTHROPIC_API_KEY;

const { draftListNotes } = await import('../lib/list-notes.js');
const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });

const args = process.argv.slice(2);
const arg = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
const write = args.includes('--write');
const factsFor = arg('--facts');
const limit = Number(arg('--limit')) || (write ? 3 : 50);

if (write && !process.env.ANTHROPIC_API_KEY) {
  console.log('No ANTHROPIC_API_KEY in .env.local, so nothing can be drafted here yet.');
  process.exit(1);
}

const res = await draftListNotes({ admin, limit, dryRun: !write });

if (factsFor) {
  const hit = res.notes.find((n) => n.userId.startsWith(factsFor));
  console.log(hit ? JSON.stringify(hit.facts, null, 2) : `${factsFor} is not on today's list.`);
  process.exit(0);
}

console.log(`${res.checked} stalled accounts checked, ${res.worth} worth a note${write ? `, ${res.drafted} drafted` : ''}\n`);
for (const n of res.notes) {
  if (!write) {
    const f = n.facts;
    const a = f.athlete;
    console.log(`${n.userId.slice(0, 6)}  score ${n.score}  ${a.firstName || '(no name)'}  ${a.sport} ${a.classOf}  ${a.state}  ${f.list.length} schools`);
    for (const x of f.findings) console.log(`    ${x.id}: ${JSON.stringify(x.schools ?? x.missing ?? '')}`);
    if (f.nearby.length) console.log(`    nearby: ${f.nearby.length} programs`);
  } else {
    console.log(`${n.userId.slice(0, 6)}  ${n.ok ? `drafted${n.warnings ? ` (${n.warnings} warning)` : ''}` : `FAILED: ${n.error}`}`);
  }
}
if (write && res.drafted) console.log('\nDrafts are on /outreach under "List check".');
