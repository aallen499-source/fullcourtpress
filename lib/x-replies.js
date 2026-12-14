// "Replies on X" on the Email Templates tab (2026-12-13). Coaches often start
// on X with a DM ("liked your film, what's a good number?"), and families had
// no playbook for the reply. RecruitGrid never posts or sends on X: these are
// copied and pasted by the athlete. The guide is
// /resources/college-coach-messaged-you-on-x.
//
// Grouped by where the conversation is. Each reply may carry:
//   remind  offer "remind me in REMIND_DAYS if they haven't answered" after Copy
//   email   'followup' | 'thanks': a button that opens that email to the coach
//   tip     one line under the reply
//
// No em dashes and no serial comma in this copy (Angela's rules). "Some
// coaches" rather than "many" where we can't back the number.

import { coachLastName } from './default-templates.js';

export const REMIND_DAYS = 4;

export const X_STAGES = [
  {
    id: 'first',
    label: 'Messaging first',
    heading: 'Messaging a coach first',
    intro: 'You don’t have to wait for a coach to find you. Follow the coach and the program, then send one short message.',
    replies: [
      {
        id: 'x_first',
        title: 'Your first message to a coach',
        when: 'Any time',
        text: 'Hi Coach {{coach_last}}, I’m {{your_name}}, a {{grad_pos}} at {{my_school}}. [One real reason you like their program.] Here is my film and profile: {{profile_link}}. Thank you for your time!',
        tip: 'Follow the coach and the program first. Some coaches only take messages from accounts they follow back, so if the message button isn’t there, send an email instead.',
        remind: true,
      },
    ],
  },
  {
    id: 'reached',
    label: 'They reached out',
    heading: 'A coach messaged you on X?',
    intro: 'Reply the same day.',
    replies: [
      {
        id: 'x_number',
        title: 'When a coach asks for your number',
        when: 'Same day',
        text: 'Thank you Coach {{coach_last}}, I appreciate you reaching out! My cell is {{phone}}. Here is my film and profile: {{profile_link}}. Looking forward to talking with you.',
        remind: true,
      },
      {
        id: 'x_film',
        title: 'When a coach says they like your film',
        when: 'Same day',
        text: 'Thank you Coach {{coach_last}}! That means a lot. I’d love to learn more about your program. Here is my full film and profile: {{profile_link}}. What would you like to see from me next?',
        remind: true,
      },
      {
        id: 'x_follow',
        title: 'When a coach follows you',
        when: 'Same day',
        text: 'Thank you for the follow, Coach {{coach_last}}! I’m very interested in your program. Here is my film and profile: {{profile_link}}.',
        remind: true,
      },
      {
        id: 'x_questionnaire',
        title: 'When a coach asks you to fill out the questionnaire',
        when: 'When it’s done',
        text: 'Coach {{coach_last}}, I just filled out your recruiting questionnaire. Thank you for reaching out! Here is my film and profile if it helps: {{profile_link}}.',
        tip: 'Tap the 📋 next to that school on your roster too, so it counts.',
      },
      {
        id: 'x_camp_yes',
        title: 'When a coach invites you to camp: you’re going',
        when: 'Same day',
        text: 'Thank you for the invite, Coach {{coach_last}}! I’ll be there. Is there anything I should bring or work on before camp?',
      },
      {
        id: 'x_camp_no',
        title: 'When a coach invites you to camp: you can’t make it',
        when: 'Same day',
        text: 'Thank you for the invite, Coach {{coach_last}}! I have a conflict that weekend, but I’d love to get in front of your staff. Are there other dates coming up?',
      },
    ],
    seen: true,
  },
  {
    id: 'after',
    label: 'After a call or offer',
    heading: 'After a call or an offer',
    intro: 'Say thank you the same day.',
    replies: [
      {
        id: 'x_after_call',
        title: 'After a phone call',
        when: 'Same day',
        text: 'Thank you for the call today, Coach {{coach_last}}! I really enjoyed learning about your program. I’ll send you an email with the info we talked about.',
        email: 'thanks',
      },
      {
        id: 'x_offer',
        title: 'When a coach makes you an offer',
        when: 'Same day',
        text: 'Thank you so much, Coach {{coach_last}}! I’m really excited and grateful for the offer. I’d love to visit campus and meet the team. What dates work best for you?',
        tip: 'You don’t have to say yes or no on the spot. Thank them, then talk it over with your family before you answer.',
      },
    ],
  },
  {
    id: 'timeline',
    label: 'Follow-up timeline',
    heading: 'When to follow up',
    timeline: [
      ['Day 0', 'A coach messages you. Reply the same day.'],
      ['Day 3 or 4', 'Left on Seen? Don’t message again. Send one email to that coach and copy the recruiting coordinator.'],
      ['About a week later', 'Still quiet? One update with something new: a clip, grades, a camp you’re going to.'],
      ['Every 3 or 4 weeks', 'Keep them posted with real news. Two or three follow-ups over a season is normal, not pushy.'],
      ['After a call', 'Thank-you message the same day, then a short email with what you talked about.'],
    ],
  },
];

/** Every reply, flat (tests and lookups). */
export const X_REPLIES = X_STAGES.flatMap((s) => s.replies || []);

// Emails, filled by fillMergeTags like every template (which also puts the
// athlete's phone under their name).
export const X_EMAILS = {
  followup: {
    label: 'Following up from X',
    subject: '{{tagline}} | Following up from X',
    body: `Hi Coach {{coach_last}},

Thank you for reaching out to me on X. I wanted to make sure you have everything in one place.

{{vitals}}
Film and stats: {{profile_link}}

I’m very interested in your program and would love to talk whenever works for you. Is there anything else you need from me?

Thank you,
{{your_name}}`,
  },
  thanks: {
    label: 'Thank you for the call',
    subject: '{{tagline}} | Thank you for the call',
    body: `Hi Coach {{coach_last}},

Thank you for taking the time to talk with me today. I really enjoyed learning about your program.

[What you talked about: any dates they mentioned, what they asked you to send and your next step.]

{{vitals}}
Film and stats: {{profile_link}}

Thank you again,
{{your_name}}`,
  },
};
/** Kept for the first version's callers. */
export const X_FOLLOWUP = X_EMAILS.followup;

export const X_BLANKS = {
  coach_last: '[last name]',
  phone: '[your cell number]',
  profile_link: '[your profile link]',
  your_name: '[your name]',
  grad_pos: '[grad year and position]',
  my_school: '[your high school]',
};

const orBlank = (v, key) => String(v || '').trim() || X_BLANKS[key];

/**
 * One DM, ready to paste. Anything unknown becomes an obvious [blank].
 * @param o.gradPos  "2027 OL"
 * @param o.school   "Central High School (Mobile, AL)"
 */
export function fillXReply(text, { coachName = '', phone = '', link = '', name = '', gradPos = '', school = '' } = {}) {
  return String(text)
    .replaceAll('{{coach_last}}', orBlank(coachLastName(coachName), 'coach_last'))
    .replaceAll('{{phone}}', orBlank(phone, 'phone'))
    .replaceAll('{{profile_link}}', orBlank(link, 'profile_link'))
    .replaceAll('{{your_name}}', orBlank(name, 'your_name'))
    .replaceAll('{{grad_pos}}', orBlank(gradPos, 'grad_pos'))
    .replaceAll('{{my_school}}', orBlank(school, 'my_school'));
}

/** YYYY-MM-DD, `days` after `from` (local calendar). */
export function remindDate(from = new Date(), days = REMIND_DAYS) {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const REMIND_NOTE = 'No reply on X? Send the follow-up email';
