// "Write it now" for the Monday business read on /outreach (added
// 2026-12-08). Owner only. Writes last week's read again from fresh numbers
// and saves it; no email.

import { createClient } from '@/lib/supabase-server';
import { createAdminClient } from '@/lib/supabase-admin';
import { makeWeeklyRead } from '@/lib/weekly-read';

export const maxDuration = 60;

export async function POST() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Sign in again.' }, { status: 401 });

  const admin = createAdminClient();
  const { data: me } = await admin.from('profiles').select('id, is_owner').eq('id', user.id).maybeSingle();
  if (!me?.is_owner) return Response.json({ error: 'Not allowed.' }, { status: 403 });

  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: 'The Anthropic API key isn’t set up yet (ANTHROPIC_API_KEY in Vercel).' }, { status: 503 });
  }
  try {
    const out = await makeWeeklyRead({ admin, email: false });
    if (!out.saved) return Response.json({ error: `Written, but not saved: ${out.saveError}` }, { status: 500 });
    return Response.json({ ok: true, label: out.label });
  } catch (err) {
    return Response.json({ error: String(err?.message || err).slice(0, 300) }, { status: 500 });
  }
}
