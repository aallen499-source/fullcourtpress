// Camp alert emails, for visitors without an account (Dec 10 2026).
//
// Someone on a camp page (say, Texas softball) leaves an email address and
// hears from us when a new camp for that sport and state is posted. That's all
// they signed up for, so that's all these say. Two emails:
//
//   confirm  the one email sent before they click: nobody gets alerts for an
//            address someone else typed in.
//   alert    sent only when there is a new camp to show, at most once a week.
//
// Same construction rules as newsletter.js (tables, inline styles, Outlook).
// The alert is marketing in CAN-SPAM's sense, so it carries the postal address
// and a working unsubscribe; the confirm email carries both too, which costs
// nothing.

const INK = '#17181A';
const GOLD = '#E8B23B';
const PAPER = '#FAFAF8';
const BODY = '#2A2C30';
const MUTED = '#6B6E75';
const SITE = 'https://recruitgrid.app';
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif";

// The commercial mailbox, not a home address. Must not be removed.
const POSTAL_ADDRESS = [
  'RecruitGrid',
  '9620 S Las Vegas Blvd, Suite E4 #1146',
  'Las Vegas, NV 89123',
];

function esc(s) {
  return String(s ?? '').replace(/[&<>"]/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])
  );
}

function formatDate(d) {
  return new Date(`${d}T00:00:00Z`).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

function button(href, label) {
  return `
     <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto;">
       <tr><td style="background:${GOLD};border-radius:8px;">
         <a href="${esc(href)}"
            style="display:inline-block;padding:13px 30px;font:700 15px/1 ${FONT};color:${INK};text-decoration:none;">
           ${esc(label)}
         </a>
       </td></tr>
     </table>`;
}

function shell({ title, preheader, body, footerWhy, unsubscribeUrl }) {
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:#EDEEF0;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EDEEF0;padding:28px 12px;">
 <tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:540px;background:#FFFFFF;border-radius:14px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.08);">
   <tr><td style="background:${INK};padding:26px 32px;" align="center">
     <img src="${SITE}/icon-192.png" width="46" height="46" alt="RecruitGrid"
          style="display:block;border:0;border-radius:9px;margin:0 auto 10px;">
     <div style="font:700 19px/1 ${FONT};color:${PAPER};letter-spacing:.2px;">Recruit<span style="color:${GOLD};">Grid</span></div>
   </td></tr>
   ${body}
   <tr><td style="background:#F7F8F9;padding:20px 32px;border-top:1px solid #E4E6E9;" align="center">
     <p style="margin:0 0 10px;font:400 12px/1.6 ${FONT};color:${MUTED};">
       ${footerWhy}
       <a href="${esc(unsubscribeUrl)}" style="color:${MUTED};text-decoration:underline;">Unsubscribe</a>
     </p>
     <p style="margin:0;font:400 11px/1.6 ${FONT};color:${MUTED};">
       ${POSTAL_ADDRESS.map(esc).join('<br>')}
     </p>
   </td></tr>
  </table>
 </td></tr>
</table>
</body></html>`;
}

/**
 * The one email sent before someone confirms.
 * @param {object} o
 * @param {string} o.what           e.g. "Texas softball camps"
 * @param {string} o.confirmUrl
 * @param {string} o.unsubscribeUrl
 */
export function campAlertConfirmEmail({ what, confirmUrl, unsubscribeUrl }) {
  const subject = `Confirm your alerts for ${what}`;
  const body = `
   <tr><td style="padding:30px 32px 8px;">
     <h1 style="margin:0 0 10px;font:700 21px/1.3 ${FONT};color:${INK};">One tap and you're set</h1>
     <p style="margin:0 0 18px;font:400 15px/1.65 ${FONT};color:${BODY};">
       Confirm this address and we'll email you when a new ${esc(what.replace(/ camps$/, ''))} camp is posted
       on RecruitGrid. At most one email a week, and only when there's something new.
     </p>
   </td></tr>
   <tr><td style="padding:4px 32px 26px;" align="center">${button(confirmUrl, 'Confirm my alerts')}</td></tr>
   <tr><td style="padding:0 32px 26px;">
     <p style="margin:0;font:400 13px/1.6 ${FONT};color:${MUTED};">
       Didn't ask for this? Ignore it and you won't hear from us again.
     </p>
   </td></tr>`;
  return {
    subject,
    html: shell({
      title: subject,
      preheader: 'Confirm and we’ll email you when a new camp is posted.',
      body,
      footerWhy: `Someone entered this address on RecruitGrid for ${esc(what)}.`,
      unsubscribeUrl,
    }),
  };
}

function campRow(c) {
  const where = [c.city, c.state].filter(Boolean).join(', ');
  const meta = [formatDate(c.date), where, c.cost != null ? `$${c.cost}` : null]
    .filter(Boolean)
    .join(' · ');
  const label = `${esc(c.school)} · ${esc(c.camp_name)}`;
  const title = c.source_url
    ? `<a href="${esc(c.source_url)}" style="color:${INK};text-decoration:none;">${label}</a>`
    : label;
  return `
    <tr><td style="padding:11px 0;border-bottom:1px solid #EDEEF0;">
      <div style="font:600 15px/1.4 ${FONT};color:${INK};">${title}</div>
      <div style="font:400 13px/1.5 ${FONT};color:${MUTED};margin-top:2px;">${esc(meta)}</div>
    </td></tr>`;
}

/**
 * The alert itself: only ever sent with at least one camp.
 * @param {object} o
 * @param {string} o.what           e.g. "Texas softball camps"
 * @param {Array}  o.camps          new camps, soonest first
 * @param {string} o.pageUrl        the camp page they signed up on
 * @param {string} o.unsubscribeUrl
 */
export function campAlertEmail({ what, camps, pageUrl, unsubscribeUrl }) {
  const n = camps.length;
  const subject = n === 1
    ? `New: ${camps[0].school} ${camps[0].camp_name}`.slice(0, 110)
    : `${n} new ${what}`;
  const body = `
   <tr><td style="padding:30px 32px 6px;">
     <div style="font:700 12px/1 ${FONT};letter-spacing:1.2px;text-transform:uppercase;color:${MUTED};margin-bottom:10px;">Just posted</div>
     <h1 style="margin:0 0 6px;font:700 21px/1.3 ${FONT};color:${INK};">${n === 1 ? `A new camp for ${esc(what)}` : `${n} new ${esc(what)}`}</h1>
   </td></tr>
   <tr><td style="padding:0 32px 8px;">
     <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${camps.map(campRow).join('')}</table>
   </td></tr>
   <tr><td style="padding:22px 32px 8px;" align="center">${button(pageUrl, `See all ${what}`)}</td></tr>
   <tr><td style="padding:10px 32px 26px;">
     <p style="margin:0;font:400 13px/1.6 ${FONT};color:${MUTED};text-align:center;">
       Going to camps this year? A free RecruitGrid account keeps your camps, coaches and follow-ups in one place.
       <a href="${SITE}/signin?intent=new" style="color:${INK};">Start free</a>
     </p>
   </td></tr>`;
  return {
    subject,
    html: shell({
      title: subject,
      preheader: n === 1 ? `${camps[0].school}, ${formatDate(camps[0].date)}` : `${n} camps just posted`,
      body,
      footerWhy: `You asked for alerts for ${esc(what)} on RecruitGrid.`,
      unsubscribeUrl,
    }),
  };
}
