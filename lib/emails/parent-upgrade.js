// The one email a student can send a parent from the ten-school limit, and the
// short note a parent gets after paying. See lib/parent-upgrade.js for why.
//
// Built from the parent-weekly layout so it looks like the Sunday update. Only
// says what the account shows: a line with a zero in it is left out, and the
// profile line appears only when the profile is published. Uses the athlete's
// name, never "he" or "she".
//
// Sent once, at the student's request, to someone who isn't the account
// holder, so it carries the postal address and says plainly that nothing more
// will follow.

import { esc, shell, header, button } from './parent-weekly';

const INK = '#17181A';
const BODY = '#2A2C30';
const MUTED = '#6B6E75';
const LINE = '#EDEEF0';
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif";

const para = (html, size = 15, color = BODY, bottom = 14) =>
  `<p style="margin:0 0 ${bottom}px;font:400 ${size}px/1.6 ${FONT};color:${color};">${html}</p>`;

/**
 * @param {object} a
 * @param {string} a.firstName        athlete's first name
 * @param {number} a.schools          schools on the list
 * @param {number} a.contacted        coaches written to
 * @param {number} a.questionnaires   questionnaires ticked off
 * @param {string} [a.profileUrl]     published profile, without https://
 * @param {string} [a.sport]
 * @param {number} [a.coaches]       coaches on the list (the free limit counts these)
 * @param {number} a.limit            free plan's coach limit
 * @param {string} a.upgradeUrl
 */
export function parentUpgradeEmail({ firstName, schools, coaches = schools, contacted, questionnaires, profileUrl = '', sport = '', limit, upgradeUrl }) {
  const raw = String(firstName || '').trim() || 'Your athlete';
  const first = esc(raw);
  const subject = `${raw}'s college recruiting list`;
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  const stats = [
    schools > 0 && `<b style="color:${INK};">${plural(schools, 'school', 'schools')}</b> on the list`,
    contacted > 0 && `written to <b style="color:${INK};">${plural(contacted, 'coach', 'coaches')}</b>`,
    questionnaires > 0 && `sent <b style="color:${INK};">${plural(questionnaires, 'recruiting questionnaire', 'recruiting questionnaires')}</b>`,
  ].filter(Boolean);

  const statRows = stats
    .map((s, i) => `<tr><td style="padding:9px 0;${i < stats.length - 1 ? `border-bottom:1px solid ${LINE};` : ''}font:400 15px/1.45 ${FONT};color:${BODY};">${s}</td></tr>`)
    .join('');

  const sportWords = sport ? `${first}'s sport` : 'the sport';
  const atLimit = coaches >= limit;

  const body = [
    header(`${first}'s college recruiting list`, ''),
    `<tr><td style="padding:24px 32px 2px;">
       ${para('Hi,')}
       ${para(`${first} has been using RecruitGrid to reach college coaches and asked us to send you this.`)}
       ${stats.length ? `<div style="font:700 11px/1 ${FONT};letter-spacing:1.3px;text-transform:uppercase;color:${MUTED};margin:6px 0 4px;">So far, ${first} has</div>
       <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 14px;">${statRows}</table>` : ''}
       ${profileUrl ? para(`Profile coaches see: <a href="https://${esc(profileUrl)}" style="color:${INK};">${esc(profileUrl)}</a>`) : ''}
       ${para(`${atLimit ? `${first} has reached the Free plan's limit of ${limit} coaches. ` : ''}The Athlete plan adds unlimited coaches and the coach's email address for every school, not just the first ${limit}. It also adds Coach Finder (every coach in ${sportWords}, by state and division), the full verified camp list and spreadsheet import.`)}
       ${para(`<b style="color:${INK};">$12 a month</b>, cancel any time, or <b style="color:${INK};">$79 for the year</b>.`, 15, BODY, 2)}
     </td></tr>`,
    button(upgradeUrl, `Upgrade ${first}'s account`),
    `<tr><td style="padding:6px 32px 10px;">
       ${para(`The plan goes on ${first}'s account. You don't need to make one.`, 13, MUTED)}
     </td></tr>`,
  ].join('');

  return {
    subject,
    html: shell({
      title: subject,
      preheader: `What ${raw} has built so far, and what the Athlete plan adds.`,
      body,
      footer: `You got this because ${first} typed your address on recruitgrid.app. We won't email you again unless you ask.`,
    }),
  };
}

/**
 * To whoever paid, when that isn't the account holder. The account holder
 * gets the usual receipt (lib/emails/subscription-confirmation.js), which is
 * written to them ("your account"), so it would read wrong here.
 */
export function parentPaidEmail({ firstName, planName }) {
  const raw = String(firstName || '').trim() || 'Your athlete';
  const first = esc(raw);
  const subject = `${raw}'s RecruitGrid plan is active`;
  const body = [
    header('Thank you', ''),
    `<tr><td style="padding:24px 32px 10px;">
       ${para(`Your payment went through and <b style="color:${INK};">${esc(planName || 'the Athlete plan')}</b> is active on ${first}'s account now.`)}
       ${para(`${first} doesn't need to do anything. It shows the next time ${first} opens RecruitGrid.`)}
       ${para('Stripe sends the receipt for the payment itself. To cancel or change the plan later, reply to this email and I will sort it out.', 13, MUTED)}
     </td></tr>`,
  ].join('');
  return {
    subject,
    html: shell({ title: subject, preheader: `The plan is on ${raw}'s account.`, body, footer: 'You got this because you paid for a RecruitGrid plan.' }),
  };
}
