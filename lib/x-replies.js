// "Replies on X" on the Email Templates tab (2026-12-13). Coaches often start
// on X with a DM ("liked your film, what's a good number?"), and families had
// no playbook for the reply. RecruitGrid never posts or sends on X: these are
// copied and pasted by the athlete. The guide is /resources/college-coach-messaged-you-on-x.
//
// No em dashes and no serial comma in this copy (Angela's rules).

import { coachLastName } from './default-templates.js';

export const X_REPLIES = [
  {
    id: 'x_number',
    title: 'When a coach asks for your number',
    when: 'Same day',
    text: 'Thank you Coach {{coach_last}}, I appreciate you reaching out! My cell is {{phone}}. Here is my film and profile: {{profile_link}}. Looking forward to talking with you.',
  },
  {
    id: 'x_film',
    title: 'When a coach says they like your film',
    when: 'Same day',
    text: 'Thank you Coach {{coach_last}}! That means a lot. I’d love to learn more about your program. Here is my full film and profile: {{profile_link}}. What would you like to see from me next?',
  },
];

// The email for "left on Seen", filled by fillMergeTags like every template
// (which also puts the athlete's phone under their name).
export const X_FOLLOWUP = {
  subject: '{{tagline}} | Following up from X',
  body: `Hi Coach {{coach_last}},

Thank you for reaching out to me on X. I wanted to make sure you have everything in one place.

{{vitals}}
Film and stats: {{profile_link}}

I’m very interested in your program and would love to talk whenever works for you. Is there anything else you need from me?

Thank you,
{{your_name}}`,
};

export const X_BLANKS = {
  coach_last: '[last name]',
  phone: '[your cell number]',
  profile_link: '[your profile link]',
};

/** One DM, ready to paste. Anything unknown becomes an obvious [blank]. */
export function fillXReply(text, { coachName = '', phone = '', link = '' } = {}) {
  return String(text)
    .replaceAll('{{coach_last}}', coachLastName(coachName) || X_BLANKS.coach_last)
    .replaceAll('{{phone}}', String(phone || '').trim() || X_BLANKS.phone)
    .replaceAll('{{profile_link}}', String(link || '').trim() || X_BLANKS.profile_link);
}
