// "Your email to a coach didn't go through" (app/api/resend-webhook, 2026-12-11).
// The usual reason is a coach who changed jobs, so the email points at the
// school's staff page to find who coaches there now.
import { esc, shell, header, button } from './parent-weekly';
import { readerVoice } from './voice';

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif";
const BODY = '#2A2C30';
const MUTED = '#6B6E75';
const SITE = 'https://recruitgrid.app';
const para = (t) => `<p style="margin:0 0 12px;font:400 15px/1.6 ${FONT};color:${BODY};">${t}</p>`;

export function bounceAlertEmail({ firstName = '', parent = false, coachName = '', school = '', address = '', sentAt, staffUrl = '' }) {
  const hi = readerVoice({ firstName, parent }).hi;
  const who = coachName && coachName !== 'Coaching Staff' ? `Coach ${esc(coachName.trim().split(/\s+/).slice(-1)[0])}` : 'the coach';
  const at = school ? ` at ${esc(school)}` : '';
  const when = sentAt
    ? ` on ${new Date(sentAt).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'America/Los_Angeles' })}`
    : '';
  const subject = `Your email to ${school || 'a coach'} didn't go through`;
  const body = [
    header('That email bounced', school ? esc(school) : ''),
    `<tr><td style="padding:24px 32px 2px;">
      ${para(hi)}
      ${para(`Your email to ${who}${at}${when} bounced back. The address <strong>${esc(address)}</strong> no longer takes mail, so the coach never saw it.`)}
      ${para('The most common reason is that the coach changed jobs. Here is how to fix it:')}
      <ol style="margin:0 0 12px;padding-left:20px;font:400 15px/1.7 ${FONT};color:${BODY};">
        <li>Open the school’s staff page and find who coaches your sport there now.</li>
        <li>Update the coach on your RecruitGrid list with the new name and email.</li>
        <li>Send your email again. It only takes a minute.</li>
      </ol>
    </td></tr>`,
    button(staffUrl || `${SITE}/app`, staffUrl ? 'Open the staff page →' : 'Open my list →'),
    `<tr><td style="padding:6px 32px 10px;">
      <p style="margin:0;font:400 13px/1.6 ${FONT};color:${MUTED};">The coach is marked “Email bounced” on <a href="${SITE}/app" style="color:${MUTED};">your list</a> until the address is updated.</p>
    </td></tr>`,
  ].join('');
  const footer = 'You got this because an email you sent through RecruitGrid could not be delivered.';
  return { subject, html: shell({ title: subject, preheader: 'The address no longer works. Here is how to reach the right coach.', body, footer }) };
}
