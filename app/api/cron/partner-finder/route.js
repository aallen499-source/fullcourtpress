// The weekly partner search (added 2026-12-19). See lib/partner-finder.js.
//
// Started on Tuesdays by /api/cron/health as its own request (Hobby allows
// two cron jobs, and Monday already has the business read). Finds and drafts
// only: the notes wait on /outreach and Angela sends each one herself.

import { createAdminClient } from '@/lib/supabase-admin';
import { findPartners } from '@/lib/partner-finder';

export const maxDuration = 300;
export const dynamic = 'force-dynamic';

function isAuthorized(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return request.headers.get('authorization') === `Bearer ${secret}`;
}

export async function GET(request) {
  if (!isAuthorized(request)) return new Response('Unauthorized', { status: 401 });
  if (!process.env.ANTHROPIC_API_KEY) {
    console.log('[cron/partner-finder] skipped: no ANTHROPIC_API_KEY');
    return Response.json({ added: 0, skipped: 'no ANTHROPIC_API_KEY' });
  }
  const out = await findPartners({ admin: createAdminClient() });
  console.log(`[cron/partner-finder] ${JSON.stringify(out)}`);
  return Response.json(out, { status: out.ok ? 200 : 500 });
}
