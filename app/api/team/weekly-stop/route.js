import { createAdminClient } from '@/lib/supabase-admin';
import { verifyStopToken } from '@/lib/coach-weekly';

// One click from the Sunday team email's footer turns that email off
// (teams.weekly_email). GET from the link, POST from a mail app's
// one-click unsubscribe. The coach can turn it back on from the Team tab.

async function stop(request) {
  const teamId = verifyStopToken(new URL(request.url).searchParams.get('t'));
  if (!teamId) return null;
  await createAdminClient().from('teams').update({ weekly_email: false }).eq('id', teamId);
  return teamId;
}

const page = (msg) =>
  new Response(
    `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>RecruitGrid</title><body style="font:16px/1.5 -apple-system,Arial,sans-serif;background:#f7f3ea;color:#17181a;padding:60px 20px;text-align:center"><p style="max-width:440px;margin:0 auto">${msg}</p><p><a href="/app" style="color:#9a6f10;font-weight:700">Open RecruitGrid</a></p></body>`,
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );

export async function GET(request) {
  const ok = await stop(request);
  return ok
    ? page('Done. The weekly team email is off. You can turn it back on from your Team page any time.')
    : page('That link didn’t work. You can turn the weekly team email off from your Team page.');
}

export async function POST(request) {
  const ok = await stop(request);
  return Response.json({ ok: !!ok }, { status: ok ? 200 : 400 });
}
