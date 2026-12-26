// Owner-only actions for the Partners section on /outreach (added 2026-12-19).
// See lib/partner-finder.js. First notes and follow-ups go from Angela's own
// mail and are only marked sent here: Resend bans cold email, and that
// account also carries the sign-in codes. The one email this route sends is
// 'code_email', to a partner who has already said yes.
//
//   { action: 'find' }                       look for this week's partners now
//   { action: 'sent', id, subject, body }    she sent the first note (saves her edits)
//   { action: 'unsent', id }                 undo that
//   { action: 'followed_up', id }            she sent the one follow-up
//   { action: 'unfollowed', id }             undo that
//   { action: 'code_email', id, to, note, send, again }   their code, warm email; a preview unless send is true
//   { action: 'yes' | 'no' | 'no_reply' | 'not_fit', id }
//   { action: 'make_code', id, code }        their Season Pass code, Tyler's terms
//   { action: 'settings', states, kinds }    where the weekly search looks

import { createHash } from 'node:crypto';
import { createClient } from '@/lib/supabase-server';
import { createAdminClient } from '@/lib/supabase-admin';
import { findPartners, STATE_NAMES, PARTNER_KINDS } from '@/lib/partner-finder';
import { stripeOrNull, makePartnerCode, cleanCode, codeTerms } from '@/lib/partner-codes';
import { partnerCodeEmail } from '@/lib/emails/partner-code';
import { validEmail } from '@/lib/coach-send';

export const maxDuration = 300;

const FROM = 'Angela at RecruitGrid <info@recruitgrid.app>';
const REPLY_TO = 'info@recruitgrid.app';

const DECISIONS = { yes: 'yes', no: 'no', no_reply: 'no_reply', not_fit: 'not_fit' };

export async function POST(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Sign in again.' }, { status: 401 });

  const admin = createAdminClient();
  const { data: me } = await admin.from('profiles').select('id, is_owner').eq('id', user.id).maybeSingle();
  if (!me?.is_owner) return Response.json({ error: 'Not allowed.' }, { status: 403 });

  const body = await request.json().catch(() => ({}));
  const { action, id } = body;
  const now = new Date().toISOString();

  if (action === 'find') {
    if (!process.env.ANTHROPIC_API_KEY) {
      return Response.json({ error: 'The Anthropic API key isn’t set up (ANTHROPIC_API_KEY in Vercel).' }, { status: 503 });
    }
    // One search at a time: a second click while one runs would pay twice.
    const { data: s } = await admin.from('partner_finder_settings').select('last_run_at, last_run').eq('id', 1).maybeSingle();
    const startedAt = s?.last_run_at ? new Date(s.last_run_at).getTime() : 0;
    const finishedAt = s?.last_run?.finished_at ? new Date(s.last_run.finished_at).getTime() : 0;
    const running = startedAt > finishedAt && Date.now() - startedAt < 6 * 60000;
    if (running && !body.force) {
      return Response.json({ error: 'A search started in the last few minutes. Give it a moment, then reload.' }, { status: 409 });
    }
    const out = await findPartners({ admin });
    return Response.json(out, { status: out.ok ? 200 : 500 });
  }

  if (action === 'settings') {
    const states = [...new Set((body.states || []).map((s) => String(s).toUpperCase()))].filter((s) => STATE_NAMES[s]).slice(0, 10);
    const kinds = [...new Set(body.kinds || [])].filter((k) => PARTNER_KINDS[k]);
    if (!states.length || !kinds.length) return Response.json({ error: 'Pick at least one state and one kind.' }, { status: 400 });
    const { error } = await admin.from('partner_finder_settings').update({ states, kinds, updated_at: now }).eq('id', 1);
    if (error) return Response.json({ error: error.message }, { status: 500 });
    return Response.json({ ok: true, states, kinds });
  }

  if (!id) return Response.json({ error: 'Which partner?' }, { status: 400 });
  const { data: lead } = await admin.from('partner_leads').select('*').eq('id', id).maybeSingle();
  if (!lead) return Response.json({ error: 'That partner isn’t here any more.' }, { status: 404 });

  if (action === 'sent') {
    const patch = { status: 'sent', sent_at: now };
    if (typeof body.subject === 'string' && body.subject.trim()) patch.note_subject = body.subject.slice(0, 200);
    if (typeof body.body === 'string' && body.body.trim()) patch.note_body = body.body.slice(0, 5000);
    const { error } = await admin.from('partner_leads').update(patch).eq('id', id);
    if (error) return Response.json({ error: error.message }, { status: 500 });
    return Response.json({ ok: true, sent_at: now });
  }

  if (action === 'followed_up') {
    const { error } = await admin.from('partner_leads').update({ followed_up_at: now }).eq('id', id);
    if (error) return Response.json({ error: error.message }, { status: 500 });
    return Response.json({ ok: true });
  }

  // Undo, for a note she opened but didn't send. Only while nothing has
  // happened since: once there's a follow-up or an answer, it did go out.
  if (action === 'unsent') {
    if (lead.status !== 'sent' || lead.followed_up_at) return Response.json({ error: 'That one has moved on, so it can’t be undone here.' }, { status: 409 });
    const { error } = await admin.from('partner_leads').update({ status: 'new', sent_at: null }).eq('id', id);
    if (error) return Response.json({ error: error.message }, { status: 500 });
    return Response.json({ ok: true });
  }
  if (action === 'unfollowed') {
    if (lead.status !== 'sent') return Response.json({ error: 'That one has moved on, so it can’t be undone here.' }, { status: 409 });
    const { error } = await admin.from('partner_leads').update({ followed_up_at: null }).eq('id', id);
    if (error) return Response.json({ error: error.message }, { status: 500 });
    return Response.json({ ok: true });
  }

  if (action === 'code_email') {
    // Only someone who said yes, and only with a code that works today.
    if (lead.status !== 'yes') return Response.json({ error: 'This email is only for a partner who said yes.' }, { status: 400 });
    if (!lead.promo_code) return Response.json({ error: 'Make their code first.' }, { status: 400 });
    if (!('code_sent_at' in lead)) return Response.json({ error: 'Run supabase/96-partner-code-email.sql first.' }, { status: 503 });
    const to = String(body.to || '').trim().toLowerCase();
    if (!validEmail(to)) return Response.json({ error: 'Add the email address they replied from.' }, { status: 400 });
    const note = String(body.note || '').trim();
    if (!note) return Response.json({ error: 'Write a line or two to open with.' }, { status: 400 });
    if (note.length > 3000) return Response.json({ error: 'That note is too long for this email.' }, { status: 400 });

    let mail;
    try {
      const terms = await codeTerms(stripeOrNull(), lead.promo_code);
      mail = partnerCodeEmail({ name: lead.name, kind: lead.kind, note, code: lead.promo_code, ...terms });
    } catch (err) {
      return Response.json({ error: String(err?.message || err) }, { status: 400 });
    }
    if (body.send !== true) return Response.json({ ok: true, to, subject: mail.subject, html: mail.html });
    if (lead.code_sent_at && !body.again) return Response.json({ error: 'already-sent', sentAt: lead.code_sent_at }, { status: 409 });

    // The same email to the same address twice within a day is a double press:
    // this key makes Resend drop the second one. "Send again" gets a new key.
    const print = createHash('sha256').update(`${to}|${mail.html}|${body.again ? now : ''}`).digest('hex').slice(0, 32);
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `partner-code-${lead.id}-${print}`,
      },
      body: JSON.stringify({ from: FROM, reply_to: REPLY_TO, to, ...mail }),
    });
    if (!res.ok) return Response.json({ error: `Not sent. Resend ${res.status}: ${(await res.text()).slice(0, 300)}` }, { status: 502 });

    const { error } = await admin.from('partner_leads').update({ code_sent_at: now, code_sent_to: to }).eq('id', id);
    return Response.json({ ok: true, to, sent_at: now, ...(error ? { warning: `Sent, but not recorded here: ${error.message}` } : {}) });
  }

  if (DECISIONS[action]) {
    const { error } = await admin.from('partner_leads').update({ status: DECISIONS[action], decided_at: now }).eq('id', id);
    if (error) return Response.json({ error: error.message }, { status: 500 });
    return Response.json({ ok: true });
  }

  if (action === 'make_code') {
    if (lead.promo_code) return Response.json({ error: `They already have ${lead.promo_code}.` }, { status: 409 });
    try {
      const made = await makePartnerCode(stripeOrNull(), { code: cleanCode(body.code || lead.suggested_code), label: lead.name, leadId: lead.id });
      const { error } = await admin.from('partner_leads')
        .update({ promo_code: made.code, status: lead.status === 'new' || lead.status === 'sent' ? 'yes' : lead.status, decided_at: lead.decided_at || now })
        .eq('id', id);
      if (error) return Response.json({ error: `Made ${made.code} in Stripe, but couldn’t save it here: ${error.message}` }, { status: 500 });
      return Response.json({ ok: true, code: made.code });
    } catch (err) {
      return Response.json({ error: String(err?.message || err) }, { status: 400 });
    }
  }

  return Response.json({ error: 'Unknown action.' }, { status: 400 });
}
