import Stripe from 'stripe';
import { createClient } from '@/lib/supabase-server';
import { createAdminClient } from '@/lib/supabase-admin';
import { ensureInviteCode, inviteUrl, claimReferral, rewardIfReady, rewardedCount, MAX_REWARDED, INVITE_DAYS } from '@/lib/referrals';
import { inviteNotifier } from '@/lib/referral-notify';

// Teammate invites (Dec 2026, lib/referrals.js).
//   GET                     my invite link, and teammates who joined that I
//                           haven't seen yet
//   POST {action:'claim', code}  this new account came from an invite
//   POST {action:'check'}        reward it if I've now added a school
//   POST {action:'seen', id}     hide a "joined from your invite" notice

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const stripeOrNull = () => (process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null);

async function me() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user || null;
}

export async function GET() {
  const user = await me();
  if (!user) return Response.json({ error: 'Sign in again.' }, { status: 401 });
  const admin = createAdminClient();
  const code = await ensureInviteCode(admin, user.id);
  const [{ data: joined }, rewarded] = await Promise.all([
    admin.from('referrals').select('id, invitee_id, rewarded_at, inviter_rewarded, inviter_until').eq('inviter_id', user.id).not('rewarded_at', 'is', null).is('inviter_seen_at', null),
    rewardedCount(admin, user.id),
  ]);
  let names = new Map();
  if (joined?.length) {
    const { data: ps } = await admin.from('profiles').select('id, name').in('id', joined.map((r) => r.invitee_id));
    names = new Map((ps || []).map((p) => [p.id, String(p.name || '').trim().split(/\s+/)[0]]));
  }
  return Response.json({
    code,
    link: code ? inviteUrl(code) : null,
    rewarded,
    max: MAX_REWARDED,
    days: INVITE_DAYS,
    joined: (joined || []).map((r) => ({ id: r.id, firstName: names.get(r.invitee_id) || '', rewarded: r.inviter_rewarded, until: r.inviter_until })),
  });
}

export async function POST(request) {
  const user = await me();
  if (!user) return Response.json({ error: 'Sign in again.' }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const admin = createAdminClient();

  if (body?.action === 'seen') {
    if (!UUID.test(String(body.id || ''))) return Response.json({ error: 'Bad id.' }, { status: 400 });
    await admin.from('referrals').update({ inviter_seen_at: new Date().toISOString() }).eq('id', body.id).eq('inviter_id', user.id);
    return Response.json({ ok: true });
  }

  let ref = null;
  if (body?.action === 'claim') {
    const out = await claimReferral(admin, { inviteeId: user.id, inviteeCreatedAt: user.created_at, code: body.code });
    if (out?.skipped) return Response.json({ ok: false, reason: out.skipped });
    ref = out;
  } else if (body?.action === 'check') {
    const { data } = await admin.from('referrals').select('*').eq('invitee_id', user.id).maybeSingle();
    ref = data;
  } else {
    return Response.json({ error: 'Unknown action.' }, { status: 400 });
  }
  if (!ref) return Response.json({ ok: true, referral: false });
  const r = ref.rewarded_at
    ? { rewarded: true, already: true, inviteeUntil: ref.invitee_until }
    : await rewardIfReady(admin, ref, { stripe: stripeOrNull(), notify: inviteNotifier(admin) });
  return Response.json({ ok: true, referral: true, ...r });
}
