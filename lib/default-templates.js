// The 12 starter templates every new account is seeded with.
//
// Several of these used to promise "my film and results are below" and then
// end at the sign-off, because there was nothing to put there — a coach read
// "below", scrolled, and found a signature. {{profile_link}} resolves to the
// athlete's public profile, so the promise is now kept.
//
// It fills in blank until that profile is published, which is deliberate: an
// empty line beats sending a coach a slug that 404s. See profileForTags.
//
// Placement follows the advice the weekly newsletter gives — name, grad year,
// position, link, in the first two lines, because recruiting mail is read on a
// phone between meetings and anything under a paragraph does not get watched.
// A product that tells people to lead with the link should ship templates
// that do.
//
// Three things about the current set, all learned from reading a real plan a
// parent had written for their own kid:
//
//   - The greeting is {{coach_last}}, not {{coach_name}}. Coaches are addressed
//     by surname, and the name field gets typed as "Charles Mann Jr." as often
//     as "Mann". "Hi Coach Charles Mann Jr." reads as a mail merge on the one
//     line a cold email cannot afford to.
//   - Subjects lead with class, position and name, because that is how a coach
//     searches an inbox, and because a phone truncates a subject around forty
//     characters. "interested in {{school}}" was spending those characters to
//     tell the recipient which school they coach.
//   - The bracketed lines are deliberate. A template cannot know why an athlete
//     wants a particular programme, and boilerplate in that slot ("I have been
//     following your program") is the tell that the mail went to two hundred
//     people. An obvious blank asking for one true sentence beats a fluent lie,
//     and the sentence around it still reads as a complete email if deleted.
export const DEFAULT_TEMPLATES = [
  {
    id: 't_intro',
    name: 'Initial Introduction',
    subject: '{{tagline}} | {{location}}',
    body: `Hi Coach {{coach_last}},

{{vitals}}
Season: {{stat_line}}
Film and stats: {{profile_link}}
{{academics}}

[One line on why this program specifically: a style of play, a major, a player you've watched. If you don't have a real one, delete this line. A blank says less than a guess.]

I'd like to be on your list as I go through this process. I can send my schedule if it helps to know where to see me play.

Thanks for your time,
{{your_name}}`,
  },
  {
    // The short introduction with two sentences the athlete writes: who they
    // are, and how they'd describe their game. Still front-loads the vitals and
    // the film link — a coach reading on a phone decides on those — but it
    // reads like a person rather than a form. For Dream and Target schools,
    // where the extra two minutes are worth spending; the short one stays for
    // writing to many schools at once.
    id: 't_intro_long',
    name: 'Initial Introduction (longer)',
    subject: '{{tagline}} | {{location}}',
    body: `Hi Coach {{coach_last}},

My name is {{your_name}}, a {{grad_year}} {{position}} at {{my_school}} in {{location}}. I'm reaching out as I start the recruiting process.

{{vitals}}
Season: {{stat_line}}
Film and stats: {{profile_link}}
{{academics}}

[One line on the kind of player you are: how you'd describe your game to someone who hasn't seen you.]

[One line on why this program specifically: a style of play, a major, a player you've watched. If you don't have a real one, delete this line. A blank says less than a guess.]

I'd like to be on your list as I go through this process, and I'm happy to send my schedule if it helps to know where to see me play.

Thanks for your time,
{{your_name}}`,
  },
  {
    id: 't_followup',
    name: 'Follow-up',
    subject: '{{tagline}} | Following up',
    body: `Hi Coach {{coach_last}},

Following up on my note from a few weeks ago. Here's what's changed since:

[What's new: a game, a number, new film, a test score, an event you've added. If nothing has changed, don't send this yet.]

{{vitals}}
Film and stats: {{profile_link}}

Best,
{{your_name}}`,
  },
  {
    // Sent a week or so ahead, so a coach walks into the gym already knowing
    // one name. There are no camp merge tags because email is composed from a
    // coach row, not a camp row, so the camp name and date are the bracket.
    // The subject says "camp", not "your camp", because a third-party
    // showcase with several programs attending is not the coach's camp.
    id: 't_before_camp',
    name: 'Before a Camp or Showcase',
    subject: '{{tagline}} | Coming to camp',
    body: `Hi Coach {{coach_last}},

I'm registered for [camp name] on [date], and wanted to introduce myself before I get there.

{{vitals}}
Season: {{stat_line}}
Film and stats: {{profile_link}}
{{academics}}

[One thing to watch for: a part of your game you'll show, or something you'd like feedback on. Delete it if you don't have a real one.]

I'm looking forward to competing in front of your staff.

Thanks for your time,
{{your_name}}`,
  },
  {
    // Coaches decide on what they see live, and a high school schedule is the
    // one thing a family can hand them that a highlight tape can't. The games
    // go in one bracket line (the batch flow lifts it into its own box), because
    // there is no schedule data to merge. The ask is to know they're coming,
    // not to meet: off-campus contact rules for many sports and dates mean a
    // coach may not be allowed to talk to the athlete at the game.
    id: 't_game_invite',
    name: 'Invite to a Game',
    subject: '{{tagline}} | Game schedule',
    body: `Hi Coach {{coach_last}},

I'd like to invite you to see me play in person. My next games:

{{schedule}}

{{vitals}}
Season: {{stat_line}}
Jersey: {{jersey}}
Film and stats: {{profile_link}}
{{academics}}

If you're able to make one, I'd appreciate a heads-up so I can send you a roster.

Thanks for your time,
{{your_name}}`,
  },
  {
    id: 't_camp',
    name: 'After a Camp or Combine',
    subject: '{{tagline}} | {{school}} camp',
    body: `Hi Coach {{coach_last}},

Thanks for having me at camp this past weekend. I enjoyed seeing how your program runs, and it reinforced my interest in {{school}}.

[One specific thing from the day: a drill, something a coach said to you, who you matched up against.]

{{vitals}}
Film and stats: {{profile_link}}

Let me know if there's anything else you'd like to see from me.

Thanks again,
{{your_name}}`,
  },
  {
    id: 't_film_update',
    name: 'Season / Film Update',
    subject: '{{tagline}} | Updated film',
    body: `Hi Coach {{coach_last}},

New film is up, with an updated stat line:

[What the new film shows that the old film didn't.]

{{vitals}}
Season: {{stat_line}}
Film and stats: {{profile_link}}
{{academics}}

Happy to send box scores, full-game footage or my schedule.

Best,
{{your_name}}`,
  },
  {
    id: 't_visit_request',
    name: 'Requesting a Visit or Call',
    subject: '{{tagline}} | Visit or call request',
    body: `Hi Coach {{coach_last}},

{{school}} is one of the programs I'm most interested in, and I'd like to learn more directly.

Would you have time for a short call in the next couple of weeks, or would an unofficial visit be possible this season? I can work around your schedule.

{{vitals}}
Film and stats: {{profile_link}}

Thanks,
{{your_name}}`,
  },
  {
    id: 't_thankyou',
    name: 'Thank You (After a Call or Visit)',
    subject: '{{tagline}} | Thank you',
    body: `Hi Coach {{coach_last}},

Thank you for the time today. I appreciated learning more about {{school}}, and it made me more excited about the possibility of playing there.

[One thing from the conversation you want them to remember you brought up.]

Please let me know if there's anything else I can send.

Best,
{{your_name}}`,
  },
  {
    id: 't_questionnaire',
    name: 'After Submitting a Questionnaire',
    subject: '{{tagline}} | Questionnaire submitted',
    body: `Hi Coach {{coach_last}},

I filled out {{school}}'s recruiting questionnaire and wanted to follow up directly so it doesn't sit in the pile.

{{vitals}}
Season: {{stat_line}}
Film and stats: {{profile_link}}
{{academics}}

Happy to send anything else that would help: more film, a transcript, or my schedule.

Thanks for your time,
{{your_name}}`,
  },
  {
    id: 't_transfer',
    name: 'Transfer Portal · Introduction',
    subject: '{{tagline}} | Transfer inquiry',
    body: `Hi Coach {{coach_last}},

I'm in the transfer portal and wanted to reach out directly about {{school}}.

{{vitals}}
Season: {{stat_line}}
Film and season numbers: {{profile_link}}
{{academics}}

[One line on what you're looking for and what you'd bring: minutes, a role, a system that fits.]

I have eligibility remaining and can get on a call whenever works.

Thanks,
{{your_name}}`,
  },
  {
    id: 't_transfer_followup',
    name: 'Transfer Portal · Follow-up',
    subject: '{{tagline}} | Transfer, following up',
    body: `Hi Coach {{coach_last}},

Checking back on my note about {{school}}. The portal moves fast, so I wanted to make sure I'm still on your radar.

[Anything new since: a game, a number, a decision timeline.]

{{vitals}}
Film and stats: {{profile_link}}

I'm available for a call this week and can send my transcript right away.

Best,
{{your_name}}`,
  },
  {
    // Walk-on is a different letter from an introduction, not a shorter one.
    // A walk-on is admitted through regular admissions, so the first thing a
    // coach needs is where the athlete stands there — a coach can sometimes
    // help before a decision comes out and almost never after. It asks for one
    // concrete thing (the tryout or the process) rather than "a spot", and it
    // leaves the role open because walk-ons, practice players and preferred
    // walk-ons are all real answers a staff might give.
    id: 't_walkon',
    name: 'Walk-On Inquiry',
    subject: '{{tagline}} | Walk-on interest',
    body: `Hi Coach {{coach_last}},

I'd like to be considered for a walk-on spot at {{school}}.

{{vitals}}
Season: {{stat_line}}
Film and stats: {{profile_link}}
{{academics}}

[Where you are with admissions: applied, admitted, or applying by a specific date. Walk-ons are admitted like any other student, so this is the first thing a coach needs.]

[One line on the role you'd take: a position you can add depth at, or being a practice player. Delete it if you don't have a real one.]

Is there a walk-on tryout, or anything I should do now to be considered?

Thanks for your time,
{{your_name}}`,
  },
  {
    id: 't_close',
    name: 'Courtesy Close-out (Committed Elsewhere)',
    subject: '{{tagline}} | Recruiting update',
    body: `Hi Coach {{coach_last}},

I wanted to let you know directly that I've committed to another program. I appreciated the time you and your staff spent getting to know me, and I have a lot of respect for {{school}}.

Thanks again for everything,
{{your_name}}`,
  },
];

import { statLine } from './stat-fields.js';

// A coach is addressed by surname: "Coach Mann", never "Coach Charles Mann Jr."
// Names get typed in every shape — "Mann", "Charles Mann", "Charles Mann Jr." —
// so take the last word that is not a suffix, and fall back to whatever was
// entered rather than producing an empty greeting.
const SUFFIXES = new Set(['jr', 'jr.', 'sr', 'sr.', 'ii', 'iii', 'iv', 'v']);
export function coachLastName(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  while (parts.length > 1 && SUFFIXES.has(parts[parts.length - 1].toLowerCase())) parts.pop();
  return parts.length ? parts[parts.length - 1] : '';
}

// Composite tags are assembled from whatever the athlete has actually filled
// in. A template that writes out "{{height}} · {{gpa}} GPA" renders " ·  GPA"
// for a profile missing both, so the joining happens here instead, where empty
// parts can simply be dropped.
const join = (parts, sep) => parts.map((x) => String(x || '').trim()).filter(Boolean).join(sep);

// Removes the wreckage a blank tag leaves behind: a label with nothing after
// it, a dangling separator, doubled spaces, a pile of blank lines.
function tidy(str) {
  return String(str || '')
    .split('\n')
    .filter((line) => !/^\s*[A-Za-z][A-Za-z ,'&/-]*:\s*$/.test(line))
    .join('\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/[ \t]*[|·—-]\s*$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * The athlete's next few dates, as lines for the "Invite to a Game" email.
 *
 * Falls back to the bracketed prompt the template used to carry, because a
 * coach reading "My next games:" followed by nothing is worse than a line the
 * athlete is obviously meant to fill in — the composer highlights brackets for
 * exactly that reason.
 */
const SCHEDULE_PROMPT =
  '[Date, time, opponent and gym address for each game, for example: Fri Dec 5, 7:00pm vs. Bishop Gorman, Durango HS gym, Las Vegas]';

function scheduleLines(events) {
  const rows = Array.isArray(events) ? events.slice(0, 4) : [];
  if (!rows.length) return SCHEDULE_PROMPT;
  return rows
    .map((e) => {
      const [y, m, d] = String(e.date || '').split('-').map(Number);
      if (!y) return '';
      const start = new Date(y, m - 1, d);
      const day = (dt) => dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
      let when = day(start);
      if (e.end_date && e.end_date !== e.date) {
        const [ey, em, ed] = String(e.end_date).split('-').map(Number);
        if (ey) when = `${day(start)}–${new Date(ey, em - 1, ed).getDate()}`;
      }
      return join([when, e.time_note, e.title, e.location], ' · ');
    })
    .filter(Boolean)
    .join('\n');
}

export function fillMergeTags(str, coach, profile) {
  const location  = join([profile?.school_city, profile?.school_state], ', ');
  const tagline   = join([profile?.grad_year, profile?.position, profile?.name], ' ');
  const vitals    = join([
    join([profile?.grad_year, profile?.position], ' '),
    profile?.height,
    profile?.school,
    location,
  ], ' · ');
  const academics = join([
    profile?.gpa ? profile.gpa + ' GPA' : '',
    profile?.test_scores,
    profile?.intended_major ? 'Intended major: ' + profile.intended_major : '',
  ], ' · ');

  let text = str || '';
  // The athlete's phone goes under their name in the sign-off — on every
  // template, saved ones included, without anyone editing them. Only the last
  // {{your_name}} sitting alone on its own line (the signature), and only if
  // the template doesn't already place {{phone}} itself. A subject is one line,
  // so a subject that starts with the name ("{{your_name}} — Class of 2028")
  // is never a signature — it used to get the phone number glued on.
  if (profile?.phone && !text.includes('{{phone}}') && text.includes('\n')) {
    const at = text.lastIndexOf('{{your_name}}');
    const end = at + '{{your_name}}'.length;
    const startsLine = at === 0 || text[at - 1] === '\n';
    // A template like Jamario's "{{your_name}}{{profile_link}}" still counts:
    // the link is moved onto its own line below.
    const endsLine = end === text.length || text[end] === '\n' || text.startsWith('{{profile_link}}', end);
    if (at >= 0 && startsLine && endsLine) {
      text = `${text.slice(0, at)}{{your_name}}\n{{phone}}${text.slice(at + '{{your_name}}'.length)}`;
    }
  }

  return tidy(text
    // A link typed straight after other text ("{{your_name}}{{profile_link}}")
    // would run into it: "Jamario Schmeckpeperrecruitgrid.app/…". Coaches can't
    // click that. Give it its own line unless it follows a space or a label.
    .replace(/([^\s:(])\{\{profile_link\}\}/g, '$1\n{{profile_link}}')
    .replaceAll('{{coach_name}}', coach?.name || '')
    // A school with no named coach yet is "Coaching Staff" on the roster:
    // "Hi Coach," and never "Hi Coach Staff,".
    .replace(/ ?\{\{coach_last\}\}/g, (tag) => {
      const last = /^coach(ing)? staff$/i.test(String(coach?.name || '').trim()) ? '' : coachLastName(coach?.name);
      return last ? tag.replace('{{coach_last}}', () => last) : '';
    })
    .replaceAll('{{school}}', coach?.school || '')
    .replaceAll('{{sport}}', profile?.sport || coach?.sport || '')
    .replaceAll('{{your_name}}', profile?.name || '')
    .replaceAll('{{phone}}', profile?.phone || '')
    .replaceAll('{{grad_year}}', profile?.grad_year || '')
    .replaceAll('{{position}}', profile?.position || '')
    .replaceAll('{{height}}', profile?.height || '')
    .replaceAll('{{gpa}}', profile?.gpa || '')
    .replaceAll('{{ncaa_id}}', profile?.ncaa_id || '')
    .replaceAll('{{my_school}}', profile?.school || '')
    .replaceAll('{{profile_link}}', profile?.profile_link || '')
    .replaceAll('{{location}}', location)
    .replaceAll('{{club_team}}', profile?.club_team || '')
    .replaceAll('{{key_stats}}', profile?.key_stats || '')
    .replaceAll('{{jersey}}', profile?.jersey_number ? `#${String(profile.jersey_number).replace(/^#/, '')}` : '')
    .replaceAll('{{tagline}}', tagline)
    .replaceAll('{{vitals}}', vitals)
    .replaceAll('{{academics}}', academics)
    .replaceAll('{{schedule}}', scheduleLines(profile?.events))
    .replaceAll('{{stat_line}}', statLine(profile?.sport, profile?.stats)));
}
