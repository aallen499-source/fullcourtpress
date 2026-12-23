// Post-payment confirmation email.
//
// Same construction rules as camp-reminder.js: tables and inline styles,
// because Outlook renders through Word and drops <style> blocks, flexbox and
// grid. Absolute image URLs, and every element degrades to something readable
// when images are blocked.
//
// This is transactional — it is the receipt for a purchase the recipient just
// made, sent once, and there is nothing to unsubscribe from. That is why there
// is no List-Unsubscribe header and no postal address in the footer, unlike
// newsletter.js. Do not add promotional content here without revisiting that.
//
// Why this email exists: a parent paid, got no confirmation from the product,
// and emailed support 39 minutes later asking whether her account had been
// activated. Everything above the fold is aimed at that question — the plan
// she bought, the account it landed on, and an explicit statement that no
// further action is required. The "first step" block is secondary.

import { BODY, CREAM, FONT, GOLD, INK, LINE, MUTED, SERIF, SITE, button, esc, header, label as caps, para, shell, small } from './theme.js';

function formatDate(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

// The webhook passes through whatever Stripe has as the product name, which is
// editable in the Stripe dashboard and has already drifted once. Match loosely
// on substrings rather than an exact table, and fall back to the athlete shape
// — the paid tier everyone else is on — rather than rendering a blank email.
function planShape(planName) {
  const lower = (planName || '').toLowerCase();

  if (lower.includes('team') || lower.includes('club')) {
    return {
      kind: 'team',
      // Team/Club is a one-time charge for a 4-month window, so "renews" would
      // be wrong twice over — nothing recurs and there is nothing to cancel.
      periodLabel: 'Your team access runs through',
      periodTail: 'Nothing auto-renews, and there is nothing to cancel.',
      stepTitle: 'Add your athletes',
      stepBody:
        'Your roster holds up to 12 athletes. Add them from the Team tab and each one gets their own profile, film and coach list under your account.',
      ctaLabel: 'Set up your roster',
      ctaHref: `${SITE}/app`,
      unlocked: [
        'Every verified camp, boys and girls',
        'Up to 12 athletes on one roster',
        'A coach/director overview of all of them',
        'Unlimited coaches and video uploads per athlete',
      ],
    };
  }

  if (lower.includes('season')) {
    return {
      kind: 'season',
      periodLabel: 'Your Season Pass runs through',
      periodTail: 'It expires on its own. There is nothing to cancel.',
      stepTitle: 'Start with the camp list',
      stepBody:
        'Every verified camp is open to you now. Filter by state and division, and mark the ones you are interested in so they show up on your dashboard.',
      ctaLabel: 'Browse every camp',
      ctaHref: `${SITE}/app`,
      unlocked: [
        'Every verified camp, boys and girls',
        'Unlimited coaches on your roster',
        'Unlimited video uploads',
        'Shareable single-clip links',
      ],
    };
  }

  return {
    kind: 'athlete',
    periodLabel: 'Your plan renews on',
    periodTail: 'You can cancel anytime from the Plans tab. No email required.',
    stepTitle: 'Start with the camp list',
    stepBody:
      'Every verified camp is open to you now. Filter by state and division, and mark the ones you are interested in so they show up on your dashboard.',
    ctaLabel: 'Browse every camp',
    ctaHref: `${SITE}/app`,
    unlocked: [
      'Every verified camp, boys and girls',
      'Unlimited coaches on your roster',
      'Unlimited video uploads',
      'Shareable single-clip links',
      'Spreadsheet import',
    ],
  };
}

export function subscriptionConfirmationEmail({
  firstName,
  planName,
  currentPeriodEnd,
  loginEmail,
}) {
  const shape = planShape(planName);
  const label = planName || 'your plan';
  const until = formatDate(currentPeriodEnd);

  const subject = `You're all set: ${label} is active`;

  const unlockedRows = shape.unlocked
    .map(
      (item) => `<tr><td valign="top" width="24" style="padding:4px 0;font:700 15px/1.5 ${FONT};color:${GOLD};">&#10003;</td>
      <td style="padding:4px 0;font:400 16px/1.5 ${FONT};color:${BODY};">${esc(item)}</td></tr>`
    )
    .join('');

  // Only rendered when Stripe gave us a date. A one-time charge whose product
  // name doesn't match the season/team patterns lands here with null, and an
  // empty row reads better than "runs through Invalid Date".
  const periodBlock = until
    ? `<p style="margin:0 0 2px;font:400 16px/1.6 ${FONT};color:${BODY};">${esc(shape.periodLabel)} <strong>${esc(until)}</strong>.</p>${small(esc(shape.periodTail))}`
    : '';

  const body = [
    header('Your account is active'),
    `<tr><td style="padding:14px 36px 2px;">
       ${para(`Hi${firstName ? ' ' + esc(firstName) : ''}, thank you. Your payment went through and <strong>${esc(label)}</strong> is active on your account right now. There is nothing else you need to do, and nothing you need to send us.`)}
     </td></tr>`,
    // The account the plan landed on: the fastest way for someone to spot that
    // they checked out with a different address than they signed up with.
    `<tr><td style="padding:2px 36px 16px;">
       <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${CREAM};border:1px solid ${LINE};border-radius:10px;"><tr><td style="padding:16px 18px;">
         ${caps('Signed in as')}
         <div style="font:700 16px/1.5 ${FONT};color:${INK};word-break:break-all;">${esc(loginEmail || '')}</div>
       </td></tr></table>
     </td></tr>`,
    periodBlock ? `<tr><td style="padding:0 36px 8px;">${periodBlock}</td></tr>` : '',
    `<tr><td style="padding:8px 36px 0;"><div style="border-top:1px solid ${LINE};font-size:0;line-height:0;">&nbsp;</div>
       <h2 style="margin:16px 0 8px;font:500 24px/1.25 ${SERIF};color:${INK};">${esc(shape.stepTitle)}</h2>
       ${para(esc(shape.stepBody))}
     </td></tr>`,
    button(shape.ctaHref, esc(shape.ctaLabel)),
    `<tr><td style="padding:14px 36px 8px;">
       ${caps('What just unlocked')}
       <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${unlockedRows}</table>
     </td></tr>`,
    `<tr><td style="padding:14px 36px 6px;">${small('Stuck on anything, or does the address above look wrong? Just reply to this email. It comes straight to me.')}</td></tr>`,
  ].join('');

  return {
    subject,
    html: shell({
      title: subject,
      preheader: 'Your payment went through and your account is active. Nothing else is needed from you.',
      body,
      footer: `Angela &middot; RecruitGrid &middot; <a href="${SITE}" style="color:${MUTED};">recruitgrid.app</a>`,
      postal: false,
    }),
  };
}
