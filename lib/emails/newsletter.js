// Weekly newsletter email.
//
// Same construction rules as camp-reminder.js: tables and inline styles,
// because Outlook renders through Word and drops <style> blocks, flexbox and
// grid. Absolute image URLs, and every element degrades to something readable
// when images are blocked.
//
// One difference that matters legally: this is MARKETING, not transactional.
// CAN-SPAM requires a physical postal address in the footer of commercial
// email, so the one shell() adds (POSTAL in theme.js) must not be removed.
// The camp reminder has no such requirement, which is why it has no address.

import { tipForWeek } from '../newsletter-tips';
import { esc, campRow, label, para, header, button, shell, MUTED, SITE } from './theme.js';

function section(heading, camps) {
  if (!camps.length) return '';
  return `<tr><td style="padding:22px 36px 0;">
     ${label(esc(heading))}
     <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${camps.map(campRow).join('')}</table>
   </td></tr>`;
}

/**
 * @param {object}   opts
 * @param {string}   opts.firstName      may be empty
 * @param {Array}    opts.newCamps       camps added in the last week
 * @param {Array}    opts.upcomingCamps  camps happening soon
 * @param {string}   opts.unsubscribeUrl must carry &type=newsletter
 * @param {Date}     [opts.now]
 */
export function newsletterEmail({ firstName, newCamps = [], upcomingCamps = [], unsubscribeUrl, now = new Date() }) {
  const tip = tipForWeek(now);

  // The subject leads with the tip rather than "RecruitGrid Weekly". A brand
  // name in the subject line is what people learn to skip; a specific, useful
  // sentence is what gets opened.
  const subject = tip.title;

  const preheader = newCamps.length
    ? `${newCamps.length} new camp${newCamps.length === 1 ? '' : 's'} added this week`
    : 'This week\'s recruiting tip';

  const body = [
    header(esc(tip.title), '', 'This week'),
    `<tr><td style="padding:14px 36px 6px;">${para(esc(tip.body))}</td></tr>`,
    section('Just added', newCamps),
    section('Coming up', upcomingCamps),
    button(`${SITE}/app`, 'Open RecruitGrid'),
  ].join('');
  const footer = `You're getting this because you turned on the weekly email in <a href="${SITE}/app" style="color:${MUTED};">RecruitGrid</a>. <a href="${esc(unsubscribeUrl)}" style="color:${MUTED};text-decoration:underline;">Unsubscribe</a>`;

  return { subject, html: shell({ title: subject, preheader, body, footer }) };
}
