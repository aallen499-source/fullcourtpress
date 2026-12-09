// "Help me write it": the coach-email helper in Write to your coaches (added
// 2026-12-08). See lib/coach-line.js for what Claude gets and the rules it
// writes by.
//
// Signed-in athletes and parents, for a coach on their own roster. Up to
// COACH_LINE_DAILY presses a day per account. The athlete's words and the
// lines that come back are not stored; one usage row is (coach_line_uses),
// for the daily limit and the Monday read. Nothing is sent: the athlete
// picks a line, edits it and sends the email themselves, as before.

import { createClient } from '@/lib/supabase-server';
import { createAdminClient } from '@/lib/supabase-admin';
import { DEFAULT_TEMPLATES } from '@/lib/default-templates';
import { lineFacts, writeCoachLines, COACH_LINE_DAILY } from '@/lib/coach-line';
import { earlyAccess, ownerEmails } from '@/lib/early-access';

export const maxDuration = 30;
export const dynamic = 'force-dynamic';

const BRACKET_LINE = /^\[[^\]\n]+\]$/gm;

export async function POST(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Sign in again.' }, { status: 401 });

  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: 'The helper isn’t available right now. Write the line in your own words.' }, { status: 503 });
  }

  const { coachId, templateKey, hint, words, camp } = await request.json().catch(() => ({}));
  if (!coachId) return Response.json({ error: 'Pick a coach first.' }, { status: 400 });

  const admin = createAdminClient();
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const [{ data: coach }, { data: profile }, { data: film }, uses] = await Promise.all([
    admin.from('coaches').select('id, user_id, school, level, last_emailed_at, questionnaire_submitted_at')
      .eq('id', coachId).eq('user_id', user.id).maybeSingle(),
    admin.from('profiles').select('id, role, is_owner, parent_email, parent_confirmed_email, sport, position, grad_year, school_state, intended_major').eq('id', user.id).maybeSingle(),
    admin.from('film').select('created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1),
    admin.from('coach_line_uses').select('id', { count: 'exact', head: true }).eq('user_id', user.id).gte('created_at', since),
  ]);
  if (!coach || !profile) return Response.json({ error: 'That coach isn’t on your roster.' }, { status: 404 });
  if (!earlyAccess(profile, await ownerEmails(admin)).coachLine) return Response.json({ error: 'Not available yet.' }, { status: 403 });
  // Before supabase/80 is run the count errors; the helper still works then,
  // just without the daily limit.
  if (!uses.error && (uses.count || 0) >= COACH_LINE_DAILY) {
    return Response.json({ error: `That’s ${COACH_LINE_DAILY} suggestions today. They come back tomorrow, and the line is often best in your own words anyway.` }, { status: 429 });
  }

  // The line's purpose comes from the built-in template when there is one,
  // so the request can't redefine the job. A template the athlete wrote
  // themselves sends its own [bracket] text.
  const builtin = DEFAULT_TEMPLATES.find((t) => t.id === templateKey);
  const builtinLine = builtin ? (String(builtin.body).match(BRACKET_LINE) || [])[0] : '';
  const purpose = builtinLine || String(hint || '').slice(0, 400);

  const facts = lineFacts({
    purpose,
    profile,
    coach,
    camp: camp && typeof camp === 'object' ? { name: camp.name, date: camp.date, saved: !!camp.saved } : null,
    newFilmAt: film?.[0]?.created_at || null,
    words,
  });

  try {
    const out = await writeCoachLines(facts);
    const { error: logErr } = await admin.from('coach_line_uses').insert({
      user_id: user.id,
      coach_id: coach.id,
      template_key: builtin ? builtin.id : 'custom',
      lines: out.lines.length,
      model: out.model,
      input_tokens: out.usage.input,
      output_tokens: out.usage.output,
    });
    if (logErr) console.warn(`[coach-line] usage not logged: ${logErr.message}`);
    return Response.json({ lines: out.lines, ask: out.ask });
  } catch (err) {
    console.error(`[coach-line] ${err?.message || err}`);
    return Response.json({ error: 'The helper couldn’t write this one. Try again, or write it in your own words.' }, { status: 502 });
  }
}
