// Send from RecruitGrid (added 2026-12-08). The athlete's coach email, sent
// by the site through Resend. See lib/coach-send.js for the From, Reply-To
// and Cc rules and the limits.
//
// The address comes from the coach row on the athlete's own roster, never
// from the request. Each send is logged in coach_sends (supabase/81), which
// also enforces the daily limit; without that table nothing is sent.

import { createClient } from '@/lib/supabase-server';
import { createAdminClient } from '@/lib/supabase-admin';
import { earlyAccess, ownerEmails } from '@/lib/early-access';
import { coachAddresses, checkDraft, readBrake, sendPayload, sendErrorFor, validEmail, SEND_DAILY, SEND_REPEAT_MINUTES, ATHLETE_MAIL_DOMAIN } from '@/lib/coach-send';

export const maxDuration = 30;
export const dynamic = 'force-dynamic';

export async function POST(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Sign in again.' }, { status: 401 });

  const { coachId, subject, body, copyParent, key } = await request.json().catch(() => ({}));
  const draftProblem = checkDraft({ subject, body });
  if (!coachId) return Response.json({ error: 'Pick a coach first.' }, { status: 400 });
  if (draftProblem) return Response.json({ error: draftProblem }, { status: 400 });

  const admin = createAdminClient();
  const [{ data: profile }, { data: coach }] = await Promise.all([
    admin.from('profiles').select('id, name, email, is_owner, parent_email, parent_confirmed_email').eq('id', user.id).maybeSingle(),
    admin.from('coaches').select('id, user_id, email, status, email_bounced_at').eq('id', coachId).eq('user_id', user.id).maybeSingle(),
  ]);
  if (!profile || !coach) return Response.json({ error: 'That coach isn’t on your roster.' }, { status: 404 });
  if (!earlyAccess(profile, await ownerEmails(admin)).coachSend) {
    // The page's "didn't send" bar already offers Open in Gmail.
    return Response.json({ error: 'Sending from RecruitGrid is off. Use Open in Gmail for this one.' }, { status: 403 });
  }

  // Resend refuses an address that bounced once, so a second try only looks
  // like it sent (supabase/88). A new address clears this.
  if (coach.email_bounced_at) return Response.json({ error: 'That coach’s email bounced last time, so it no longer works. Update the address on your roster first.' }, { status: 400 });
  const to = coachAddresses(coach.email);
  if (!to.length) return Response.json({ error: 'This coach doesn’t have a working email on your roster yet.' }, { status: 400 });
  const replyTo = validEmail(profile.email) ? profile.email.trim() : user.email;
  if (!validEmail(replyTo)) return Response.json({ error: 'Add your email in My Info first, so coaches can reply to you.' }, { status: 400 });
  if (!String(profile.name || '').trim()) return Response.json({ error: 'Add your name in My Info first. It goes on the email.' }, { status: 400 });

  const key_ = process.env.RESEND_ATHLETE_KEY || process.env.RESEND_API_KEY;
  if (!key_) return Response.json({ error: sendErrorFor(401).text }, { status: 503 });

  // The daily limit and the double-press guard, from the send log.
  const now = Date.now();
  const { data: recent, error: logReadErr } = await admin
    .from('coach_sends').select('coach_id, sent_at')
    .eq('user_id', user.id).gte('sent_at', new Date(now - 24 * 60 * 60 * 1000).toISOString());
  if (logReadErr) {
    console.error(`[coach-send] send log unavailable: ${logReadErr.message} (run supabase/81-coach-sends.sql)`);
    return Response.json({ error: sendErrorFor(401).text }, { status: 503 });
  }
  if ((recent || []).length >= SEND_DAILY) {
    return Response.json({ error: `That’s ${SEND_DAILY} emails from RecruitGrid today. Use Gmail for more, or send the rest tomorrow.` }, { status: 429 });
  }
  if ((recent || []).some((r) => r.coach_id === coach.id && Date.parse(r.sent_at) > now - SEND_REPEAT_MINUTES * 60 * 1000)) {
    return Response.json({ error: 'You just sent this coach an email, so it wasn’t sent twice.' }, { status: 409 });
  }

  let brake;
  try {
    brake = await readBrake(admin, now);
  } catch (e) {
    console.error(`[coach-send] brake unavailable: ${e.message}`);
    return Response.json({ error: sendErrorFor(401).text }, { status: 503 });
  }
  if (brake) return Response.json({ error: 'Sending from RecruitGrid is paused for now. Use Open in Gmail for this one.' }, { status: 403 });

  const parent = copyParent && profile.parent_confirmed_email && profile.parent_confirmed_email === profile.parent_email ? profile.parent_confirmed_email : '';
  const payload = sendPayload({
    name: profile.name,
    replyTo,
    to,
    parent,
    subject,
    body,
    domain: process.env.ATHLETE_MAIL_DOMAIN || ATHLETE_MAIL_DOMAIN,
  });

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key_}`,
      'Content-Type': 'application/json',
      // A retried request with the same key can't send twice.
      ...(key ? { 'Idempotency-Key': `coach-send-${user.id}-${String(key).slice(0, 64)}` } : {}),
    },
    body: JSON.stringify(payload),
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = sendErrorFor(res.status, out?.message);
    console.error(`[coach-send] Resend ${res.status}: ${String(out?.message || '').slice(0, 200)}${e.setup ? ' (setup)' : ''}`);
    return Response.json({ error: e.text }, { status: e.setup ? 503 : 502 });
  }

  const sentAt = new Date().toISOString();
  const advanced = coach.status === 'not_contacted' || coach.status === 'followup';
  const [{ error: logErr }, { error: markErr }] = await Promise.all([
    admin.from('coach_sends').insert({ user_id: user.id, coach_id: coach.id, sent_at: sentAt, resend_id: out?.id || null, copied_parent: !!parent }),
    admin.from('coaches').update(advanced ? { last_emailed_at: sentAt, status: 'contacted', status_changed_at: sentAt } : { last_emailed_at: sentAt }).eq('id', coach.id),
  ]);
  if (logErr) console.error(`[coach-send] sent but not logged: ${logErr.message}`);
  if (markErr) console.error(`[coach-send] sent but roster not marked: ${markErr.message}`);

  return Response.json({ ok: true, sentAt, to: to.length, copiedParent: !!parent });
}
