// The single reminder for someone who asked for a sign-in link and never
// clicked it (app/api/cron/signup-reminder).
//
// Written to be read by somebody who has forgotten doing this. They typed an
// address into a box a day ago, got nothing useful out of it, and have no
// particular reason to trust the next email either. So it says what it is in
// the first line, carries one link, and says plainly that it is the only one.
//
// The link is a real, freshly generated sign-in link rather than a trip back
// to the sign-in form. Someone who did not engage the first time will not do
// two steps now, and the first step is the one that already failed them.

import { esc, shell, header, button } from './parent-weekly';

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif";
const BODY = '#2A2C30';
const MUTED = '#6B6E75';

const para = (text) => `<p style="margin:0 0 12px;font:400 15px/1.6 ${FONT};color:${BODY};">${text}</p>`;

/**
 * @param {object} o
 * @param {string} o.signInUrl  a fresh, single-use sign-in link
 * @param {string} [o.code]     the same link's 6-digit code, for a sign-in page that is still open
 * @param {string} o.stopUrl    one-click "don't email me again"
 */
export function signupReminderEmail({ signInUrl, code = '', stopUrl }) {
  // Sent about an hour after they asked (2026-12-18; was a day). The code
  // leads the subject so it shows in the inbox list without opening the email,
  // and the sign-in page strips everything but the digits if they paste it all.
  const subject = code ? `${code} is your new RecruitGrid code` : 'Your new RecruitGrid sign-in link';
  const codeBlock = code
    ? `<tr><td style="padding:4px 32px 18px;">
      <p style="margin:0 0 8px;font:400 15px/1.6 ${FONT};color:${BODY};">Still have the sign-in page open? Type this code there:</p>
      <div style="display:inline-block;padding:10px 18px;border:1px solid #E2E3E6;border-radius:8px;background:#F7F7F8;font:700 28px/1.2 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:6px;color:${BODY};">${esc(code)}</div>
    </td></tr>`
    : '';
  const body = [
    header('Here’s a new sign-in code', 'Your first one didn’t get used'),
    `<tr><td style="padding:24px 32px 6px;">
      ${para('Hi there,')}
      ${para('You started signing up for RecruitGrid about an hour ago and didn’t get to finish. Here’s a fresh way in.')}
    </td></tr>`,
    codeBlock,
    `<tr><td style="padding:0 32px 6px;">
      ${para(code ? 'Or tap the button. It signs you straight in, no password needed.' : 'The button signs you straight in. No password needed.')}
    </td></tr>`,
    button(signInUrl, 'Sign in to RecruitGrid →'),
    `<tr><td style="padding:14px 32px 10px;">
      <p style="margin:0 0 10px;font:400 13px/1.6 ${FONT};color:${MUTED};">
        The code and button work for one hour. After that, go to
        <a href="https://recruitgrid.app/signin" style="color:${MUTED};">recruitgrid.app/signin</a>
        and we’ll send a new one in seconds.
      </p>
      <p style="margin:0 0 10px;font:400 13px/1.6 ${FONT};color:${MUTED};">
        If the first email never turned up, check spam or junk. Marking it
        “not spam” keeps the next one out of there.
      </p>
      <p style="margin:0;font:400 13px/1.6 ${FONT};color:${MUTED};">
        This is the only reminder I’ll send. If you’ve changed your mind, just ignore it
        and you won’t hear from me again.<br>Angela
      </p>
    </td></tr>`,
  ].join('');

  // No "you are getting this because you are a subscriber" line, because they
  // are not one and saying so would be false. They asked for a sign-in link
  // and this is that link — which is also why the stop link says what it does
  // rather than "unsubscribe": there is no list to leave.
  const footer =
    `Someone used this address to sign up at recruitgrid.app. If that wasn’t you, ignore this email. ` +
    `Nobody can get into an account without the code or the button above. ` +
    `<a href="${esc(stopUrl)}" style="color:${MUTED};text-decoration:underline;">Don’t email me again</a>`;

  return {
    subject,
    html: shell({
      title: subject,
      preheader: code ? `Your code is ${code}. It works for one hour.` : 'Here’s a fresh sign-in link. It works for one hour.',
      body,
      footer,
    }),
  };
}
