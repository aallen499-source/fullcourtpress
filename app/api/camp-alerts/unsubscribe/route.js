import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase-admin';
import { cleanToken, campPageUrl } from '@/lib/camp-alerts';

// GET: the "Unsubscribe" link in the email footer.
// POST: one-click unsubscribe from the mail app (List-Unsubscribe-Post).
async function stop(request) {
  const token = cleanToken(new URL(request.url).searchParams.get('t'));
  if (!token) return null;
  const admin = createAdminClient();
  const { data: row } = await admin
    .from('camp_alerts')
    .select('id, sport, state')
    .eq('token', token)
    .maybeSingle();
  if (!row) return null;
  await admin.from('camp_alerts').update({ unsubscribed_at: new Date().toISOString() }).eq('id', row.id);
  return row;
}

export async function GET(request) {
  const row = await stop(request);
  if (!row) return NextResponse.redirect(new URL('/camps', request.url));
  return NextResponse.redirect(`${campPageUrl(row.sport, row.state)}?alerts=off`);
}

export async function POST(request) {
  await stop(request);
  return new Response(null, { status: 200 });
}
