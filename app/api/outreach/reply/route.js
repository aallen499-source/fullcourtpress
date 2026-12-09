// The reply helper on /outreach (added 2026-12-08): Angela pastes an email a
// family sent her, and Claude drafts her answer from that account's own data.
//
// Owner only. Nothing is sent and nothing is stored: the draft comes back to
// the page, she edits it and pastes it into her reply in Mail, so it stays in
// the family's thread. Their email is cleaned first (lib/list-note-writer.js
// cleanReply): the quoted thread is cut and email addresses, phone numbers
// and links are replaced before anything leaves the site.

import { createClient } from '@/lib/supabase-server';
import { createAdminClient } from '@/lib/supabase-admin';
import { loadAccountContext, checkAccount, PROFILE_COLUMNS, COACH_COLUMNS } from '@/lib/list-notes';
import { writeReply, cleanReply, withoutLastName } from '@/lib/list-note-writer';
import { planFacts } from '@/lib/reply-facts';

export const maxDuration = 60;
export const dynamic = 'force-dynamic';

export async function POST(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Sign in again.' }, { status: 401 });

  const admin = createAdminClient();
  const { data: me } = await admin.from('profiles').select('id, is_owner').eq('id', user.id).maybeSingle();
  if (!me?.is_owner) return Response.json({ error: 'Not allowed.' }, { status: 403 });

  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: 'The Anthropic API key isn’t set up yet (ANTHROPIC_API_KEY in Vercel).' }, { status: 503 });
  }

  const { userId, reply, angelaWants } = await request.json().catch(() => ({}));
  if (!userId) return Response.json({ error: 'Pick who wrote to you.' }, { status: 400 });
  if (!cleanReply(reply)) return Response.json({ error: 'Paste their email first.' }, { status: 400 });

  try {
    const [{ data: profile }, { data: coaches }, { data: sub }, { data: sent }] = await Promise.all([
      admin.from('profiles').select(PROFILE_COLUMNS).eq('id', userId).maybeSingle(),
      admin.from('coaches').select(COACH_COLUMNS).eq('user_id', userId),
      admin.from('subscriptions').select('plan, status, current_period_end').eq('user_id', userId)
        .order('current_period_end', { ascending: false, nullsFirst: false }).limit(1).maybeSingle(),
      admin.from('outreach_sends').select('subject, body, sent_at').eq('user_id', userId)
        .order('sent_at', { ascending: false }).limit(2),
    ]);
    if (!profile) return Response.json({ error: 'That account wasn’t found.' }, { status: 404 });
    // Their last name stays here too (the privacy page promises it), even when
    // they sign with it: "Massimo Rossi" goes to Claude as "Massimo R.".
    const cleaned = withoutLastName(cleanReply(reply), profile.name);

    const today = new Date().toISOString().slice(0, 10);
    const ctx = await loadAccountContext({ admin, ids: new Set([userId]), coaches: coaches || [], today });
    const r = await checkAccount(ctx, profile, { withNearby: true });

    const note = await writeReply({
      account: { ...r.facts, plan: planFacts(sub, { createdAt: profile.created_at }) },
      reply: cleaned,
      angelaWants: String(angelaWants || '').trim().slice(0, 600),
      // Her own earlier notes, oldest first, through the same cleaner.
      earlier: (sent || []).reverse().map((s) => ({
        subject: withoutLastName(s.subject || '', profile.name),
        body: withoutLastName(cleanReply(s.body, 2000), profile.name),
      })),
    }, { timeoutMs: 50000 });

    console.log(`[outreach/reply] ${userId.slice(0, 6)} in ${note.usage.input} out ${note.usage.output}`);
    return Response.json({
      ok: true,
      body: note.body,
      warnings: note.warnings,
      notesForAngela: note.notesForAngela,
    });
  } catch (err) {
    return Response.json({ error: String(err?.message || err).slice(0, 300) }, { status: 500 });
  }
}
