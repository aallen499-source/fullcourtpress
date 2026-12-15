// Winter break recruiting plan, Dec 2026. A one-off announcement (campaign
// 'winter-plan-2026-12' in app/api/announce), sent by Angela from the owner
// card on Account, planned for Sun Dec 20 after the Dec 19 gift reminders.
//
// Same warm look as the Dec 14 welcome (welcome.js): cream, serif headings,
// dark button, gold accents. Tables and inline styles for Outlook.
//
// The only personal part is "Where you're starting", built from the
// account's own list (schools and coaches emailed). Nothing about how or where
// they found RecruitGrid (Angela, Dec 14: never feel like we watched them).
//
// Every step is a real feature, checked Dec 14:
//   questionnaires  the Questionnaires tab; "mark done" = questionnaire_submitted_at
//   follow-ups      the next-step date on a coach (coaches.next_step_on), which
//                   app/api/cron/next-steps emails a reminder for
//   Sunday update   Account, Weekly update for a parent. A parent-run account
//                   can't send it to its own address (api/parent-updates), so
//                   parents get "share the profile with the high school or club
//                   coach" instead.
// The schools step respects the Free plan's 10 (FREE_COACH_LIMIT): it never
// asks someone on Free to add more than they have room for. Gift accounts end
// Dec 21, so they count as Free here.

import { FREE_COACH_LIMIT } from '../outreach.js';
import { readerVoice } from './voice.js';

const INK = '#1b1a17';
const SUB = '#6f6a60';
const LINE = '#e5dfd3';
const PAPER = '#fffdf9';
const CREAM = '#faf7f1';
const GOLD = '#e8b23b';
const GOLD_TEXT = '#8f6712';
const TINT = '#f6ead0';
const SITE = 'https://recruitgrid.app';
const POSTAL = 'RecruitGrid · 9620 S Las Vegas Blvd, Suite E4 #1146, Las Vegas, NV 89123';
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Helvetica,Arial,sans-serif";
const SERIF = "Newsreader,Georgia,'Times New Roman',serif";

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const para = (t) => `<p style="margin:0 0 14px;font:400 16px/1.6 ${FONT};color:${INK};">${t}</p>`;
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

const box = (title, body) => `
        <tr><td valign="top" width="30" style="padding:6px 0;"><div style="width:18px;height:18px;border:2px solid ${GOLD};border-radius:4px;"></div></td>
        <td style="padding:6px 0;"><div style="font:700 15px/1.45 ${FONT};color:${INK};">${title}</div><div style="font:400 14px/1.5 ${FONT};color:${SUB};">${body}</div></td></tr>`;

const week = (label, dates, rows) => `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px;border:1px solid ${LINE};border-radius:10px;background:#ffffff;">
      <tr><td style="padding:16px 18px 10px;">
        <div style="font:700 12px/1.4 ${FONT};letter-spacing:.08em;text-transform:uppercase;color:${GOLD_TEXT};">${label}</div>
        <div style="font:500 20px/1.3 ${SERIF};color:${INK};margin:2px 0 6px;">${dates}</div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>
      </td></tr>
    </table>`;

/**
 * The schools step, sized to the room left on the list.
 * @param {{ coaches: number, paid: boolean }} a
 * @returns {[string, string]} title, description
 */
export function schoolsStep({ coaches, paid }) {
  const room = paid ? Infinity : Math.max(0, FREE_COACH_LIMIT - coaches);
  if (room >= 5) return ['Add 5 schools', 'A couple of reaches, a couple of good fits and one you would be happy to land at.'];
  if (room > 0) return [`Add ${plural(room, 'more school')}`, `That fills the ${FREE_COACH_LIMIT} on the Free plan. Pick the ones you would be happiest to hear back from.`];
  return ['Sort your list', 'Mark each school Dream, Target or Safety, so you know where to start in week 2.'];
}

/**
 * @param {object} o
 * @param {string} [o.firstName]  first name on the profile (the athlete's)
 * @param {boolean} [o.parent]    account set up by a parent
 * @param {number} [o.coaches]    rows on the list
 * @param {number} [o.schools]    distinct schools on the list
 * @param {number} [o.emailed]    coaches emailed or marked contacted
 * @param {boolean} [o.paid]      has paid access that lasts past Dec 21
 * @param {string} o.unsubscribeUrl
 */
export function winterPlanEmail({ firstName = '', parent = false, coaches = 0, schools = 0, emailed = 0, paid = false, unsubscribeUrl }) {
  const v = readerVoice({ firstName, parent });
  const subject = v.callName ? `${v.callName}, your winter break recruiting plan` : 'Your winter break recruiting plan';

  const who = parent ? v.athlete : 'you';
  const Who = parent ? v.Athlete : 'You';
  const start = schools === 0
    ? `${parent ? `${v.Athlete} hasn’t` : 'You haven’t'} added a school yet. That’s completely fine. Week 1 starts right there.`
    : `${Who} ${parent ? 'has' : 'have'} <b>${plural(schools, 'school')}</b> on the list and <b>${plural(emailed, 'coach', 'coaches')}</b> emailed so far. This plan picks up from there.`;

  const [schoolsTitle, schoolsBody] = schoolsStep({ coaches, paid });
  const lastStep = parent
    ? box(`Share ${v.athlete}’s profile with their coach`, `Send the profile link to ${v.athlete}’s high school or club coach and ask them to pass it to college coaches they know.`)
    : box('Add a parent to your Sunday update', 'A short note every Sunday so they can see your progress without asking. It’s on your Account page.');

  const html = `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:${CREAM};">
<div style="display:none;max-height:0;overflow:hidden;">Six small steps over two weeks, about 20 minutes on the days you choose.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${CREAM};padding:24px 12px;"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:${PAPER};border:1px solid ${LINE};border-radius:14px;overflow:hidden;">
  <tr><td style="background:#16151a;padding:16px 28px;">
    <img src="${SITE}/icon-192.png" width="26" height="26" alt="" style="vertical-align:middle;border-radius:4px;">
    <span style="vertical-align:middle;font:800 17px/1 ${FONT};letter-spacing:.02em;color:#ffffff;">RECRUIT<span style="color:${GOLD};">GRID</span></span>
  </td></tr>
  <tr><td style="padding:34px 36px 6px;">
    <h1 style="margin:0 0 16px;font:500 32px/1.15 ${SERIF};color:${INK};">Your winter break recruiting plan</h1>
    ${para(v.hi)}
    ${para('Finals are done (or almost), and the next two weeks are the first real breathing room since school started. This is a simple plan to make a little progress over break, without giving up the holidays. About 20 minutes a day on the days you choose. Skip Christmas. Skip whatever you need to.')}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 20px;background:${TINT};border-left:4px solid ${GOLD};border-radius:6px;">
      <tr><td style="padding:14px 18px;font:400 15px/1.55 ${FONT};color:${INK};"><b>${parent ? `Where ${v.athlete} is starting:` : 'Where you’re starting:'}</b> ${start}</td></tr>
    </table>
    ${week('Week 1', 'Dec 21 to Dec 27',
      box('Refresh the profile', 'Your latest stats, your newest film link and your GPA once finals post.')
      + box(schoolsTitle, schoolsBody)
      + box('Fill out 3 questionnaires', 'The Questionnaires tab finds each school’s recruiting questionnaire. Mark each one done when it’s sent.'))}
    ${week('Week 2', 'Dec 28 to Jan 3',
      box('Write 3 coach emails', '“Help me write it” gets each one started, in your own words. Send them, or save them for the first days of January.')
      + box('Set a follow-up for each one', 'Give each coach a next-step date and RecruitGrid emails you a reminder that day.')
      + lastStep)}
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:6px 0 24px;"><tr><td style="background:${INK};border-radius:8px;">
      <a href="${SITE}/app" style="display:inline-block;padding:14px 26px;font:700 16px/1 ${FONT};color:#ffffff;text-decoration:none;">Start week 1</a>
    </td></tr></table>
    ${para(`Six small steps over two weeks. If ${who} only ${parent ? 'finishes' : 'finish'} three, that’s three more than before break, and it’s a real start for January.`)}
  </td></tr>
  <tr><td style="padding:0 36px 30px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${CREAM};border:1px solid ${LINE};border-radius:10px;"><tr><td style="padding:18px 20px;">
      <div style="font:400 15px/1.6 ${FONT};color:${INK};">Happy holidays from my family to yours. If you get stuck on any of this, just reply. It comes straight to me.</div>
      <div style="font:italic 400 18px/1.4 ${SERIF};color:${INK};margin-top:10px;">Angela</div>
      <div style="font:400 13px/1.4 ${FONT};color:${SUB};">Founder, RecruitGrid</div>
    </td></tr></table>
  </td></tr>
  <tr><td style="padding:16px 36px 22px;border-top:1px solid ${LINE};font:400 12px/1.6 ${FONT};color:${SUB};text-align:center;">
    You’re getting this because you have a RecruitGrid account. <a href="${esc(unsubscribeUrl)}" style="color:${SUB};text-decoration:underline;">Turn off product emails</a><br>${POSTAL}
  </td></tr>
</table>
</td></tr></table>
</body></html>`;
  return { subject, html };
}
