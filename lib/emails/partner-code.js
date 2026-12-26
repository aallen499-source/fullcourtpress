// "Here's your code" for a partner who said yes (sent by Angela from the
// Partners section of /outreach, added 2026-12-26).
//
// Only ever goes to someone who has replied yes. Resend bans cold email
// (https://resend.com/legal/acceptable-use), so a partner's FIRST note stays
// in Angela's own mail; this one they asked for. The route refuses to send it
// to a lead that isn't marked yes.
//
// The discount and the number of uses come from Stripe at send time
// (codeTerms in lib/partner-codes.js), never from here.
import { GOLD, GOLD_TEXT, INK, LINE, MUTED, CREAM, TINT, FONT, SITE, POSTAL, esc, para, small, list, label, header, button, section, shell } from './theme.js';
import { PLANS } from '../plans.js';

const SEASON = PLANS.find((p) => p.id === 'season');

/** The people a partner would hand the code to. */
const FAMILIES = { club: 'your team’s families', trainer: 'the families you train', photographer: 'the families you work with' };

// A code is one unbreakable word, up to 20 letters, so a long one gets smaller
// type or it would push the whole email wider than a phone.
const codeSize = (code) => (code.length <= 8 ? 34 : code.length <= 10 ? 26 : code.length <= 14 ? 20 : 15);

/** What the note box starts with. Angela can change every word. */
export function partnerCodeNote(kind) {
  return `${kind === 'club' ? 'Hi Coach,' : 'Hi,'}\n\nThank you for saying yes. Below you’ll find your code, how families use it and a short message you can copy and send.`;
}

/**
 * @param {object} o
 * @param {string} o.name   the partner's name
 * @param {string} o.kind   club, trainer or photographer
 * @param {string} o.note   Angela's opening lines, plain text
 * @param {string} o.code   their promotion code
 * @param {number} o.off    whole dollars off, from Stripe
 * @param {number} [o.uses] how many times it works, from Stripe
 */
export function partnerCodeEmail({ name, kind, note, code, off, uses = null }) {
  const full = Number(String(SEASON.price).replace(/[^\d.]/g, ''));
  const price = `$${full - off}`;
  const who = FAMILIES[kind] || FAMILIES.photographer;
  const paragraphs = String(note || '').trim().split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const limits = `${uses ? `It works ${uses} times` : 'It works for every family'} and has no end date.`;
  const gets = 'four months of everything in the Athlete plan: college coach email addresses, every verified camp and room for every school on their list';
  const steps = ['Sign up at recruitgrid.app', 'Tap Upgrade and pick Season Pass', `Enter ${code} at checkout`];
  const share = `RecruitGrid helps high school athletes find college questionnaires, coach emails and camps in one place. Use code ${code} for $${off} off the Season Pass, so it’s ${price} instead of ${SEASON.price} for four months. Sign up at recruitgrid.app.`;
  const cards = 'Want printed cards to hand out? Just reply and I’ll send you one with your code on it.';
  const why = 'You’re getting this because you said yes to a code for your families. Reply any time if you’d like it turned off.';

  const subject = `Your RecruitGrid code: ${code}`;
  const body = [
    header('Your code is ready', esc(name), 'For your families'),
    `<tr><td style="padding:18px 36px 0;">
      ${paragraphs.map((p) => para(esc(p).replace(/\n/g, '<br>'))).join('')}
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 18px;background:${TINT};border:1px solid ${GOLD};border-radius:12px;"><tr><td align="center" style="padding:22px 16px 20px;">
        ${label('Your code', GOLD_TEXT)}
        <div style="font:700 ${codeSize(code)}px/1.2 ${FONT};letter-spacing:.02em;color:${INK};">${esc(code)}</div>
        <div style="font:400 15px/1.5 ${FONT};color:${INK};margin-top:8px;">$${off} off the Season Pass: <strong>${price}</strong> instead of ${SEASON.price}</div>
      </td></tr></table>
      ${para(`That gives ${who} ${gets}. It’s one payment that ends on its own, with nothing to cancel.`)}
    </td></tr>`,
    section(`${label('How a family uses it')}${list(steps.map(esc), 'ol')}`),
    section(`${label('A message you can copy')}
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 14px;background:${CREAM};border:1px solid ${LINE};border-radius:10px;"><tr><td style="padding:14px 18px;font:400 15px/1.6 ${FONT};color:${INK};">${esc(share)}</td></tr></table>
      ${small(`${limits} ${cards}`)}`),
    button(SITE, 'See RecruitGrid →'),
    `<tr><td style="padding:10px 36px 8px;font:400 16px/1.6 ${FONT};color:${INK};">Thank you for all you do for these athletes.<br><br>Angela<br><span style="color:${MUTED};">RecruitGrid</span></td></tr>`,
  ].join('');

  const text = [
    ...paragraphs,
    `YOUR CODE: ${code}\n$${off} off the Season Pass: ${price} instead of ${SEASON.price}`,
    `That gives ${who} ${gets}. It’s one payment that ends on its own, with nothing to cancel.`,
    `How a family uses it:\n${steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}`,
    `A message you can copy:\n${share}`,
    `${limits} ${cards}`,
    'Thank you for all you do for these athletes.\n\nAngela\nRecruitGrid\nrecruitgrid.app',
    `${why}\n${POSTAL}`,
  ].join('\n\n');

  return { subject, html: shell({ title: subject, preheader: `$${off} off the Season Pass for ${who}`, body, footer: why }), text };
}
