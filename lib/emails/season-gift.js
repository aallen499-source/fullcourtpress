// Season Pass gift emails (Dec 2026). See lib/season-gift.js.
//
//   recipientEmail  the gift itself, to the athlete (or their parent) on the
//                   day the buyer picked
//   buyerEmail      to whoever paid: what happens next, the code as a backup
//                   and, for a printed gift, the card
//
// One email each, to someone who asked for it (the buyer) or was given a
// paid gift (the athlete), so neither carries an unsubscribe; both carry the
// postal address through the shared shell. Names and the note are typed by
// the buyer, so everything they wrote is escaped.

import { INK, MUTED, GOLD, FONT, esc, para, list, callout, header, button, shell } from './theme.js';
import { GIFT_MONTHS, showCode, redeemUrl, cardUrl, longDay, todayPT } from '../season-gift.js';


const p = para;
const row = (inner, pad = '22px 36px 2px') => `<tr><td style="padding:${pad};">${inner}</td></tr>`;
const first = (name) => String(name || '').trim().split(/\s+/)[0] || '';

function noteBlock(note) {
  if (!note) return '';
  return `${callout(`<i>${esc(note)}</i>`)}`;
}

function codeBlock(code) {
  return `<div style="font:400 13px/1.5 ${FONT};color:${MUTED};margin:0 0 4px;">Your gift code</div>
    <div style="display:inline-block;font:700 22px/1 'Courier New',monospace;letter-spacing:3px;color:${INK};background:#ffffff;border:1px dashed ${GOLD};border-radius:8px;padding:10px 14px;">${esc(showCode(code))}</div>`;
}

export function recipientEmail(g) {
  const from = g.buyer_name || 'Someone';
  const subject = `${from} gave you a RecruitGrid Season Pass 🎁`;
  const body = [
    header(`🎁 ${esc(from)} gave you a RecruitGrid Season Pass`, ''),
    row(`${noteBlock(g.note)}
      ${p(`${first(g.recipient_name) ? `${esc(first(g.recipient_name))}, that’s` : 'That’s'} ${GIFT_MONTHS} months of everything in Athlete: every college coach in your sport with their email address, every verified camp and as many schools on your list as you want.`)}
      ${p(`<b>The ${GIFT_MONTHS} months start when you press the button,</b> so you can save it for camp season. It doesn’t expire.`)}`),
    button(redeemUrl(g.code), 'Start my Season Pass →'),
    row(`${codeBlock(g.code)}
      <p style="margin:12px 0 0;font:400 14px/1.6 ${FONT};color:${MUTED};">Already on RecruitGrid? It goes on your account. New? Setting up takes about two minutes and the Free plan is yours either way.</p>`, '14px 36px 8px'),
  ].join('');
  const footer = `${esc(from)} bought this gift for you on RecruitGrid. This is the only email about it.`;
  return { subject, html: shell({ title: subject, preheader: `${GIFT_MONTHS} months of everything in Athlete, whenever you’re ready.`, body, footer }) };
}

export function buyerEmail(g, { now = Date.now() } = {}) {
  const to = first(g.recipient_name) || 'your athlete';
  const printed = g.delivery === 'print';
  const today = todayPT(now);
  const when = !printed && g.send_on && g.send_on > today
    ? `We’ll email it to ${esc(to)} at ${esc(g.recipient_email)} on ${longDay(g.send_on)}, early in the morning.`
    : `We emailed it to ${esc(to)} at ${esc(g.recipient_email)}.`;
  const subject = printed ? `Your gift card for ${to} is ready to print 🎁` : `Your Season Pass gift for ${to} is set 🎁`;
  const body = [
    header(printed ? `🎁 Your gift card for ${esc(to)}` : `🎁 Your gift for ${esc(to)} is set`, ''),
    row(`${p(`Thank you${g.buyer_name ? `, ${esc(g.buyer_name)}` : ''}. ${printed ? `Print the card and give it to ${esc(to)} whenever you like.` : when}`)}
      ${p(`${esc(to)} starts the ${GIFT_MONTHS} months when they’re ready, so it can wait for camp season. It doesn’t expire.`)}`),
    printed ? button(cardUrl(g.code), 'Open the card to print →') : '',
    row(`${codeBlock(g.code)}
      <p style="margin:12px 0 0;font:400 14px/1.6 ${FONT};color:${MUTED};">Keep this code in case the email goes astray. ${esc(to)} can enter it at recruitgrid.app/redeem.${printed ? '' : ` Want to print a card too? <a href="${esc(cardUrl(g.code))}" style="color:${MUTED};">Here it is</a>.`}</p>`, '14px 36px 8px'),
  ].join('');
  const footer = 'You’re getting this because you bought a Season Pass gift on RecruitGrid. Questions? Reply or write to info@recruitgrid.app.';
  return { subject, html: shell({ title: subject, preheader: printed ? 'Your card and gift code.' : 'What happens next, and your gift code.', body, footer }) };
}

export const giftEmails = { recipientEmail, buyerEmail };
