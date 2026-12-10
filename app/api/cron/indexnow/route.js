import sitemap from '@/app/sitemap';
import { createAdminClient } from '@/lib/supabase-admin';
import { submitToIndexNow } from '@/lib/indexnow';

// GET /api/cron/indexnow (run from /api/cron/daily)
//
// Sends IndexNow the sitemap URLs it has not been sent before, so a new
// questionnaire, coach or camp page reaches Bing the day it appears. The
// list already sent lives in cron_runs (job 'indexnow', detail.urls). The
// first run sends everything. Mondays also resend the hub pages whose
// content changes without their address changing (the home page, the
// directories and the camp pages), since IndexNow is for changed pages too.
//
// Nothing personal is sent: only public page addresses that are already in
// the sitemap. Athlete pages are never in the sitemap (noindex).

const HUBS = /^https:\/\/recruitgrid\.app\/(|questionnaires|coaches|camps|resources)$|^https:\/\/recruitgrid\.app\/camps\//;

export async function GET(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  const urls = (await sitemap()).map((e) => e.url);
  const db = createAdminClient();
  const { data: row } = await db.from('cron_runs').select('detail').eq('job', 'indexnow').maybeSingle();
  const seen = new Set(row?.detail?.urls || []);
  const first = !row;
  const monday = new Date().toLocaleDateString('en-US', { timeZone: 'America/Los_Angeles', weekday: 'short' }) === 'Mon';

  const send = urls.filter((u) => first || !seen.has(u) || (monday && HUBS.test(u)));
  if (!send.length) return Response.json({ sent: 0, total: urls.length });

  const { submitted, statuses } = await submitToIndexNow(send);
  // 200 and 202 both mean accepted (202: key check still pending).
  const ok = statuses.every((s) => s === 200 || s === 202);
  if (ok) {
    await db.from('cron_runs').upsert({
      job: 'indexnow',
      last_run_at: new Date().toISOString(),
      last_status: 'ok',
      detail: { urls, lastSent: submitted },
    }, { onConflict: 'job' });
  }
  return Response.json({ sent: ok ? submitted : 0, statuses, total: urls.length }, { status: ok ? 200 : 502 });
}
