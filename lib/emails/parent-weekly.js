// The Sunday parent update, and the one confirmation email that has to come
// first.
//
// Same construction rules as camp-reminder.js: tables and inline styles, since
// Outlook renders through Word. Copy uses the athlete's name, never "he" or
// "she" — we don't know an athlete's pronouns, and the name is always right.
//
// The layout itself lives in theme.js, shared by every account email.
//
// The postal address is in both footers. The weekly update is about the
// family's own account rather than marketing, but it goes to someone who
// isn't the account holder, and the address costs nothing.

import { INK, BODY, MUTED, GOLD_TEXT, SITE, FONT, esc, label, callout, rows, section, stats, header, button, shell } from './theme.js';

const TIER_STYLE = {
  dream: ['Dream', '#EDE7F6', '#5B3F8F'],
  target: ['Target', '#f6ead0', '#8f6712'],
  safety: ['Safety', '#E3F1E7', '#2F6B40'],
};

export function tierTag(tier) {
  const t = TIER_STYLE[tier];
  if (!t) return '';
  return ` <span style="display:inline-block;font:700 10px/1 ${FONT};letter-spacing:.6px;text-transform:uppercase;padding:3px 6px;border-radius:3px;background:${t[1]};color:${t[2]};vertical-align:1px;">${t[0]}</span>`;
}

/**
 * @param {object} w  from composeParentWeekly in lib/parent-weekly.js
 * @param {string} stopUrl
 */
export function parentWeeklyEmail(w, stopUrl) {
  const first = esc(w.firstName);
  const parts = [];
  parts.push(header(`${first}'s recruiting week`, esc(w.subtitle)));
  parts.push(`<tr><td style="padding:18px 36px 2px;">${stats([
    { n: w.stats.contacted, text: w.stats.contacted === 1 ? 'coach contacted' : 'coaches contacted' },
    { n: w.stats.opened, text: w.stats.opened === 1 ? 'coach opened the profile' : 'coaches opened the profile', gold: true },
    { n: w.stats.questionnaires, text: w.stats.questionnaires === 1 ? 'questionnaire' : 'questionnaires' },
  ])}</td></tr>`);

  if (w.opens.length) {
    parts.push(section(label(`👀 Coaches who opened ${first}'s profile`) + rows(w.opens.map((o) => ({
      title: `${esc(o.coach)} · ${esc(o.school)}${tierTag(o.tier)}`,
      meta: esc(o.meta),
    })))));
  }

  if (w.question) {
    parts.push(`<tr><td style="padding:18px 36px 2px;">
      ${callout(label(`One thing to ask ${first} this week`, GOLD_TEXT) + esc(w.question))}</td></tr>`);
  }

  if (w.dueSteps?.length) {
    parts.push(section(label('📅 Coming due') + rows(w.dueSteps.map((d) => ({
      title: `${esc(d.note)} · ${esc(d.school)}${tierTag(d.tier)}`,
      meta: esc(d.meta),
    })))));
  }

  if (w.nudges.length) {
    parts.push(section(label('Worth a nudge · no contact in 30+ days') + rows(w.nudges.map((n) => ({
      title: `${esc(n.school)}${tierTag(n.tier)}`,
      meta: esc(n.meta),
    })))));
  }

  if (w.upcoming.length) {
    parts.push(section(label('Coming up') + rows(w.upcoming.map((u) => ({
      title: u.url ? `<a href="${esc(u.url)}" style="color:${INK};text-decoration:none;">${esc(u.title)}</a>` : esc(u.title),
      meta: esc(u.meta),
    })))));
  }

  if (w.checklist.items.length) {
    parts.push(section(label(`${first}'s ${esc(w.checklist.month)} checklist`) + w.checklist.items.map((it) =>
      `<div style="font:400 15px/1.5 ${FONT};color:${it.done ? BODY : MUTED};padding:4px 0;">
         <span style="display:inline-block;width:20px;font-weight:700;color:${it.done ? '#3F7A4E' : '#B7B9BE'};">${it.done ? '✓' : '○'}</span>${esc(it.label)}
       </div>`).join('')));
  }

  parts.push(button(`${SITE}/app`, 'Open RecruitGrid →'));

  const footer = `${esc(w.athleteName)} added you to get this weekly update, and it was confirmed from this inbox. It shows activity on RecruitGrid. Nothing here is sent to coaches. <a href="${esc(stopUrl)}" style="color:${MUTED};text-decoration:underline;">Stop these updates</a>`;

  return {
    subject: w.subject,
    html: shell({ title: w.subject, preheader: w.preheader, body: parts.join(''), footer }),
  };
}

/**
 * The only email sent to a parent address before it is confirmed.
 */
export function parentConfirmEmail({ athleteName, firstName, confirmUrl }) {
  const name = esc(athleteName || firstName || 'An athlete');
  const first = esc(firstName || athleteName || 'the athlete');
  const subject = `${athleteName || firstName || 'An athlete'} wants to send you weekly recruiting updates`;
  const body = [
    header('Weekly recruiting updates?', ''),
    `<tr><td style="padding:16px 36px 2px;">
       <p style="margin:0 0 14px;font:400 16px/1.6 ${FONT};color:${BODY};">
         ${name} uses RecruitGrid to keep track of college coaches, camps and recruiting emails, and added this address to get a short update every Sunday.
       </p>
       <p style="margin:0 0 6px;font:400 16px/1.6 ${FONT};color:${BODY};">Each update shows:</p>
       <ul style="margin:0 0 6px;padding-left:20px;font:400 16px/1.6 ${FONT};color:${BODY};">
         <li>how many coaches ${first} contacted that week</li>
         <li>which coaches opened ${first}'s recruiting profile</li>
         <li>schools that haven't heard from ${first} in a while</li>
         <li>camps coming up, and this month's checklist</li>
       </ul>
     </td></tr>`,
    button(confirmUrl, 'Yes, send me the updates'),
    // Dec 23 2026: a parent confirmed this and then made a second, empty
    // account in the athlete's name to look around.
    `<tr><td style="padding:10px 36px 4px;">
       <p style="margin:0;font:400 16px/1.6 ${FONT};color:${BODY};">
         <b>You don't need your own account.</b> To see everything, sign in together with ${first} using ${first}'s email. The sign-in code goes to ${first}'s inbox.
       </p>
     </td></tr>`,
    `<tr><td style="padding:6px 36px 8px;">
       <p style="margin:0;font:400 14px/1.6 ${FONT};color:${MUTED};">
         Nothing is sent until you confirm. If you don't know ${name}, ignore this email and you won't hear from us again.
       </p>
     </td></tr>`,
  ].join('');
  return {
    subject,
    html: shell({ title: subject, preheader: 'Confirm to get a short update every Sunday.', body, footer: 'You got this because someone entered this address in their RecruitGrid account.' }),
  };
}

/**
 * Sent once, on the first Sunday after three quiet weeks in a row
 * (lib/parent-weekly.js, quietWeeks). Weekly "nothing happened" emails turn
 * into guilt mail; this says so and steps back. Updates start again by
 * themselves the week the athlete does something. Added 2026-12-10.
 */
export function parentPauseEmail({ athleteName, firstName }, stopUrl) {
  const first = esc(firstName || athleteName || 'your athlete');
  const subject = `Pausing ${firstName || athleteName || 'your athlete'}'s Sunday updates`;
  const body = [
    header('Pausing the Sunday updates', ''),
    `<tr><td style="padding:16px 36px 2px;">
       <p style="margin:0 0 14px;font:400 16px/1.6 ${FONT};color:${BODY};">
         It's been a quiet few weeks on RecruitGrid for ${first}, so we're pausing these Sunday updates to keep your inbox clear.
       </p>
       <p style="margin:0 0 14px;font:400 16px/1.6 ${FONT};color:${BODY};">
         There's nothing you need to do. The week ${first} adds a school, emails a coach or a coach opens ${first}'s profile, the updates start again on their own.
       </p>
       <p style="margin:0 0 6px;font:400 16px/1.6 ${FONT};color:${BODY};">
         Seasons get busy, and that's completely fine.
       </p>
     </td></tr>`,
  ].join('');
  const footer = `${esc(athleteName || firstName || 'Your athlete')} added you to get weekly updates. <a href="${esc(stopUrl)}" style="color:${MUTED};text-decoration:underline;">Stop these updates for good</a>`;
  return { subject, html: shell({ title: subject, preheader: 'Nothing to do. They start again on their own.', body, footer }) };
}
