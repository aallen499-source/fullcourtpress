// "10 of 10 coaches on your list" (app/api/cron/free-limit, 2026-12-11).
// Leads with what keeps working and ends with a way to keep going without
// paying, so it reads as a heads-up, not a pitch. Prices come from lib/plans.
import { esc, shell, header, button } from './parent-weekly';
import { readerVoice } from './voice';

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif";
const BODY = '#2A2C30';
const MUTED = '#6B6E75';
const SITE = 'https://recruitgrid.app';
const para = (t) => `<p style="margin:0 0 12px;font:400 15px/1.6 ${FONT};color:${BODY};">${t}</p>`;
const list = (items) => `<ul style="margin:0 0 12px;padding-left:20px;font:400 15px/1.7 ${FONT};color:${BODY};">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;

/** @param o.prices {season, monthly, annual} as shown on /pricing, e.g. '$39' */
export function freeLimitEmail({ firstName = '', parent = false, limit = 10, prices }) {
  const hi = readerVoice({ firstName, parent }).hi;
  const subject = `Your list is full: ${limit} of ${limit} coaches`;
  const body = [
    header(`${limit} of ${limit} coaches on your list`, 'Free plan'),
    `<tr><td style="padding:24px 32px 2px;">
      ${para(hi)}
      ${para(`Your list just reached the Free plan’s ${limit} coaches. Nice work building it. Everything you set up keeps working: your profile, reminders and the coaches already on your list.`)}
      ${para('To add more schools, these plans are available:')}
      ${list([
        `<strong>Season Pass:</strong> ${esc(prices.season)} for 4 months, ends on its own`,
        `<strong>Athlete Monthly:</strong> ${esc(prices.monthly)} a month, cancel any time`,
        `<strong>Athlete Yearly:</strong> ${esc(prices.annual)} a year`,
      ])}
      ${para(`Every plan adds Coach Finder, every verified camp and unlimited coaches.${parent ? '' : ' If a parent handles the money, forward this to them.'}`)}
    </td></tr>`,
    button(`${SITE}/pricing`, 'See the plans →'),
    `<tr><td style="padding:6px 32px 10px;"><p style="margin:0;font:400 13px/1.6 ${FONT};color:${MUTED};">Not ready? You can also swap a school you haven’t written to yet for one that fits better.</p></td></tr>`,
  ].join('');
  const footer = `Sent once, when a list reaches the Free plan’s ${limit} coaches.`;
  return { subject, html: shell({ title: subject, preheader: 'Everything you set up keeps working.', body, footer }) };
}
