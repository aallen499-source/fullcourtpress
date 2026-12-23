// The heads-up before a plan ends or renews (app/api/cron/subscription-reminders,
// about a week ahead, once per plan period) and the Playbook download email
// (app/api/stripe-webhook). Moved out of those routes Dec 23 2026, wording
// unchanged, so they share the look of every other email.
//
// About the reader's own purchase, not marketing: no postal address and
// nothing to unsubscribe from.

import { planLabel } from '../plans.js';
import { MUTED, SITE, button, esc, header, para, shell, small } from './theme.js';

const block = (html) => `<tr><td style="padding:14px 36px 2px;">${html}</td></tr>`;
const APP = `<a href="${SITE}/app" style="color:inherit;">recruitgrid.app/app</a>`;

/**
 * @param {string} plan     subscriptions.plan
 * @param {string} endDate  ISO end of the period
 */
export function planNoticeEmail(plan, endDate) {
  const formatted = new Date(endDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const lower = (plan || '').toLowerCase();
  const isFixedTerm = lower.includes('season') || lower.includes('team');
  const on = `<b>${formatted}</b>`;

  let subject;
  let title;
  let text;
  let cta = [`${SITE}/app`, 'Open RecruitGrid'];

  if (lower === 'team member') {
    // Team plans (Dec 19 2026): the athlete didn't pay, their coach did, so
    // they hear that the team's season ends and they can ask the coach or
    // pick their own plan. The coach hears that renewing keeps the athletes.
    subject = `Your team's RecruitGrid season ends ${formatted}`;
    title = `Your team's season ends ${formatted}`;
    text = [
      `Hi! A quick heads up that your team's RecruitGrid plan, the one your coach set up, ends on ${on}.`,
      "After that your account moves to the Free plan. Everything you've added stays: your coaches, notes, film and profile. The Free plan holds 10 coaches and 2 uploaded videos, and camp prices, sign-up links and Coach Finder are on the paid plans.",
      `If your coach renews the team, your access carries on by itself. You can also pick your own plan any time at ${APP} → Plans.`,
    ];
  } else if (/team.*club.*school/.test(lower)) {
    // School / club plan (Dec 20 2026): set up by hand and renewed by email,
    // so there is no checkout to point to.
    subject = `Your RecruitGrid school year ends ${formatted}`;
    title = `Your school year ends ${formatted}`;
    text = [
      `Hi! A quick heads up that your school's RecruitGrid plan ends on ${on}. It doesn't auto-renew.`,
      "After that date your athletes move to the Free plan. Everything they've added stays, and your team and invite link stay too.",
      "To renew for next year, or change how many athletes it covers, just reply to this email. When it's renewed, every athlete on your team carries on automatically, with nothing for them to do.",
    ];
    cta = null;
  } else if (/team.*club/.test(lower)) {
    subject = `Your Team / Club season ends ${formatted}`;
    title = subject;
    text = [
      `Hi! A quick heads up that your <b>Team / Club</b> plan on RecruitGrid ends on ${on}. It doesn't auto-renew.`,
      "After that date your athletes move to the Free plan. Everything they've added stays, and your team and invite code stay too. If you renew, every athlete on your team gets the new season automatically, with nothing for them to do.",
      `To renew, head to ${APP} → Team.`,
    ];
  } else if (isFixedTerm) {
    subject = `Your ${plan} access ends ${formatted}`;
    title = esc(subject);
    text = [
      `Hey, quick heads up that your <b>${esc(plan)}</b> access on RecruitGrid ends on ${on}.`,
      `This plan doesn't auto-renew, so once that date passes you'll drop back to the Free plan's limits (10 coaches and 2 uploaded videos; camp prices, sign-up links and Coach Finder are on the paid plans). Everything you've added stays. If you want to keep full access, head to ${APP} → Plans to renew.`,
    ];
  } else {
    const name = planLabel(plan) || 'Athlete Yearly';
    subject = `Your ${name} plan renews ${formatted}`;
    title = esc(subject);
    text = [
      `Just a heads up, your <b>${esc(name)}</b> plan on RecruitGrid will automatically renew on ${on}.`,
      `Nothing to do if that's what you want. If you'd rather cancel or make changes first, head to ${APP} → My Info → Manage Billing.`,
    ];
  }

  const body = [header(title), block(text.map(para).join('')), cta ? button(...cta) : ''].join('');
  return {
    subject,
    html: shell({
      title: subject,
      preheader: isFixedTerm ? 'Everything you’ve added stays.' : 'Nothing to do if that’s what you want.',
      body,
      footer: `Sent once before your plan ${isFixedTerm ? 'ends' : 'renews'}. Questions? Just reply.`,
      postal: false,
    }),
  };
}

/** The download link for someone who bought the Recruiting Playbook. */
export function playbookEmail({ firstName = '', link }) {
  const subject = 'Your Recruiting Playbook';
  const body = [
    header(subject),
    block(para(`Hi${firstName ? ` ${esc(firstName)}` : ''}, thanks for buying the Playbook.`)),
    button(link, 'Download the PDF'),
    block(
      small('The link works for 30 days. Save the file somewhere you will find it again. The worksheets at the back are meant to be printed.') +
      small('If the link ever stops working, reply to this email and I will send you another.') +
      para('Angela')
    ),
  ].join('');
  return {
    subject,
    html: shell({
      title: subject,
      preheader: 'Your download link is inside.',
      body,
      footer: `You got this because you bought the Playbook at <a href="${SITE}" style="color:${MUTED};">recruitgrid.app</a>.`,
      postal: false,
    }),
  };
}
