// "Maya joined from your invite" (Dec 2026, lib/referrals.js): to the athlete
// whose invite link a teammate used, once the teammate added a school. One
// email per teammate, and only the first MAX_REWARDED earn time.

import { esc, shell, header, button } from './parent-weekly.js';

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif";
const BODY = '#2A2C30';
const SITE = 'https://recruitgrid.app';

const longDate = (iso) => new Date(iso).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'America/Los_Angeles' });

export function inviteRewardEmail({ firstName = '', teammate = '', until = null, rewarded = true }) {
  const who = teammate || 'A teammate';
  const subject = `🎉 ${who} joined RecruitGrid from your invite`;
  const what = !rewarded
    ? 'Thank you for spreading the word. You’ve had the two weeks for your first three teammates, so this one is a thank-you only.'
    : until
      ? `You both get two weeks of Athlete. Yours runs until <b>${esc(longDate(until))}</b>: Coach Finder, every verified camp and unlimited schools.`
      : 'You both get two weeks of Athlete. Since you already pay for Athlete, yours is a credit that comes off your next renewal.';
  const body = [
    header(`🎉 ${esc(who)} joined from your invite`, ''),
    `<tr><td style="padding:22px 32px 2px;">
       <p style="margin:0 0 12px;font:400 15px/1.6 ${FONT};color:${BODY};">${firstName ? `${esc(firstName)}, ` : ''}${esc(who)} signed up with your invite link and added their first school.</p>
       <p style="margin:0;font:400 15px/1.6 ${FONT};color:${BODY};">${what}</p>
     </td></tr>`,
    button(`${SITE}/app`, rewarded && until ? 'Open Coach Finder →' : 'Open RecruitGrid →'),
  ].join('');
  const footer = 'You’re getting this because a teammate joined RecruitGrid with your invite link. One email per teammate.';
  return { subject, html: shell({ title: subject, preheader: rewarded ? 'Two weeks of Athlete for both of you.' : 'Thanks for spreading the word.', body, footer }) };
}
