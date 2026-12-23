// The one look every RecruitGrid email shares: warm, matching the site and
// the Dec 14 2026 welcome (cream page, serif headings, dark button, gold
// accents). Until Dec 23 2026 most emails were grey with a black title block
// and a gold button, and each file carried its own copy of the colors.
//
// Construction rules: tables and inline styles, because Outlook renders
// through Word and drops <style> blocks, flexbox and grid. Absolute image
// URLs, and everything still reads when images are blocked. Newsreader isn't
// on most people's devices, so the headings usually show in Georgia.
//
// Not used on purpose: emails that go to college coaches, and Angela's own
// one-to-one notes. Those are plain so they read like a person wrote them.

export const INK = '#1b1a17';
export const BODY = INK;
export const MUTED = '#6f6a60';
export const LINE = '#e5dfd3';
export const PAPER = '#fffdf9';
export const CREAM = '#faf7f1';
export const GOLD = '#e8b23b';
export const GOLD_TEXT = '#8f6712';
export const TINT = '#f6ead0';
export const SITE = 'https://recruitgrid.app';
export const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Helvetica,Arial,sans-serif";
export const SERIF = "Newsreader,Georgia,'Times New Roman',serif";

// The commercial mailbox, not a home address. CAN-SPAM requires a postal
// address on marketing email, so this must not be removed from the footer.
export const POSTAL = 'RecruitGrid · 9620 S Las Vegas Blvd, Suite E4 #1146, Las Vegas, NV 89123';

export function esc(s) {
  return String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

/** A paragraph. `html` is already escaped. */
export const para = (html) => `<p style="margin:0 0 14px;font:400 16px/1.6 ${FONT};color:${BODY};">${html}</p>`;

/** The quiet closing line under a button. */
export const small = (html) => `<p style="margin:0 0 10px;font:400 14px/1.6 ${FONT};color:${MUTED};">${html}</p>`;

export const list = (items, tag = 'ul') =>
  `<${tag} style="margin:0 0 14px;padding-left:22px;font:400 16px/1.6 ${FONT};color:${BODY};">${items.map((i) => `<li style="margin:0 0 4px;">${i}</li>`).join('')}</${tag}>`;

/** Small capitals over a block. */
export function label(text, color = MUTED) {
  return `<div style="font:700 12px/1.4 ${FONT};letter-spacing:.08em;text-transform:uppercase;color:${color};margin:0 0 6px;">${text}</div>`;
}

/** The gold-edged box for the one thing worth noticing. */
export function callout(inner) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 16px;background:${TINT};border-left:4px solid ${GOLD};border-radius:6px;"><tr><td style="padding:14px 18px;font:400 15px/1.55 ${FONT};color:${BODY};">${inner}</td></tr></table>`;
}

export function rows(items) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${items
    .map(
      (r, i) => `<tr><td style="padding:11px 0;${i < items.length - 1 ? `border-bottom:1px solid ${LINE};` : ''}">
        <div style="font:400 16px/1.45 ${FONT};color:${INK};">${r.title}</div>
        ${r.meta ? `<div style="font:400 14px/1.5 ${FONT};color:${MUTED};margin-top:1px;">${r.meta}</div>` : ''}
      </td></tr>`
    )
    .join('')}</table>`;
}

/**
 * A strip of numbers: one box split by lines, so every cell is the same
 * height on a phone even when one caption wraps.
 * @param {Array<{ n: number, text: string, gold?: boolean }>} cells
 */
export function stats(cells) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${CREAM};border:1px solid ${LINE};border-radius:10px;"><tr>${cells
    .map((c, i) => `<td width="${Math.floor(100 / cells.length)}%" valign="top" align="center" style="padding:14px 6px;${i ? `border-left:1px solid ${LINE};` : ''}">
        <div style="font:500 30px/1 ${SERIF};color:${c.gold && c.n ? GOLD_TEXT : INK};">${c.n}</div>
        <div style="font:400 12px/1.3 ${FONT};color:${MUTED};margin-top:5px;">${c.text}</div>
      </td>`)
    .join('')}</tr></table>`;
}

/** One camp in a list: school, name, date, place and cost. */
export function campRow(c) {
  const when = new Date(`${c.date}T00:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
  const meta = [when, [c.city, c.state].filter(Boolean).join(', '), c.cost != null ? `$${c.cost}` : null].filter(Boolean).join(' · ');
  const name = `${esc(c.school)} · ${esc(c.camp_name)}`;
  return `<tr><td style="padding:11px 0;border-bottom:1px solid ${LINE};">
      <div style="font:700 16px/1.4 ${FONT};color:${INK};">${c.source_url ? `<a href="${esc(c.source_url)}" style="color:${INK};text-decoration:none;">${name}</a>` : name}</div>
      <div style="font:400 14px/1.5 ${FONT};color:${MUTED};margin-top:2px;">${esc(meta)}</div>
    </td></tr>`;
}

export function section(inner) {
  return `<tr><td style="padding:20px 36px 2px;">${inner}</td></tr>`;
}

/** The dark bar with the logo, then the headline in serif. `eyebrow` sits above it. */
export function header(title, sub, eyebrow = '') {
  return `<tr><td style="background:#16151a;padding:16px 28px;">
     <img src="${SITE}/icon-192.png" width="26" height="26" alt="" style="vertical-align:middle;border:0;border-radius:4px;">
     <span style="vertical-align:middle;font:800 17px/1 ${FONT};letter-spacing:.02em;color:#ffffff;">RECRUIT<span style="color:${GOLD};">GRID</span></span>
   </td></tr>
   <tr><td style="padding:32px 36px 0;">
     ${eyebrow ? label(eyebrow, GOLD_TEXT) : ''}
     <h1 style="margin:0;font:500 30px/1.18 ${SERIF};color:${INK};">${title}</h1>
     ${sub ? `<div style="font:400 15px/1.5 ${FONT};color:${MUTED};margin-top:6px;">${sub}</div>` : ''}
   </td></tr>`;
}

/** Just the button, for use inside a box. */
export function buttonTag(href, text) {
  return `<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:${INK};border-radius:8px;">
       <a href="${esc(href)}" style="display:inline-block;padding:14px 26px;font:700 16px/1.2 ${FONT};color:#ffffff;text-decoration:none;">${text}</a>
     </td></tr></table>`;
}

export function button(href, text) {
  return `<tr><td style="padding:16px 36px 12px;">
     ${buttonTag(href, text)}
   </td></tr>`;
}

/**
 * @param {object} o
 * @param {string} o.title      the subject, for the document title
 * @param {string} o.preheader  the grey line inboxes show beside the subject
 * @param {string} o.body       table rows, starting with header()
 * @param {string} o.footer     why they got it, with any stop link
 * @param {boolean} [o.postal]  false only for receipts and plan notices
 */
export function shell({ title, preheader, body, footer, postal = true }) {
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:${CREAM};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${CREAM};padding:24px 12px;">
 <tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:${PAPER};border:1px solid ${LINE};border-radius:14px;overflow:hidden;">
   ${body}
   <tr><td style="padding:12px 0 0;font-size:0;line-height:0;">&nbsp;</td></tr>
   <tr><td style="padding:16px 36px 22px;border-top:1px solid ${LINE};font:400 12px/1.6 ${FONT};color:${MUTED};text-align:center;">
     ${footer}${postal ? `<br>${POSTAL}` : ''}
   </td></tr>
  </table>
 </td></tr>
</table>
</body></html>`;
}
