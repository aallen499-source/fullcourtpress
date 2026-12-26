// Which early features this account sees (lib/early-access.js). Yes or no
// only: nobody's email leaves the server.

import { createClient } from '@/lib/supabase-server';
import { createAdminClient } from '@/lib/supabase-admin';
import { earlyAccess, ownerEmails, COACH_LINE_FOR_ALL, COACH_SEND_FOR_ALL, COACH_SEND_ON } from '@/lib/early-access';

export const dynamic = 'force-dynamic';

export async function GET() {
  // Nothing to look up when each feature is on, or off, for everyone.
  if (COACH_LINE_FOR_ALL && (COACH_SEND_FOR_ALL || !COACH_SEND_ON)) return Response.json({ coachLine: true, coachSend: COACH_SEND_ON });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ coachLine: false, coachSend: false });
  const admin = createAdminClient();
  const { data: profile } = await admin.from('profiles').select('id, is_owner, parent_email, parent_confirmed_email').eq('id', user.id).maybeSingle();
  return Response.json(earlyAccess(profile, await ownerEmails(admin)));
}
