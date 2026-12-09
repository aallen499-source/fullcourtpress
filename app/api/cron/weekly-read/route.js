// The Monday business read (added 2026-12-08). See lib/weekly-read.js.
//
// Started on Mondays by the noon health cron (/api/cron/health), as its own
// request, away from the morning drafts so the Claude calls don't pile up in
// the same minute. Writes last week's read, saves it for /outreach and emails
// it to Angela. Nothing goes to families.

import { createAdminClient } from '@/lib/supabase-admin';
import { makeWeeklyRead } from '@/lib/weekly-read';

export const maxDuration = 60;
export const dynamic = 'force-dynamic';

function isAuthorized(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return request.headers.get('authorization') === `Bearer ${secret}`;
}

export async function GET(request) {
  if (!isAuthorized(request)) return new Response('Unauthorized', { status: 401 });
  if (!process.env.ANTHROPIC_API_KEY) {
    console.log('[cron/weekly-read] skipped: no ANTHROPIC_API_KEY');
    return Response.json({ skipped: 'no ANTHROPIC_API_KEY' });
  }
  try {
    const out = await makeWeeklyRead({ admin: createAdminClient(), email: true });
    console.log(`[cron/weekly-read] ${JSON.stringify(out)}`);
    return Response.json(out);
  } catch (err) {
    console.error(`[cron/weekly-read] ${err?.message || err}`);
    return Response.json({ error: String(err?.message || err) }, { status: 500 });
  }
}
