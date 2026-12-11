// A one-off "what's new" email to existing accounts, to bring back the
// families who signed up and stalled. Sent from the owner's button in account
// settings (app/api/announce). Each copy carries one next step picked from
// that account's own data, because "here are five features" is easy to
// ignore and "your list is ready — send your first three" is not.

import { esc, shell, header, button } from './parent-weekly.js';
import { readerVoice } from './voice.js';

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif";
const INK = '#17181A';
const BODY = '#2A2C30';
const MUTED = '#6B6E75';
const LINE = '#EDEEF0';
const SITE = 'https://recruitgrid.app';

const FEATURES = [
  ['Find the coach', 'Pick a school and RecruitGrid links straight to its coaching staff directory (names and emails) for 1,040 NCAA schools.'],
  ['Write to your coaches', 'Choose your Target schools and write one personal email after another, with a box for the line that makes each one yours. Nothing sends until you press send.'],
  ['Know when a coach looks', 'When a coach opens the profile link you emailed, you’ll see 👀 on your roster and get an email, so you can follow up while it matters.'],
  ['This month’s checklist', 'What to do right now for your graduation year, from freshman fall to senior spring, and it ticks itself as you go.'],
  ['A Sunday update for a parent', 'A short weekly email to a parent: coaches contacted, who opened the profile, and what’s coming up.'],
];

/**
 * The single most useful next step for an account.
 * @param {object} a { coaches, withEmail, contacted, published }
 */
export function nextStepFor({ coaches, withEmail, contacted, published }) {
  if (!coaches) return 'Add three schools you’d love to play for. Each one now links to its coaching staff, so finding the right coach takes a minute.';
  if (!withEmail) return 'Add a coach’s email for the schools on your list. Click “Find email” next to any school on your roster.';
  if (!contacted) return 'Your list is ready. On your Roster, click ✉ Write to coaches and send your first three.';
  if (!published) return 'Publish your profile (My Info → Publish) so the link in your emails works, and so you’ll know when a coach opens it.';
  return 'Turn on the Sunday update for a parent in your account settings, so someone else sees the wins too.';
}

/**
 * @param {object} o
 * @param {string} o.firstName
 * @param {string} o.nextStep
 * @param {string} o.unsubscribeUrl
 */
export function announcementEmail({ firstName, parent = false, nextStep, unsubscribeUrl }) {
  // parent: set up by a parent for their athlete (voice.js); not greeted by the athlete's name.
  const v = readerVoice({ firstName, parent });
  const subject = v.callName ? `${v.callName}, RecruitGrid does a lot more now` : 'RecruitGrid does a lot more now';
  const featureRows = FEATURES.map(
    ([title, text], i) => `<tr><td style="padding:12px 0;${i < FEATURES.length - 1 ? `border-bottom:1px solid ${LINE};` : ''}">
      <div style="font:700 15px/1.4 ${FONT};color:${INK};">${esc(title)}</div>
      <div style="font:400 14px/1.55 ${FONT};color:${BODY};margin-top:2px;">${esc(text)}</div>
    </td></tr>`
  ).join('');
  const body = [
    header('New in RecruitGrid', 'Built from what families told me was hardest'),
    `<tr><td style="padding:24px 32px 2px;">
       <p style="margin:0 0 12px;font:400 15px/1.6 ${FONT};color:${BODY};">${v.hi}</p>
       <p style="margin:0 0 12px;font:400 15px/1.6 ${FONT};color:${BODY};">
         I’m Angela. I built RecruitGrid while going through recruiting with my own athlete. The hard part usually isn’t signing up. It’s knowing what to do next, and finding the right coach to write to. So that’s what I’ve been building.
       </p>
     </td></tr>`,
    `<tr><td style="padding:10px 32px 2px;">
       <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
         <td width="3" style="background:#E8B23B;border-radius:2px;"></td>
         <td style="background:#FBF3DF;padding:14px 16px;">
           <div style="font:700 11px/1 ${FONT};letter-spacing:1.3px;text-transform:uppercase;color:#8A6412;margin-bottom:7px;">Your next step</div>
           <div style="font:400 15px/1.5 ${FONT};color:${BODY};">${esc(nextStep)}</div>
         </td>
       </tr></table>
     </td></tr>`,
    `<tr><td style="padding:18px 32px 2px;">
       <div style="font:700 11px/1 ${FONT};letter-spacing:1.3px;text-transform:uppercase;color:${MUTED};margin:0 0 2px;">What’s new</div>
       <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${featureRows}</table>
       <p style="margin:6px 0 0;font:400 13px/1.6 ${FONT};color:${MUTED};">All of it works on the free plan.</p>
     </td></tr>`,
    button(`${SITE}/app`, 'Pick up where you left off →'),
    `<tr><td style="padding:6px 32px 10px;">
       <p style="margin:0;font:400 14px/1.6 ${FONT};color:${BODY};">
         If anything’s confusing, just reply to this email. I read every one.<br>Angela, RecruitGrid
       </p>
     </td></tr>`,
  ].join('');
  const footer = `You’re getting this because you have a RecruitGrid account. <a href="${esc(unsubscribeUrl)}" style="color:${MUTED};text-decoration:underline;">Stop update emails</a>`;
  return { subject, html: shell({ title: subject, preheader: 'Find the coach, write to them, and know when they look.', body, footer }) };
}

// ---------------------------------------------------------------------------
// Campaign 2: coach addresses (November 2026)
//
// The September email above sent people to the staff page. The data said
// that was not enough: of 46 coaches real athletes saved, 16 had an address,
// and two families with a working staff link for every school still came
// back with nothing. Now the address itself is read off each school's own
// directory and offered on the roster, with the page it came from and the
// date it was checked. That is the lead. The yellow box carries the one
// personal line, computed from the athlete's own roster at send time.
//
// No em dashes and no serial commas in this copy: house rules.

const FEATURES_2 = [
  ['The coach’s address, found for you', 'Add a school to your roster and the right coach’s email appears under the box, read from that school’s own staff directory, with the page it came from and the date it was checked. One tap to use it. Over 40,000 coaches at nearly 1,200 colleges.'],
  ['When a program publishes no coach address', 'Some big programs route recruiting mail through their office. You’ll see the operations contact instead, labelled honestly, rather than a blank.'],
  ['Nearly 2,400 recruiting questionnaires, now including Canada', 'Every form is the school’s own. U SPORTS schools are in for the first time, plus hockey, wrestling and the rest of the fall additions.'],
  ['A place to ask', 'RecruitGrid Families is a free community where you can paste a draft before you send it and get a straight answer. Thursdays there is a thread for first emails.'],
];

/**
 * @param {object} o
 * @param {string} o.firstName
 * @param {string} o.nextStep        the personal line (lib/announce-addresses.js)
 * @param {string} o.unsubscribeUrl
 * @param {string} [o.communityUrl]
 */
export function addressesAnnouncementEmail({ firstName, parent = false, nextStep, unsubscribeUrl, communityUrl = 'https://www.skool.com/recruitgrid-families-7705/about' }) {
  const v = readerVoice({ firstName, parent });
  const subject = v.callName ? `${v.callName}, the coach’s email is on your roster now` : 'The coach’s email is on your roster now';
  const featureRows = FEATURES_2.map(
    ([title, text], i) => `<tr><td style="padding:12px 0;${i < FEATURES_2.length - 1 ? `border-bottom:1px solid ${LINE};` : ''}">
      <div style="font:700 15px/1.4 ${FONT};color:${INK};">${esc(title)}</div>
      <div style="font:400 14px/1.55 ${FONT};color:${BODY};margin-top:2px;">${esc(text)}</div>
    </td></tr>`
  ).join('');
  const body = [
    header('The hard part, done for you', 'Finding who to write to'),
    `<tr><td style="padding:24px 32px 2px;">
       <p style="margin:0 0 12px;font:400 15px/1.6 ${FONT};color:${BODY};">${v.hi}</p>
       <p style="margin:0 0 12px;font:400 15px/1.6 ${FONT};color:${BODY};">
         Angela here. When I looked at how families were using RecruitGrid this month, one thing stood out: people were adding schools and then getting stuck finding the coach’s email. The staff page link helped some, but a sixty-person staff list is still a lot to wade through for every school.
       </p>
       <p style="margin:0 0 12px;font:400 15px/1.6 ${FONT};color:${BODY};">
         So RecruitGrid now reads each school’s own staff directory and puts the right address on your roster for you.
       </p>
     </td></tr>`,
    `<tr><td style="padding:10px 32px 2px;">
       <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
         <td width="3" style="background:#E8B23B;border-radius:2px;"></td>
         <td style="background:#FBF3DF;padding:14px 16px;">
           <div style="font:700 11px/1 ${FONT};letter-spacing:1.3px;text-transform:uppercase;color:#8A6412;margin-bottom:7px;">Your roster</div>
           <div style="font:400 15px/1.5 ${FONT};color:${BODY};">${esc(nextStep)}</div>
         </td>
       </tr></table>
     </td></tr>`,
    `<tr><td style="padding:18px 32px 2px;">
       <div style="font:700 11px/1 ${FONT};letter-spacing:1.3px;text-transform:uppercase;color:${MUTED};margin:0 0 2px;">What’s new since September</div>
       <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${featureRows}</table>
       <p style="margin:6px 0 0;font:400 13px/1.6 ${FONT};color:${MUTED};">All of it works on the free plan. The community is at <a href="${esc(communityUrl)}" style="color:${MUTED};">${esc(communityUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/about$/, ''))}</a>.</p>
     </td></tr>`,
    button(`${SITE}/app`, 'Open my roster →'),
    `<tr><td style="padding:6px 32px 10px;">
       <p style="margin:0;font:400 14px/1.6 ${FONT};color:${BODY};">
         If an address looks wrong, reply and tell me which school. Every one comes with the page it was read from, so it takes a minute to check.<br>Angela, RecruitGrid
       </p>
     </td></tr>`,
  ].join('');
  const footer = `You’re getting this because you have a RecruitGrid account. <a href="${esc(unsubscribeUrl)}" style="color:${MUTED};text-decoration:underline;">Stop update emails</a>`;
  return { subject, html: shell({ title: subject, preheader: 'The right coach’s email, read from the school’s own staff page.', body, footer }) };
}

/**
 * The holiday Season Pass gift (Dec 2026, /gift). Written to families, for
 * them to forward to whoever keeps asking what to get the athlete.
 * @param {object} o
 * @param {string} o.firstName
 * @param {boolean} [o.parent]
 * @param {string} o.unsubscribeUrl
 */
export function giftAnnouncementEmail({ firstName, parent = false, unsubscribeUrl }) {
  const v = readerVoice({ firstName, parent });
  const subject = 'A gift for the athlete in your family 🎁';
  const p = (html) => `<p style="margin:0 0 12px;font:400 15px/1.6 ${FONT};color:${BODY};">${html}</p>`;
  const body = [
    header('Looking for a gift that helps them get recruited?', ''),
    `<tr><td style="padding:24px 32px 2px;">
       ${p(v.hi)}
       ${p('Angela here. Camp season starts in the spring, and that’s when college coaches see athletes in person.')}
       ${p('You can now give a <b>Season Pass</b> as a gift: $39 for 4 months of everything in Athlete, including Coach Finder with every coach’s email address, every verified camp and unlimited schools. The athlete starts it when they’re ready, so a gift on December 25 can wait for camp season. It never renews and doesn’t expire.')}
       ${p('Grandparents, aunts and uncles can give it without an account. Pick a day and we email it, or print a card for the stocking.')}
     </td></tr>`,
    button(`${SITE}/gift`, 'Give a Season Pass →'),
    `<tr><td style="padding:6px 32px 10px;">
       <p style="margin:0;font:400 14px/1.6 ${FONT};color:${BODY};">Already have Athlete? Nothing to do. Forward this to whoever keeps asking what to get ${parent ? v.athlete : 'you'}.<br>Angela, RecruitGrid</p>
     </td></tr>`,
  ].join('');
  const footer = `You’re getting this because you have a RecruitGrid account. <a href="${esc(unsubscribeUrl)}" style="color:${MUTED};text-decoration:underline;">Stop update emails</a>`;
  return { subject, html: shell({ title: subject, preheader: 'A Season Pass they start when camp season comes.', body, footer }) };
}
