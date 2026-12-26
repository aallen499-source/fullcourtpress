// Resend calls this when an email bounces (supabase/88, added 2026-12-11).
//
// Only bounces of emails an athlete sent a coach through RecruitGrid do
// anything: they are found in coach_sends by Resend's email id. The send and
// the coach are marked, and the athlete gets one email saying so. Everything
// else (sign-in codes, newsletters) is acknowledged and ignored. Resend retries
// anything that isn't a 2xx, so a send already marked is acknowledged too.
//
// Set up in Resend under Webhooks: endpoint https://recruitgrid.app/api/resend-webhook,
// events email.bounced and email.complained. Its signing secret goes in Vercel
// as RESEND_WEBHOOK_SECRET.
//
// A spam complaint about a coach email is noted on the send, which pauses Send
// for everyone (sendBrake in lib/coach-send.js), and Angela gets one email. She
// also hears when bounces pause it.
import { createAdminClient } from '@/lib/supabase-admin';
import { verifyResendSignature, isHardBounce, isComplaint, coachAddressBounced } from '@/lib/resend-webhook';
import { readBrake, SPAM_NOTE } from '@/lib/coach-send';
import { bounceAlertEmail } from '@/lib/emails/bounce-alert';
import { staffDirectoryFor, staffSearchFor } from '@/lib/staff-directory';

export const runtime = 'nodejs';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'info@recruitgrid.app';

/** One plain email to Angela saying Send has paused itself. */
async function tellAngela({ why, key }) {
  const text = [
    `Send from RecruitGrid has paused itself, because ${why}.`,
    'Athletes can still write to coaches: Open in Gmail and Mail app work as usual. Anyone who presses Send is told to use Gmail for that email.',
    'It starts again by itself once those emails are 30 days old. Nothing for you to do.',
  ].join('\n\n');
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': key },
    body: JSON.stringify({ from: 'RecruitGrid <notifications@recruitgrid.app>', to: ADMIN_EMAIL, subject: 'Send from RecruitGrid has paused itself', text }),
  });
  if (!res.ok) console.error(`[resend-webhook] pause note not sent: Resend ${res.status}`);
}

export async function POST(request) {
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  if (!secret) return Response.json({ error: 'RESEND_WEBHOOK_SECRET is not set' }, { status: 503 });

  const body = await request.text();
  const h = request.headers;
  const ok = verifyResendSignature({
    id: h.get('svix-id'),
    timestamp: h.get('svix-timestamp'),
    signature: h.get('svix-signature'),
    body,
    secret,
  });
  if (!ok) return new Response('Invalid signature', { status: 400 });

  let event;
  try {
    event = JSON.parse(body);
  } catch {
    return new Response('Invalid JSON', { status: 400 });
  }
  const complaint = isComplaint(event);
  if (!complaint && !isHardBounce(event)) return Response.json({ ok: true, ignored: event?.type || 'unknown' });

  const emailId = event.data?.email_id;
  if (!emailId) return Response.json({ ok: true, ignored: 'no email id' });

  const admin = createAdminClient();
  const { data: send, error } = await admin
    .from('coach_sends')
    .select('id, user_id, coach_id, sent_at, bounced_at, bounce_note')
    .eq('resend_id', emailId)
    .maybeSingle();
  if (error) return Response.json({ error: error.message }, { status: 500 });
  if (!send) return Response.json({ ok: true, ignored: 'not a coach email' });
  if (complaint) {
    if (send.bounce_note === SPAM_NOTE) return Response.json({ ok: true, already: true });
    const { error: noteErr } = await admin.from('coach_sends').update({ bounce_note: SPAM_NOTE }).eq('id', send.id);
    // Not a 2xx, so Resend tries again: this note is what pauses Send.
    if (noteErr) return Response.json({ error: noteErr.message }, { status: 500 });
    await tellAngela({ why: 'a coach reported one of these emails as spam', key: `send-paused-spam-${send.id}` });
    return Response.json({ ok: true, marked: 'complaint' });
  }
  if (send.bounced_at) return Response.json({ ok: true, already: true });

  const [{ data: coach }, { data: profile }, { data: authRes }] = await Promise.all([
    admin.from('coaches').select('id, name, school, sport, level, email').eq('id', send.coach_id).maybeSingle(),
    admin.from('profiles').select('id, name, email, role, sport, parent_confirmed_email').eq('id', send.user_id).maybeSingle(),
    admin.auth.admin.getUserById(send.user_id),
  ]);
  const athleteEmail = authRes?.user?.email || '';
  const bounce = event.data?.bounce || {};
  const note = String(bounce.message || bounce.subType || 'bounced').slice(0, 300);
  const sentTo = (Array.isArray(event.data?.to) ? event.data.to : [event.data?.to]).map((a) => String(a || '').toLowerCase());
  // The coach's address may have been fixed since; only a bounce of the address
  // still on the list is worth flagging.
  const sameAddress = !!coach?.email && sentTo.includes(coach.email.trim().toLowerCase());
  const coachBounced =
    sameAddress &&
    coachAddressBounced({ bounce, coachEmail: coach.email, otherAddresses: [athleteEmail, profile?.email, profile?.parent_confirmed_email] });

  const now = new Date().toISOString();
  await admin.from('coach_sends').update({ bounced_at: now, bounce_note: coachBounced ? note : `not the coach: ${note}`.slice(0, 300) }).eq('id', send.id);
  // The bounce that tips it over pauses Send; say so once a month at most.
  const brake = await readBrake(admin).catch(() => '');
  if (brake === 'bounces') await tellAngela({ why: 'too many of these emails bounced', key: `send-paused-bounces-${now.slice(0, 7)}` });
  if (!coachBounced) return Response.json({ ok: true, marked: 'send only' });

  await admin.from('coaches').update({ email_bounced_at: now }).eq('id', coach.id);
  if (!athleteEmail) return Response.json({ ok: true, marked: 'coach', emailed: false });

  const staffUrl = staffDirectoryFor(coach.school || '', { level: coach.level }) || staffSearchFor(coach.school || '', coach.sport || profile?.sport || '') || '';
  const { subject, html } = bounceAlertEmail({
    firstName: String(profile?.name || '').trim().split(/\s+/)[0] || '',
    parent: profile?.role === 'parent',
    coachName: coach.name || '',
    school: coach.school || '',
    address: coach.email,
    sentAt: send.sent_at,
    staffUrl,
  });
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `bounce-alert-${send.id}`,
    },
    body: JSON.stringify({ from: 'RecruitGrid <notifications@recruitgrid.app>', reply_to: 'info@recruitgrid.app', to: athleteEmail, subject, html }),
  });
  if (!res.ok) console.error(`[resend-webhook] alert not sent: Resend ${res.status}`);
  return Response.json({ ok: true, marked: 'coach', emailed: res.ok });
}
