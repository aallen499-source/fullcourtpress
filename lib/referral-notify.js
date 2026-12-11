// Tells an athlete that a teammate joined from their invite (lib/referrals.js):
// a push if they turned those on, and one email. Next-only (push needs the
// app's VAPID setup), so it lives apart from lib/referrals.js.

import { sendPushToUser } from '@/lib/push';
import { sendEmail } from '@/lib/parent-weekly';
import { inviteRewardEmail } from '@/lib/emails/invite-reward';

export function inviteNotifier(admin) {
  return async ({ inviterId, inviteeFirstName, until, rewarded }) => {
    const who = inviteeFirstName || 'A teammate';
    try {
      await sendPushToUser(admin, inviterId, {
        title: `${who} joined from your invite`,
        body: rewarded ? 'You both get two weeks of Athlete.' : 'Thanks for spreading the word.',
        url: '/app',
        tag: 'invite-reward',
      });
    } catch (e) {
      console.error('invite notify: push failed:', e?.message || e);
    }
    const { data: p } = await admin.from('profiles').select('name, login_email').eq('id', inviterId).maybeSingle();
    const { data: authUser } = await admin.auth.admin.getUserById(inviterId);
    const to = authUser?.user?.email || p?.login_email;
    if (!to) return;
    const { subject, html } = inviteRewardEmail({ firstName: String(p?.name || '').trim().split(/\s+/)[0], teammate: inviteeFirstName, until, rewarded });
    await sendEmail({ to, subject, html });
  };
}
