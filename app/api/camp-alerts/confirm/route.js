import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase-admin';
import { cleanToken, campPageUrl } from '@/lib/camp-alerts';

// The link in the confirmation email.
//
// GET only takes them to the camp page, where a button confirms (POST). School
// and work mail systems open every link in an email to scan it, and a GET that
// confirmed would sign people up who never clicked anything.
export async function GET(request) {
  const token = cleanToken(new URL(request.url).searchParams.get('t'));
  if (!token) return NextResponse.redirect(new URL('/camps', request.url));
  const admin = createAdminClient();
  const { data: row } = await admin
    .from('camp_alerts')
    .select('sport, state')
    .eq('token', token)
    .maybeSingle();
  if (!row) return NextResponse.redirect(new URL('/camps', request.url));
  return NextResponse.redirect(`${campPageUrl(row.sport, row.state)}?alerts=confirm&t=${token}`);
}

// Confirming again, or after an unsubscribe, turns alerts back on: they pressed
// a button that says so. last_sent_at is left alone so the weekly limit holds.
export async function POST(request) {
  let body = {};
  try { body = await request.json(); } catch { /* empty */ }
  const token = cleanToken(body.t);
  if (!token) return Response.json({ ok: false }, { status: 400 });
  const admin = createAdminClient();
  const { data: row } = await admin
    .from('camp_alerts')
    .select('id, confirmed_at')
    .eq('token', token)
    .maybeSingle();
  if (!row) return Response.json({ ok: false }, { status: 404 });
  const { error } = await admin
    .from('camp_alerts')
    .update({ confirmed_at: row.confirmed_at || new Date().toISOString(), unsubscribed_at: null })
    .eq('id', row.id);
  if (error) return Response.json({ ok: false }, { status: 500 });
  return Response.json({ ok: true });
}
