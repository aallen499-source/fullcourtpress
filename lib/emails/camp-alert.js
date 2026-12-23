// Camp alert emails, for visitors without an account (Dec 10 2026).
//
// Someone on a camp page (say, Texas softball) leaves an email address and
// hears from us when a new camp for that sport and state is posted. That's all
// they signed up for, so that's all these say. Two emails:
//
//   confirm  the one email sent before they click: nobody gets alerts for an
//            address someone else typed in.
//   alert    sent only when there is a new camp to show, at most once a week.
//
// Same construction rules as newsletter.js (tables, inline styles, Outlook).
// The alert is marketing in CAN-SPAM's sense, so it carries the postal address
// and a working unsubscribe; the confirm email carries both too, which costs
// nothing.

import { esc, campRow, para, small, header, button, shell, INK, MUTED, SITE } from './theme.js';

function formatDate(d) {
  return new Date(`${d}T00:00:00Z`).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

const footerFor = (why, unsubscribeUrl) =>
  `${why} <a href="${esc(unsubscribeUrl)}" style="color:${MUTED};text-decoration:underline;">Unsubscribe</a>`;

/**
 * The one email sent before someone confirms.
 * @param {object} o
 * @param {string} o.what           e.g. "Texas softball camps"
 * @param {string} o.confirmUrl
 * @param {string} o.unsubscribeUrl
 */
export function campAlertConfirmEmail({ what, confirmUrl, unsubscribeUrl }) {
  const subject = `Confirm your alerts for ${what}`;
  const body = [
    header("One tap and you're set"),
    `<tr><td style="padding:14px 36px 2px;">
       ${para(`Confirm this address and we'll email you when a new ${esc(what.replace(/ camps$/, ''))} camp is posted on RecruitGrid. At most one email a week, and only when there's something new.`)}
     </td></tr>`,
    button(confirmUrl, 'Confirm my alerts'),
    `<tr><td style="padding:6px 36px 6px;">${small("Didn't ask for this? Ignore it and you won't hear from us again.")}</td></tr>`,
  ].join('');
  return {
    subject,
    html: shell({
      title: subject,
      preheader: 'Confirm and we’ll email you when a new camp is posted.',
      body,
      footer: footerFor(`Someone entered this address on RecruitGrid for ${esc(what)}.`, unsubscribeUrl),
    }),
  };
}

/**
 * The alert itself: only ever sent with at least one camp.
 * @param {object} o
 * @param {string} o.what           e.g. "Texas softball camps"
 * @param {Array}  o.camps          new camps, soonest first
 * @param {string} o.pageUrl        the camp page they signed up on
 * @param {string} o.unsubscribeUrl
 */
export function campAlertEmail({ what, camps, pageUrl, unsubscribeUrl }) {
  const n = camps.length;
  const subject = n === 1
    ? `New: ${camps[0].school} ${camps[0].camp_name}`.slice(0, 110)
    : `${n} new ${what}`;
  const body = [
    header(n === 1 ? `A new camp for ${esc(what)}` : `${n} new ${esc(what)}`, '', 'Just posted'),
    `<tr><td style="padding:10px 36px 8px;">
       <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${camps.map(campRow).join('')}</table>
     </td></tr>`,
    button(pageUrl, `See all ${esc(what)}`),
    `<tr><td style="padding:6px 36px 6px;">
       ${small(`Going to camps this year? A free RecruitGrid account keeps your camps, coaches and follow-ups in one place. <a href="${SITE}/signin?intent=new" style="color:${INK};">Start free</a>`)}
     </td></tr>`,
  ].join('');
  return {
    subject,
    html: shell({
      title: subject,
      preheader: n === 1 ? `${camps[0].school}, ${formatDate(camps[0].date)}` : `${n} camps just posted`,
      body,
      footer: footerFor(`You asked for alerts for ${esc(what)} on RecruitGrid.`, unsubscribeUrl),
    }),
  };
}
