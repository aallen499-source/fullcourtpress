// Welcome email, sent once when someone verifies their email for the first time.
//
// Same construction rules as camp-reminder.js: tables and inline styles,
// because Outlook renders through Word and drops <style> blocks, flexbox and
// grid. Absolute image URLs, and every element degrades when images are blocked.
//
// Transactional, like subscription-confirmation.js: one message, triggered by
// the recipient's own sign-up, about their own account. No List-Unsubscribe and
// no postal address. Adding anything promotional would change that — the
// weekly newsletter in newsletter.js is the place for that, and it carries the
// address CAN-SPAM requires.
//
// NOT sent at sign-up — sent at first successful verification. Signing up here
// *is* a magic-link email, so a welcome fired at the same moment would be the
// second message in two minutes and the less useful of the two.
//
// Dec 14 2026 redesign (Angela approved the mockup): warm, matching the site
// (cream, serif headings, dark button, gold accents), three small steps instead
// of one action, and the Free plan list brought up to date. Still one button,
// still no feature tour.
//
// The school box shows only when the person tapped "Track" on a school's
// questionnaire page: they chose that school, so naming it reads as a
// confirmation. The page someone merely landed on is never mentioned here
// (Angela: it must not feel like we watched them); the app offers that school
// back on its own, where it feels natural. See lib/finish-sign-in.js.

const INK = '#1b1a17';
const SUB = '#6f6a60';
const LINE = '#e5dfd3';
const PAPER = '#fffdf9';
const CREAM = '#faf7f1';
const GOLD = '#e8b23b';
const GOLD_TEXT = '#8f6712';
const TINT = '#f6ead0';
const SITE = 'https://recruitgrid.app';
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Helvetica,Arial,sans-serif";
const SERIF = "Newsreader,Georgia,'Times New Roman',serif";

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const para = (t) => `<p style="margin:0 0 14px;font:400 16px/1.6 ${FONT};color:${INK};">${t}</p>`;

const step = (n, title, body) => `
      <tr><td valign="top" width="40" style="padding:0 0 16px;">
        <div style="width:28px;height:28px;border-radius:14px;background:${INK};color:#ffffff;font:700 14px/28px ${FONT};text-align:center;">${n}</div>
      </td><td valign="top" style="padding:2px 0 16px;">
        <div style="font:700 16px/1.4 ${FONT};color:${INK};">${title}</div>
        <div style="font:400 15px/1.55 ${FONT};color:${SUB};margin-top:2px;">${body}</div>
      </td></tr>`;

const tick = (t) => `
      <tr><td valign="top" width="24" style="padding:4px 0;font:700 15px/1.5 ${FONT};color:${GOLD};">&#10003;</td>
      <td style="padding:4px 0;font:400 15px/1.5 ${FONT};color:${INK};">${t}</td></tr>`;

// No name in the greeting: this fires at first verification, before anyone has
// opened My Info, so profiles.name is reliably empty.
/**
 * @param {object} a
 * @param {string} [a.loginEmail]
 * @param {{ name: string, slug: string } | null} [a.school] the school they
 *   tapped "Track" on, or null
 */
export function welcomeEmail({ loginEmail, school = null } = {}) {
  const subject = "Welcome to RecruitGrid, I'm glad you're here";
  const name = school?.name ? esc(school.name) : '';
  const slug = school?.slug && /^[a-z0-9-]{2,80}$/.test(school.slug) ? school.slug : '';
  const picked = name && slug;

  const schoolBox = picked ? `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 22px;background:${TINT};border-left:4px solid ${GOLD};border-radius:6px;"><tr><td style="padding:16px 18px;">
      <div style="font:700 12px/1.4 ${FONT};letter-spacing:.08em;text-transform:uppercase;color:${GOLD_TEXT};">The school you picked</div>
      <div style="font:400 16px/1.55 ${FONT};color:${INK};margin:6px 0 10px;">You picked <b>${name}</b> to track. It's ready to add to your list in one tap, with its recruiting questionnaire right there.</div>
      <a href="${SITE}/app?track=${slug}" style="font:700 15px/1.4 ${FONT};color:${GOLD_TEXT};text-decoration:underline;">Add ${name} to my list &rarr;</a>
    </td></tr></table>` : '';

  const html = `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:${CREAM};">
<!-- preheader: shown next to the subject in most inboxes, hidden in the body -->
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">Three small steps for your first week: your profile, a few schools and one email or questionnaire.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${CREAM};padding:24px 12px;">
 <tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:${PAPER};border:1px solid ${LINE};border-radius:14px;overflow:hidden;">

   <tr><td style="background:#16151a;padding:16px 28px;">
     <img src="${SITE}/icon-192.png" width="26" height="26" alt="" style="vertical-align:middle;border:0;border-radius:4px;">
     <span style="vertical-align:middle;font:800 17px/1 ${FONT};letter-spacing:.02em;color:#ffffff;">RECRUIT<span style="color:${GOLD};">GRID</span></span>
   </td></tr>

   <tr><td style="padding:34px 36px 8px;">
     <h1 style="margin:0 0 16px;font:500 32px/1.15 ${SERIF};color:${INK};">Welcome to RecruitGrid. I'm glad you're here.</h1>
     ${para("Recruiting can feel like a lot, especially at the start. You don't need to have it all figured out. The best way to begin is small: a handful of schools, one honest email, one questionnaire. That's all this first week is.")}
     ${para("Your account is ready and it's on the Free plan, so there's nothing to cancel and no clock running.")}
     ${schoolBox}
     <h2 style="margin:10px 0 14px;font:500 24px/1.25 ${SERIF};color:${INK};">Three steps to get on a coach's radar</h2>
     <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
       ${step(1, 'Publish your profile', 'Position, grad year, a few numbers and a film link. It gives you one link to send every coach. It only takes a few minutes.')}
       ${step(2, picked ? `Add ${name} and two more schools` : 'Add your first 3 schools', 'Each school comes with a link to its coaching staff and its recruiting questionnaire.')}
       ${step(3, 'Send one email or fill out one questionnaire', '"Help me write it" gets your first email started, in your own words. A questionnaire is the form a program uses to start a recruiting file on you.')}
     </table>
     <table role="presentation" cellpadding="0" cellspacing="0" style="margin:6px 0 26px;"><tr><td style="background:${INK};border-radius:8px;">
       <a href="${SITE}/app" style="display:inline-block;padding:14px 26px;font:700 16px/1 ${FONT};color:#ffffff;text-decoration:none;">Start with my profile</a>
     </td></tr></table>
   </td></tr>

   <tr><td style="padding:0 36px;"><div style="border-top:1px solid ${LINE};font-size:0;line-height:0;">&nbsp;</div></td></tr>

   <tr><td style="padding:22px 36px 8px;">
     <div style="font:700 12px/1.4 ${FONT};letter-spacing:.08em;text-transform:uppercase;color:${SUB};margin-bottom:8px;">What comes with the Free plan</div>
     <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
       ${tick('Up to 10 schools, each with its coaching staff and questionnaire')}
       ${tick('Help writing coach emails, and sending them right from RecruitGrid')}
       ${tick('Ready replies for when a coach messages you on X')}
       ${tick('An alert when a coach opens your profile')}
       ${tick('A short Sunday update for a parent, if you add one')}
     </table>
   </td></tr>

   <tr><td style="padding:16px 36px 30px;">
     <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${CREAM};border:1px solid ${LINE};border-radius:10px;"><tr><td style="padding:18px 20px;">
       <div style="font:400 15px/1.6 ${FONT};color:${INK};">Stuck on something, or not sure what to write? Just reply to this email. It comes straight to me, and I read every one.</div>
       <div style="font:italic 400 18px/1.4 ${SERIF};color:${INK};margin-top:10px;">Angela</div>
       <div style="font:400 13px/1.4 ${FONT};color:${SUB};">Founder, RecruitGrid</div>
     </td></tr></table>
   </td></tr>

   <tr><td style="padding:16px 36px 22px;border-top:1px solid ${LINE};font:400 12px/1.6 ${FONT};color:${SUB};text-align:center;">
     You're signed in as ${esc(loginEmail || '')} &middot; <a href="${SITE}" style="color:${SUB};">recruitgrid.app</a>
   </td></tr>

  </table>
 </td></tr>
</table>
</body></html>`;

  return { subject, html };
}
