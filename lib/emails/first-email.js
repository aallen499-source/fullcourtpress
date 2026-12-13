// The first-coach-email nudges (app/api/cron/first-email).
//
// Why this email exists, written down because the numbers were stark: on
// 2026-09-23 the whole platform had 35 accounts, 4 published profiles and
// exactly ONE athlete who had ever emailed a coach — and that one was the
// founder's son. People sign up, publish a profile, feel finished, and never
// come back. Publishing is the satisfying part; writing to a stranger who
// might say no is the part that gets put off forever.
//
// So this does not say "come back to RecruitGrid". It names one school the
// athlete chose themselves and gives them the single next click for it —
// either the coach's inbox or the staff page where that address lives.
//
// Three shapes, because "send your first email" is useless advice if there is
// nobody to send it to yet:
//   write   — a coach row with an address: deep-link straight into the composer
//   find    — schools on the list but no addresses: link that school's staff page
//   schools — published with an empty list: go add the schools you know
//
// Two of these, a week apart, then silence. Same rule as the setup reminders:
// a nudge that keeps coming after it is clearly unwanted is just mail.

import { esc, shell, header, button } from './parent-weekly';
import { readerVoice } from './voice';

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif";
const BODY = '#2A2C30';
const MUTED = '#6B6E75';
const SITE = 'https://recruitgrid.app';

const para = (text) => `<p style="margin:0 0 12px;font:400 15px/1.6 ${FONT};color:${BODY};">${text}</p>`;

/**
 * @param {object} o
 * @param {1|2}    o.which          first nudge or last one
 * @param {'write'|'find'|'schools'} o.mode
 * @param {string} o.firstName      may be empty
 * @param {string} o.school         the one school this email is about
 * @param {string} o.coachLabel     "Coach Burcar", or "the staff" when unnamed
 * @param {string} o.coachId        for the /app?write= deep link (mode 'write')
 * @param {string} o.staffUrl       that school's staff directory (mode 'find')
 * @param {number} o.strandedCount  schools on the roster with no address saved
 * @param {string} o.strandedSchool one of them, to name (mode 'write')
 * @param {string} o.strandedUrl    that school's staff page (mode 'write')
 * @param {boolean} [o.parent]    set up by a parent for their athlete (see voice.js)
 * @param {{school: string, rosterSchool?: string, url: string, label: string}|null} [o.questionnaire]
 *        second nudge only: a smaller first step, a questionnaire on their list
 *        not marked submitted (lib/questionnaire-match.js, 2026-12-12)
 * @param {string} o.unsubscribeUrl
 */
export function firstEmailNudge({
  which, mode, firstName, parent = false, school, coachLabel, coachId, staffUrl,
  strandedCount = 0, strandedSchool = '', strandedUrl = '', unsubscribeUrl, questionnaire = null,
}) {
  const v = readerVoice({ firstName, parent });
  const hi = v.hi;
  const subjectProfile = parent ? `${String(firstName || '').trim() || 'Your athlete'}’s profile` : 'Your profile';
  const last = which === 2;
  const schoolName = esc(school || '');
  const coach = esc(coachLabel || 'the staff');

  let subject;
  let headline;
  let lead;
  let ctaUrl;
  let ctaLabel;

  if (mode === 'write') {
    subject = last ? `Still worth sending · ${school}` : `One email to ${school}`;
    headline = `${v.Profile} is live. Now send it to somebody.`;
    lead = [
      para(hi),
      para(`${v.Profile} has been published for a few days, which means the link works and the film loads, and ${coach} at <b>${schoolName}</b> hasn’t heard from ${parent ? v.athlete : 'you'} yet.`),
      para(parent
        ? `The draft is already written. ${v.Athlete}’s stats, film and profile link are filled in; add one sentence about why that school and send it, or hand it to ${v.athlete} to send.`
        : 'The draft is already written. Your stats, your film and your profile link are filled in; you add one sentence about why that school, and send it from your own email app.'),
      // The honest second half. Without this the email congratulates somebody
      // on a roster that is mostly unusable, and the send screen quietly
      // disables every school named here.
      strandedCount > 0
        ? para(
            `One other thing worth knowing: ${strandedCount === 1 ? 'one school on your roster has' : `${strandedCount} schools on your roster have`} no coach address saved, so nothing can go out to ${strandedCount === 1 ? 'it' : 'them'} at all.` +
            (strandedSchool && strandedUrl
              ? ` <a href="${esc(strandedUrl)}" style="color:${BODY};">Start with ${esc(strandedSchool)}’s staff page</a> and paste the address onto that school in your roster.`
              : '')
          )
        : '',
    ].join('');
    ctaUrl = `${SITE}/app?write=${encodeURIComponent(coachId || '')}&template=t_intro`;
    ctaLabel = `Write to ${coach} →`;
  } else if (mode === 'find') {
    subject = last ? `Still worth finding · ${school}` : `Who to email at ${school}`;
    headline = `${v.Profile} is live. One address away.`;
    lead = [
      para(hi),
      para(
        strandedCount > 1
          ? `<b>${schoolName}</b> is on your list, and so are ${strandedCount - 1} other ${strandedCount - 1 === 1 ? 'school' : 'schools'} with no coach email saved, so nothing can go out to any of them yet.`
          : `<b>${schoolName}</b> is on your list, but there’s no coach email saved for it yet, so nothing can go out.`
      ),
      para('Their staff page lists the coaching staff and their addresses. Copy the recruiting coordinator or an assistant coach, put it on the school in your roster, and the draft is ready to send.'),
    ].join('');
    ctaUrl = staffUrl || `${SITE}/app`;
    ctaLabel = `Find the coach at ${schoolName} →`;
  } else {
    subject = last ? 'Still here when you pick your schools' : `${subjectProfile} is live. Who’s it for?`;
    headline = `${v.Profile} is live. Now pick the schools.`;
    lead = [
      para(hi),
      para(`${v.Profile} is published and the link works. The next part is a list of schools to send it to. Start with the ones you already know. Most families end up with 8 to 10.`),
      para('Add them in your roster and each one comes with a link to that school’s coaching staff, so you can find who to write to.'),
    ].join('');
    ctaUrl = `${SITE}/app`;
    ctaLabel = 'Add my first schools →';
  }

  // Second nudge: writing to a stranger is the step people put off, so offer
  // a smaller one beside it. When the questionnaire is for the school the
  // email already names, the subject says there are two ways in.
  const q = last && mode !== 'schools' && questionnaire?.url ? questionnaire : null;
  if (q && school && (q.rosterSchool || q.school).toLowerCase() === String(school).trim().toLowerCase()) {
    subject = `Two ways to get on ${q.school}’s radar`;
    headline = `Two ways to get on ${esc(q.school)}’s radar`;
  }
  const qBox = q
    ? `<tr><td style="padding:14px 32px 4px;"><div style="border:1px solid #E8D4A0;background:#FBF5E6;border-radius:10px;padding:16px 18px;">
        <p style="margin:0 0 6px;font:700 11px/1.4 ${FONT};letter-spacing:.08em;text-transform:uppercase;color:#8A6412;">Not ready to write yet?</p>
        ${para(`Start smaller: fill out <b>${esc(q.school)}’s ${esc(q.label)}</b>. It’s a form on their own site with no writing, and it puts ${parent ? v.athlete : 'you'} in their recruiting database. When ${parent ? 'it’s' : 'you’re'} done, tap the 📋 next to ${esc(q.school)} in your roster so it counts.`)}
        <a href="${esc(q.url)}" style="display:inline-block;padding:10px 16px;border:1.5px solid #17181A;border-radius:6px;font:700 14px/1 ${FONT};color:#17181A;text-decoration:none;">Open ${esc(q.school)}’s questionnaire →</a>
      </div></td></tr>`
    : '';

  const tail = last
    ? `This is the last nudge about it. You won’t hear from me on this again. Whenever you do send one, the alerts will tell you if the coach opens ${v.profile}.<br>Angela`
    : `If ${parent ? `you or ${v.athlete} already emailed` : 'you’ve already emailed'} coaches outside RecruitGrid, mark them contacted on your roster and I’ll stop nagging. Questions? Just reply; I read every one.<br>Angela`;

  const body = [
    header(headline, ''),
    `<tr><td style="padding:24px 32px 2px;">${lead}</td></tr>`,
    button(ctaUrl, ctaLabel),
    qBox,
    `<tr><td style="padding:6px 32px 10px;">
      <p style="margin:0;font:400 13px/1.6 ${FONT};color:${MUTED};">${tail}</p>
    </td></tr>`,
  ].join('');

  const footer = `You’re getting this because you created a RecruitGrid account. <a href="${esc(unsubscribeUrl)}" style="color:${MUTED};text-decoration:underline;">Stop update emails</a>`;
  const preheader = mode === 'write'
    ? `The draft to ${school} is already written.`
    : mode === 'find'
    ? `Their staff page has the address.`
    : 'Start with the schools you already know.';

  return { subject, html: shell({ title: subject, preheader, body, footer }) };
}
