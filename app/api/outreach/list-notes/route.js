// Owner-only actions for the list check drafts on /outreach (added 2026-12-08):
//   { action: 'draft' }        draft now instead of waiting for the morning: any gift
//                              check-ins that are due, then up to 3 list notes
//   { action: 'skip', id }     set a draft aside (list notes: that athlete can come up
//                              again in 45 days; gift notes: no check-in for that gift)
//
// Sending goes through /api/outreach like every other note (kind 'list' or
// 'gift_end'),
// which marks the draft sent.

import { createClient } from '@/lib/supabase-server';
import { createAdminClient } from '@/lib/supabase-admin';
import { draftMorningNotes } from '@/lib/morning-notes';

export const maxDuration = 60;

export async function POST(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Sign in again.' }, { status: 401 });

  const admin = createAdminClient();
  const { data: me } = await admin.from('profiles').select('id, is_owner').eq('id', user.id).maybeSingle();
  if (!me?.is_owner) return Response.json({ error: 'Not allowed.' }, { status: 403 });

  const { action, id } = await request.json().catch(() => ({}));

  if (action === 'skip') {
    if (!id) return Response.json({ error: 'Which note?' }, { status: 400 });
    const { error } = await admin
      .from('list_notes')
      .update({ status: 'skipped', decided_at: new Date().toISOString() })
      .eq('id', id).eq('status', 'draft');
    if (error) return Response.json({ error: error.message }, { status: 500 });
    return Response.json({ ok: true });
  }

  if (action === 'draft') {
    if (!process.env.ANTHROPIC_API_KEY) {
      return Response.json({ error: 'The Anthropic API key isn’t set up yet (ANTHROPIC_API_KEY in Vercel).' }, { status: 503 });
    }
    try {
      const res = await draftMorningNotes({ admin });
      return Response.json({ ok: true, ...res });
    } catch (err) {
      return Response.json({ error: String(err?.message || err) }, { status: 500 });
    }
  }

  return Response.json({ error: 'Unknown action.' }, { status: 400 });
}
