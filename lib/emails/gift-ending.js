// The heads-up before a two-week gift of the full plan ends.
//
// The gift (lib/plan-access.js, added 2026-12-07) is Angela's thank-you to
// the families using RecruitGrid the most. This is the one automatic email about it,
// sent GIFT_REMINDER_DAYS before the end by the subscription reminders cron.
//
// The plans are listed Athlete Yearly and Monthly first (names match lib/plans.js since 2026-12-13): a gift ends in December, and a Season
// Pass bought then runs out in April, before summer camps, so the email must
// not call it the camp-season plan.
//
// It is about the account holder's own plan, so it is account mail like the
// other plan reminders, not marketing. It says what happens (nothing is lost),
// what the plans cost and gives one button. The button is the signed upgrade
// link from lib/parent-upgrade.js rather than /pricing, so it works for a
// parent the email is forwarded to: whoever pays, the plan lands on this
// account (client_reference_id), which a forwarded /pricing link can't do.
//
// Built from the parent-weekly layout so it matches the Sunday update.
// Account holders are mostly high school athletes, and some accounts are run
// by a parent, so the greeting comes from readerVoice.

import { esc, shell, header, button } from './parent-weekly';
import { readerVoice } from './voice';

const INK = '#17181A';
const BODY = '#2A2C30';
const MUTED = '#6B6E75';
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif";

const para = (html, size = 15, color = BODY, bottom = 14) =>
  `<p style="margin:0 0 ${bottom}px;font:400 ${size}px/1.6 ${FONT};color:${color};">${html}</p>`;

/**
 * @param {object} a
 * @param {string} [a.firstName]  the first name on the profile
 * @param {boolean} [a.parent]    the account is run by a parent
 * @param {string} a.endsOn       ISO end of the gift
 * @param {string} a.upgradeUrl   signed /upgrade link for this account
 * Gifts ending Dec 1 to 24 (Pacific) offer an extra week for finals: Angela
 * extends it by hand when they reply (added 2026-12-13 after Massimo asked).
 * Replies go to info@ (reply_to in the subscription reminders cron).
 * @param {boolean} [a.keepsFinder] Coach Finder stays after the gift (accounts
 *                                  made before Nov 11 2026 keep it free)
 */
export function giftEndingEmail({ firstName = '', parent = false, endsOn, upgradeUrl, keepsFinder = false }) {
  const v = readerVoice({ firstName, parent });
  const when = new Date(endsOn).toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', timeZone: 'America/Los_Angeles',
  });
  const [m, d] = new Date(endsOn).toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', timeZone: 'America/Los_Angeles' }).split('/').map(Number);
  const offerWeek = m === 12 && d <= 24;
  const whose = parent ? `${v.athlete}’s account` : 'your account';
  const subject = `Your full RecruitGrid plan ends ${when}`;

  const body = [
    header('Your gift ends soon', ''),
    `<tr><td style="padding:24px 32px 2px;">
       ${para(v.hi)}
       ${para(`The two weeks of the full plan end on <b style="color:${INK};">${esc(when)}</b>. After that ${whose} goes back to the Free plan.`)}
       ${para(`Nothing you added goes away. Every school, email and note stays where it is. You just can't add more than 10 schools${keepsFinder ? ' or' : ','}${keepsFinder ? '' : ' use Coach Finder or'} see camp prices and sign-up links.`)}
       ${para('To keep the full plan:', 15, BODY, 6)}
       <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 14px;">
         <tr><td style="padding:6px 0;font:400 15px/1.5 ${FONT};color:${BODY};"><b style="color:${INK};">Athlete Yearly</b>, $79 a year.</td></tr>
         <tr><td style="padding:6px 0;font:400 15px/1.5 ${FONT};color:${BODY};"><b style="color:${INK};">Athlete Monthly</b>, $12 a month. Cancel any time.</td></tr>
         <tr><td style="padding:6px 0;font:400 15px/1.5 ${FONT};color:${BODY};"><b style="color:${INK};">Season Pass</b>, $39 once for 4 months. It doesn't renew.</td></tr>
       </table>
     </td></tr>`,
    button(upgradeUrl, 'Keep the full plan'),
    `<tr><td style="padding:6px 32px 10px;">
       ${offerWeek ? para('Busy with finals? Reply to this email and I\'ll add a week.', 15, BODY) : ''}
       ${para(`If a parent handles payments, forward this email to them. The button works for them too, and the plan goes on ${whose}.`, 13, MUTED)}
       ${para('Angela<br>RecruitGrid', 15, BODY, 2)}
     </td></tr>`,
  ].join('');

  return {
    subject,
    html: shell({
      title: subject,
      preheader: 'Nothing you added goes away. Here is how to keep the full plan.',
      body,
      footer: 'You got this because you have a two-week gift of the full RecruitGrid plan. You get this reminder once.',
    }),
  };
}
