// "Getting the most from your plan" (app/api/cron/plan-tips, 2026-12-11).
// Lists only the paid tools the family hasn't tried, so it reads as help, not
// a feature tour.
import { esc, shell, header } from './parent-weekly';
import { readerVoice } from './voice';

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif";
const BODY = '#2A2C30';
const MUTED = '#6B6E75';
const GOLD = '#8A6412';
const SITE = 'https://recruitgrid.app';
const para = (t) => `<p style="margin:0 0 12px;font:400 15px/1.6 ${FONT};color:${BODY};">${t}</p>`;

export const PLAN_TOOLS = {
  coachFinder: { title: 'Coach Finder', text: 'Every coach in your sport, by state and division, with addresses. Find schools you haven’t thought of yet.', link: 'Open Coach Finder', href: `${SITE}/app` },
  camps: { title: 'Every verified camp', text: 'Full details and sign-up links for each camp, filtered by level.', link: 'See camps', href: `${SITE}/camps` },
  clips: { title: 'Shareable clip links', text: 'Send a coach one play instead of a whole highlight reel.', link: 'Make a clip link', href: `${SITE}/app` },
};

const tool = ({ title, text, link, href }) =>
  `<div style="border:1px solid #EDEEF0;border-radius:10px;padding:14px 16px;margin:0 0 10px;"><p style="margin:0 0 4px;font:700 15px/1.4 ${FONT};color:${BODY};">${title}</p><p style="margin:0 0 6px;font:400 14px/1.6 ${FONT};color:${BODY};">${text}</p><a href="${href}" style="font:600 14px/1.4 ${FONT};color:${GOLD};">${link} →</a></div>`;

/**
 * @param o.planName  e.g. "Season Pass", "Athlete"
 * @param o.endsOn    YYYY-MM-DD for plans that end on their own, else ''
 * @param o.unused    keys of PLAN_TOOLS not tried yet, in order
 */
export function planTipsEmail({ firstName = '', parent = false, planName = 'plan', endsOn = '', unused = [] }) {
  const hi = readerVoice({ firstName, parent }).hi;
  const name = esc(planName);
  const subject = `Getting the most from your ${planName}`;
  const sub = endsOn
    ? `Runs until ${new Date(`${endsOn}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' })} · ends on its own`
    : '';
  const body = [
    header(`Getting the most from your ${name}`, sub),
    `<tr><td style="padding:24px 32px 6px;">
      ${para(hi)}
      ${para(`You’ve had your ${name} for a week. Here’s what’s included that you haven’t tried yet:`)}
      ${unused.map((k) => tool(PLAN_TOOLS[k])).join('')}
    </td></tr>`,
    `<tr><td style="padding:4px 32px 12px;"><p style="margin:0;font:400 13px/1.6 ${FONT};color:${MUTED};">Questions? Reply to this email and it comes straight to me. Angela</p></td></tr>`,
  ].join('');
  const footer = 'Sent once, a week after a plan starts.';
  return { subject, html: shell({ title: subject, preheader: 'A few things included that you haven’t tried yet.', body, footer }) };
}
