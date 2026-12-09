// The morning drafts for /outreach (added 2026-12-08): gift check-ins and the
// list check. See lib/morning-notes.js.
//
// Started by /api/cron/daily after its own jobs and heartbeat are done, as its
// own request, so a slow Claude call can never hold up the reminder emails or
// make the daily job look dead to the health check.
//
// Drafts only. Nothing here sends an email: the notes wait on /outreach.

import { createAdminClient } from '@/lib/supabase-admin';
import { draftMorningNotes } from '@/lib/morning-notes';

export const maxDuration = 60;
export const dynamic = 'force-dynamic';

function isAuthorized(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return request.headers.get('authorization') === `Bearer ${secret}`;
}

export async function GET(request) {
  if (!isAuthorized(request)) return new Response('Unauthorized', { status: 401 });

  // Deployable before the key exists: it just says why it did nothing.
  if (!process.env.ANTHROPIC_API_KEY) {
    console.log('[cron/list-notes] skipped: no ANTHROPIC_API_KEY');
    return Response.json({ drafted: 0, skipped: 'no ANTHROPIC_API_KEY' });
  }

  try {
    // Gift check-ins (lib/gift-notes.js) first, then the list check.
    const out = await draftMorningNotes({ admin: createAdminClient() });
    console.log(`[cron/list-notes] ${JSON.stringify(out)}`);
    return Response.json(out);
  } catch (err) {
    console.error(`[cron/list-notes] ${err?.message || err}`);
    return Response.json({ drafted: 0, error: String(err?.message || err) }, { status: 500 });
  }
}
