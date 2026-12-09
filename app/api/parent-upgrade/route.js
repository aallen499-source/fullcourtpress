import { createClient } from '@/lib/supabase-server';
import { createAdminClient } from '@/lib/supabase-admin';
import { sendEmail } from '@/lib/parent-weekly';
import { lastContactAt } from '@/lib/monthly-checklist';
import { FREE_COACH_LIMIT } from '@/lib/outreach';
import { parentUpgradeEmail } from '@/lib/emails/parent-upgrade';
import { upgradeToken, maskEmail, pitchRecord, canSendPitch } from '@/lib/parent-upgrade';
import { hasPaidPlan } from '@/lib/plan-access';

// "Send to my parent" from the ten-school limit box. One email to one address,
// never repeated; see lib/parent-upgrade.js for why and for the limits.
//
// Who it went to is kept on the auth user's app_metadata (service role only),
// which needs no new table and can't be reset from the browser.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SITE = 'https://recruitgrid.app';

export async function POST(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Sign in again.' }, { status: 401 });

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Bad request.' }, { status: 400 });
  }
  const email = String(body?.email || '').trim().toLowerCase();
  if (!EMAIL.test(email) || email.length > 254) {
    return Response.json({ error: 'That email address doesn’t look right.' }, { status: 400 });
  }
  if (email === String(user.email || '').toLowerCase()) {
    return Response.json({ error: 'That’s the address you sign in with. Put in your parent’s address.' }, { status: 400 });
  }

  const record = pitchRecord(user.app_metadata);
  const check = canSendPitch(record, email);
  if (!check.ok) {
    if (check.reason === 'already') return Response.json({ ok: true, status: 'already', sentTo: maskEmail(email) });
    if (check.reason === 'too_soon') return Response.json({ error: 'One just went out. Give it a couple of minutes.' }, { status: 429 });
    return Response.json({ error: 'This has already gone to two addresses. Email info@recruitgrid.app if it needs to go somewhere else.' }, { status: 429 });
  }

  const admin = createAdminClient();
  const [profileRes, coachesRes, subRes] = await Promise.all([
    admin.from('profiles').select('name, sport, public_slug, public_published').eq('id', user.id).maybeSingle(),
    admin.from('coaches').select('school, status, status_changed_at, last_emailed_at, questionnaire_submitted_at').eq('user_id', user.id),
    admin.from('subscriptions').select('status, plan, current_period_end').eq('user_id', user.id).maybeSingle(),
  ]);
  if (profileRes.error || coachesRes.error) {
    return Response.json({ error: (profileRes.error || coachesRes.error).message }, { status: 500 });
  }
  if (hasPaidPlan(subRes.data)) {
    return Response.json({ error: 'Your account already has a paid plan.' }, { status: 409 });
  }

  const p = profileRes.data || {};
  const coaches = coachesRes.data || [];
  const schools = new Set(coaches.map((c) => String(c.school || '').trim().toLowerCase()).filter(Boolean)).size;

  let upgradeUrl;
  try {
    upgradeUrl = `${SITE}/upgrade?t=${upgradeToken(user.id)}`;
  } catch (e) {
    console.error('parent-upgrade: could not sign the link:', e);
    return Response.json({ error: 'This isn’t working right now. Email info@recruitgrid.app and I’ll send it by hand.' }, { status: 500 });
  }

  const { subject, html } = parentUpgradeEmail({
    firstName: String(p.name || '').trim().split(/\s+/)[0] || '',
    schools,
    coaches: coaches.length,
    contacted: coaches.filter((c) => lastContactAt(c)).length,
    questionnaires: coaches.filter((c) => c.questionnaire_submitted_at).length,
    profileUrl: p.public_published && p.public_slug ? `recruitgrid.app/${p.public_slug}` : '',
    sport: p.sport || '',
    limit: FREE_COACH_LIMIT,
    upgradeUrl,
  });

  try {
    await sendEmail({ to: email, subject, html });
  } catch (e) {
    console.error('parent-upgrade: send failed:', e);
    return Response.json({ error: 'The email didn’t send. Try again in a minute.' }, { status: 502 });
  }

  // After the send, so a failed send can be tried again. If this write fails
  // the email still went, so say so rather than inviting a second one.
  const { error: metaErr } = await admin.auth.admin.updateUserById(user.id, {
    app_metadata: { rg_parent_pitch: { to: [...record.to, email], at: new Date().toISOString() } },
  });
  if (metaErr) console.error('parent-upgrade: sent, but not recorded:', metaErr.message);

  return Response.json({ ok: true, status: 'sent', sentTo: maskEmail(email) });
}
