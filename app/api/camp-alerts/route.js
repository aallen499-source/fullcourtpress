import { createAdminClient } from '@/lib/supabase-admin';
import { campAlertConfirmEmail } from '@/lib/emails/camp-alert';
import {
  cleanEmail, cleanSport, cleanState, alertWhat, confirmUrl, unsubscribeUrl, sendEmail,
} from '@/lib/camp-alerts';

// "Email me when new camps are posted" on a camp page (Dec 10 2026).
//
// Saves the address unconfirmed and sends ONE confirmation email. Nothing else
// goes out until they click it, so typing someone else's address gets that
// person one email at most. The answer is the same whether the address was new,
// already pending or already confirmed, so the form can't be used to find out
// who is on the list.

// A second confirmation for the same row waits this long.
const RESEND_AFTER_MS = 10 * 60 * 1000;

export async function POST(request) {
  let body = {};
  try { body = await request.json(); } catch { /* empty */ }

  // Honeypot: a field people never see. Bots fill it; say ok and do nothing.
  if (body.company) return Response.json({ ok: true });

  const email = cleanEmail(body.email);
  const sport = cleanSport(body.sport);
  const state = cleanState(body.state);
  if (!email) return Response.json({ ok: false, error: 'email' }, { status: 400 });
  if (!sport || !state) return Response.json({ ok: false, error: 'page' }, { status: 400 });

  const admin = createAdminClient();
  const { data: existing } = await admin
    .from('camp_alerts')
    .select('id, token, confirmed_at, unsubscribed_at, confirm_sent_at')
    .eq('email', email).eq('sport', sport).eq('state', state)
    .maybeSingle();

  let row = existing;
  if (!row) {
    const { data, error } = await admin
      .from('camp_alerts')
      .insert({ email, sport, state, source: String(body.page || '').slice(0, 120) || null })
      .select('id, token, confirmed_at, unsubscribed_at, confirm_sent_at')
      .single();
    if (error) return Response.json({ ok: false, error: 'save' }, { status: 500 });
    row = data;
  }

  // Already getting them: nothing to send.
  if (row.confirmed_at && !row.unsubscribed_at) return Response.json({ ok: true });

  const last = row.confirm_sent_at ? new Date(row.confirm_sent_at).getTime() : 0;
  if (Date.now() - last < RESEND_AFTER_MS) return Response.json({ ok: true });

  const what = alertWhat(sport, state);
  const { subject, html } = campAlertConfirmEmail({
    what,
    confirmUrl: confirmUrl(row.token),
    unsubscribeUrl: unsubscribeUrl(row.token),
  });
  try {
    await sendEmail({ to: email, subject, html, unsubscribe: unsubscribeUrl(row.token) });
  } catch {
    return Response.json({ ok: false, error: 'send' }, { status: 502 });
  }
  await admin.from('camp_alerts').update({ confirm_sent_at: new Date().toISOString() }).eq('id', row.id);
  return Response.json({ ok: true });
}
