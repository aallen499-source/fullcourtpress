// Camp reminder email.
//
// Written as tables with inline styles on purpose. Outlook renders through
// Word, which ignores flexbox, grid, and most <style> blocks — a layout that
// looks right in a browser can collapse entirely there. Tables and inline
// attributes are the boring thing that works everywhere.
//
// Images are absolute URLs because there is no page context in an inbox, and
// every meaningful element degrades if images are blocked: the header still
// reads as text, and the CTA is a styled link rather than an image.

import { BODY, FONT, LINE, MUTED, SITE, button, esc, header, para, shell, small } from './theme.js';
import { readerVoice } from './voice.js';

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC', // camp dates are plain dates; local parsing shifts them a day
  });
}

export function campReminderEmail({ firstName, parent = false, camp, daysAway, unsubscribeUrl }) {
  // parent: the account was set up by a parent for their athlete (voice.js).
  const v = readerVoice({ firstName, parent });
  const when = formatDate(camp.date);
  const countdown =
    daysAway === 0 ? 'is today' : daysAway === 1 ? 'is tomorrow' : `is in ${daysAway} days`;

  const where = [camp.city, camp.state].filter(Boolean).join(', ');
  const rows = [
    ['When', when],
    ['Where', where || null],
    ['Division', camp.division || null],
    ['Cost', camp.cost != null ? `$${camp.cost}` : null],
  ].filter(([, v]) => v);

  const detailRows = rows
    .map(
      ([name, value]) => `<tr>
          <td width="92" valign="top" style="padding:7px 0;font:700 12px/1.8 ${FONT};letter-spacing:.08em;text-transform:uppercase;color:${MUTED};">${name}</td>
          <td style="padding:7px 0;font:400 16px/1.5 ${FONT};color:${BODY};">${esc(value)}</td>
        </tr>`
    )
    .join('');

  const subject = `${camp.camp_name} ${countdown} · ${camp.school}`;

  const body = [
    header(esc(camp.camp_name), esc(camp.school), `${parent ? `${v.Athlete}’s` : 'Your'} camp ${countdown}`),
    `<tr><td style="padding:14px 36px 2px;">
       ${para(parent ? `Hi, a reminder about a camp ${v.athlete} is registered for.` : `${v.hi.replace(/,$/, '')}, a reminder about a camp you're registered for.`)}
       <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${LINE};border-bottom:1px solid ${LINE};margin:0 0 8px;">
         <tr><td style="padding:4px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${detailRows}</table></td></tr>
       </table>
     </td></tr>`,
    button(camp.source_url || `${SITE}/app`, camp.source_url ? 'Camp details &amp; registration' : 'Open RecruitGrid'),
    `<tr><td style="padding:6px 36px 6px;">${small("Double-check the time and what to bring on the school's own page. Details change after we verify them.")}</td></tr>`,
  ].join('');
  const footer = `You're getting this because you marked this camp as registered in <a href="${SITE}/app" style="color:${MUTED};">RecruitGrid</a>. <a href="${esc(unsubscribeUrl)}" style="color:${MUTED};text-decoration:underline;">Turn off camp reminders</a>`;
  const preheader = `${camp.school} · ${when}${where ? ' · ' + where : ''}`;

  return { subject, html: shell({ title: subject, preheader, body, footer, postal: false }) };
}
