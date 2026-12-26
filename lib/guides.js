// Recruiting resources — public, indexable guides at /resources (the section
// was first published at /guides; next.config.mjs redirects the old address).
//
// Written for parents and athletes searching a real question, and for
// RecruitGrid's own families (the account menu links here).
//
// House rules for what goes in a guide, same spirit as lib/newsletter-tips.js:
// - Craft over rules. How to write, what to send, when to follow up stays
//   true. Rules differ by sport, division and year; where one is unavoidable,
//   state only what we're sure of and point to the official source.
// - No invented numbers ("coaches get 1,000 emails a day"), no guarantees.
// - Name the athlete's own work, not a service doing it for them.
// - Every guide ends with the RecruitGrid step that matches it.
//
// Block types: p, list (items), example (title + text, rendered as a copyable
// email), note (a callout).

export const GUIDES = [
  {
    slug: 'how-to-email-a-college-coach',
    faqs: [
      { q: 'How long should an email to a college coach be?', a: 'Short enough to read on a phone between practices, roughly 150 words. Grad year, position, height, school and a film link in the first two lines, one sentence about why that program, and a question at the end.' },
      { q: 'Should the parent or the athlete send the email?', a: 'The athlete, in their own name, with replies going to an inbox they check. Draft it together if that helps, but coaches want to recruit the player, and an email from a parent\'s account reads as the parent running the process.' },
      { q: 'What do you do if a coach doesn\'t reply?', a: 'Assume they are busy rather than uninterested, and follow up in two to three weeks with something new: a new highlight, a schedule, a season update. Two or three follow-ups over a season is normal, not pushy.' },
    ],
    title: 'How to Email a College Coach (With an Example)',
    description:
      'What to put in the subject line and first two lines, the one personal sentence that gets read, when to follow up, and a sample email you can adapt.',
    updated: '2026-12-08',
    readMinutes: 6,
    shortAnswer:
      'Keep it short. Put your grad year, position, height, school and a film link in the first two lines. Add one real reason you like their program. Send it in your own name, then follow up every three to four weeks with something new.',
    sections: [
      {
        heading: 'Before you write: pick the right coach',
        blocks: [
          { type: 'p', text: 'Start with the coach most likely to read it. At larger programs that is often an assistant or recruiting coordinator; at smaller schools the head coach handles recruiting too. The athletics website’s staff directory lists every coach with an email address.' },
          { type: 'list', items: [
            'Write to one coach at each school, not the whole staff.',
            'Use the coach’s name: “Coach Reyes,” never “Dear Coach.”',
            'Send it in the athlete’s own name, with replies going to an inbox they actually check. Parents can help draft, but coaches want to hear from the player.',
          ] },
        ],
      },
      {
        heading: 'The subject line',
        blocks: [
          { type: 'p', text: 'A coach decides whether to open your email from the subject line alone, often on a phone. Make it the facts they sort by:' },
          { type: 'example', title: 'Subject line examples', text: '2028 PG · 6\'2" · Durango HS (Las Vegas, NV)\n2028 PG · 6\'2" | Coming to your October 10 camp\n2028 PG · 6\'2" | New film from this weekend' },
        ],
      },
      {
        heading: 'The first two lines do most of the work',
        blocks: [
          { type: 'p', text: 'Many coaches will read only the top of your email before deciding whether to watch film. So lead with who you are and the link, not a paragraph about how much you admire the program.' },
          { type: 'list', items: [
            'Grad year, position, height, high school and city.',
            'A link to your film or recruiting profile. A link, not an attachment. Attachments get filtered and take up space in their inbox.',
            'Your season stats and GPA on the next line, if you have them.',
          ] },
        ],
      },
      {
        heading: 'One personal line, or none',
        blocks: [
          { type: 'p', text: 'Add one sentence about why this program: a style of play that fits you, a major they offer, a game of theirs you watched. It is the line that shows you are not sending the same note to fifty schools.' },
          { type: 'note', text: 'If you don’t have a real reason yet, leave the line out. A blank says less than something generic like “I’ve always admired your program.”' },
          { type: 'tool', title: 'Stuck on this line?', text: 'In RecruitGrid, Help me write it turns a few of your own words, like close to home or my major, into up to three versions of this sentence. It only uses what you give it, and if there’s nothing real to say yet it asks you a question instead of making one up. On every plan.', link: 'Try it free', href: '/app' },
        ],
      },
      {
        heading: 'A sample email',
        blocks: [
          { type: 'example', title: 'Example', text: 'Subject: 2028 PG · 6\'2" · Durango HS (Las Vegas, NV)\n\nHi Coach Reyes,\n\n2028 PG · 6\'2" · Durango High School · Las Vegas, NV\nJunior season: 14.2 ppg, 5.1 apg · 3.4 GPA\nFilm and profile: recruitgrid.app/your-name\n\nI like how your guards push the pace in transition. That’s where I play best.\n\nI’d like to be on your list as I go through the process. I can send my fall league schedule if it helps to see me play in person.\n\nThanks for your time,\nYour Name\n(702) 555-0123' },
          { type: 'p', text: 'That is about 90 words. A coach can read it in the time it takes to decide whether to click the film, which is the whole point.' },
        ],
      },
      {
        heading: 'What to leave out',
        blocks: [
          { type: 'list', items: [
            'A long life story. Save it for when a coach asks.',
            'Every award since middle school. Pick the one or two that matter.',
            'Attachments, including your transcript. Offer to send it if they’re interested.',
            'The same email to the whole list with only the name changed. Coaches can tell.',
          ] },
        ],
      },
      {
        heading: 'After you send it',
        blocks: [
          { type: 'p', text: 'No reply to a first email is normal, and it is not a no. Coaches are busy, and at many levels there are dates before which a coach isn’t allowed to answer a recruit personally, though they can still read your email.' },
          { type: 'list', items: [
            'Follow up every three to four weeks, and only when there is something new: fresh film, updated stats, your season schedule, or a camp you’ll be at.',
            'Reply within a day or two when a coach does write back, even if the answer is “not right now.”',
            'If a school hasn’t answered after a few updates over several months, put more of your energy into the schools that are answering.',
          ] },
          { type: 'note', text: 'Contact rules differ by sport and division and change over time. Before relying on a date, check the NCAA Eligibility Center or ask the school’s compliance office.' },
        ],
      },
    ],
    sources: [
      { label: 'NCAA Eligibility Center', url: 'https://web3.ncaa.org/ecwr3/' },
    ],
    cta: {
      title: 'Write it in RecruitGrid, send it from your own email',
      text: 'Find the right coach at each school, get help with your why-this-school line and open the email in Gmail or your mail app, filled in and ready to send. You also see when a coach opens your profile. Free to start.',
      button: 'Start free',
      href: '/app',
    },
  },
  {
    slug: 'when-to-follow-up-with-college-basketball-coaches',
    // Web only: the Playbook PDF is a fixed 15-chapter file and this guide
    // isn't in it. The Playbook line on guide pages and the count on
    // /playbook skip guides marked this way so neither claims a chapter the
    // book doesn't have.
    notInPlaybook: true,
    faqs: [
      { q: 'Do college basketball coaches read emails during the season?', a: 'Yes. Staffs keep recruiting all season, but they reply less while they are coaching and traveling. Short updates with something new get read. Long emails and repeats tend to wait.' },
      { q: 'How often should you email a basketball coach during the season?', a: 'About once a month, and only when you have something new: game stats, a fresh clip or an upcoming schedule. Your own season gives you the reason to write.' },
      { q: 'When is the best time to email college basketball coaches?', a: 'In March or April, right after their season ends and they turn back to recruiting. After that, a week or two before every spring and summer club event you play in.' },
    ],
    title: 'When to Follow Up With College Basketball Coaches',
    description:
      'How to follow up with college basketball coaches during their season, why March and April are the best time for a full update and what to send before every club tournament.',
    updated: '2026-12-09',
    readMinutes: 5,
    shortAnswer:
      'During the season, send a short update about once a month, right after a strong game, with a fresh clip. When the college season ends in March or April, send a full update with your season stats, highlights and club schedule. Before every spring and summer tournament, email your schedule and jersey number a week or two ahead. If a coach replies, answer within a day, whatever the month.',
    sections: [
      {
        heading: 'In season, coaches still read email',
        blocks: [
          { type: 'p', text: 'From November into March, college basketball staffs are practicing, traveling and playing games every week, so replies slow down. Recruiting doesn’t stop, though. On most staffs an assistant coach handles much of the day-to-day recruiting and keeps reading. What changes is how much attention a long email gets. A short one with something new is what gets through.' },
          { type: 'list', items: [
            'One short update about once a month. More than that starts to look like noise.',
            'Send it within a day or two of a strong game, while the clip is fresh.',
            'Lead with the line that matters: points, assists or rebounds and who you played.',
            'Link a one to two minute clip from this season, not last year’s tape.',
            'List your next home games in case someone on the staff is in the area.',
          ] },
          { type: 'example', title: 'In-season update', text: 'Subject: 2028 PG · 6\'2" | 22 pts, 9 ast Friday + new clip\n\nCoach Reyes,\n\nQuick season update. Friday I had 22 points and 9 assists in our win over our league rival, and I’m averaging 15.8 points and 5.4 assists through 12 games.\n\nTwo-minute clip from this season: [link]\n\nOur next home games are January 16 and January 23 if anyone on your staff is in the area.\n\nThanks,\nYour Name\n2028 PG · Durango HS (Las Vegas, NV)' },
        ],
      },
      {
        heading: 'March and April: the best time for a full update',
        blocks: [
          { type: 'p', text: 'When their season ends, coaches turn back to recruiting. They know who is graduating, who is leaving and how many roster spots they need to fill. That makes late March and April the best time of year for a fuller email.' },
          { type: 'list', items: [
            'Your final season stats and your team’s record.',
            'A full-season highlight video, three to five minutes, best plays first.',
            'Your spring and summer club team, coach and event schedule.',
            'Your current GPA and any test scores.',
          ] },
          { type: 'note', text: 'Spring is also when college players enter the transfer portal, and some programs wait to see who they can add from it before finishing their high school class. If a coach says they’re waiting to see how the roster shakes out, that isn’t a no. Follow up in May.' },
        ],
      },
      {
        heading: 'Spring and summer: send your schedule before every event',
        blocks: [
          { type: 'p', text: 'Club season is when most college basketball coaches see high school players in person. Division I coaches can only attend events on certain dates, so those weekends draw a crowd. A coach can only come watch you if they know where you’ll be.' },
          { type: 'list', items: [
            'Email a week or two before each tournament.',
            'Include the event name and city, your club team and your jersey number.',
            'Add your pool play times or a link to the bracket.',
            'Add one line on what’s new since your last email.',
          ] },
          { type: 'example', title: 'Before a tournament', text: 'Subject: 2028 PG · 6\'2" | Playing in Las Vegas this weekend, #3\n\nCoach Reyes,\n\nI’ll be in Las Vegas this weekend with [Club Team] 17U, wearing #3. Our pool play games are Friday at 4:00 and Saturday at 9:00 and 2:00. Bracket: [link]\n\nNew since my last email: I finished the high school season at 16.1 points a game and made all-league. Full-season highlights: [link]\n\nHope to see you there.\nYour Name' },
        ],
      },
      {
        heading: 'The year at a glance',
        blocks: [
          { type: 'list', items: [
            'November to February, both seasons running: a short update about once a month, right after a strong game.',
            'March and April, their season ends: a full update with stats, highlights and your club schedule.',
            'April to July, club season: your schedule a week or two before every event.',
            'August to October, before the seasons start: what you did this summer, your camp and visit plans and your upcoming season schedule.',
          ] },
        ],
      },
      {
        heading: 'Once a coach replies, the calendar stops mattering',
        blocks: [
          { type: 'p', text: 'Everything above is about coaches who haven’t written back yet. When one does, answer within a day, whatever the month. Then keep that coach updated more often than the rest of your list: new film, a big game, a change in your schedule.' },
          { type: 'tool', title: 'Not hearing back as a younger player?', text: 'You can email a coach at any age. In Division I and II, NCAA rules control when a coach is allowed to reply personally, so silence early on is often the calendar, not a verdict.', link: 'When coaches can contact you', href: '/resources/when-can-college-coaches-contact-you' },
        ],
      },
    ],
    sources: [
      { label: 'NCAA Recruiting (rules, periods and recruiting calendars)', url: 'https://www.ncaa.org/eligibility-center/recruiting/' },
    ],
    cta: {
      title: 'Keep every coach on schedule in RecruitGrid',
      text: 'Your coach list shows when you last wrote to each school and reminds you when a follow-up is due. Help me write it turns a few of your own words into the update, and you’ll know when a coach opens your profile.',
      button: 'Start free',
      href: '/app',
    },
  },
  {
    slug: 'when-can-college-coaches-contact-you',
    faqs: [
      { q: 'Can you email a college coach as a freshman?', a: 'Yes. The rules restrict when coaches may contact athletes, not when athletes may contact coaches. An email sent at any age is allowed: a coach may simply not be permitted to reply yet.' },
      { q: 'Why would a coach not reply to a younger athlete?', a: 'In several Division I and II sports, staff cannot respond personally until a set date, usually in the athlete\'s sophomore or junior year. Silence at that stage is usually the calendar, not a verdict.' },
      { q: 'Do Division III and NAIA have the same contact rules?', a: 'No. Division III and the NAIA are far less restricted, which is why younger athletes often hear back from those coaches first.' },
    ],
    title: 'When Can College Coaches Contact You?',
    description:
      'How contact rules work in Division I, II and III, NAIA and junior college, what contact, evaluation, quiet and dead periods mean, and why you can email a coach at any age.',
    updated: '2026-09-15',
    readMinutes: 7,
    shortAnswer:
      'You can email a college coach at any age. What the rules limit is when a coach can reach out to you. For most Division I and II sports, calls, texts and emails from coaches can start on June 15 after your sophomore year. Some sports, like football, have their own dates. Division III, NAIA and junior college coaches have far fewer limits. Your sport’s official NCAA recruiting calendar has the exact dates.',
    sections: [
      {
        heading: 'The rules are about coaches, not you',
        blocks: [
          { type: 'p', text: 'NCAA recruiting rules control when a college coach may call, text, message or meet with a prospect. They don’t stop an athlete or a parent from reaching out. Emailing a coach as a freshman is allowed, and it’s how many athletes get on a list early.' },
          { type: 'p', text: 'Before a coach is allowed to reply personally, they can usually still read your email, watch your film and, in many sports, send general materials like camp information or a recruiting questionnaire. So a camp flyer back instead of a personal answer isn’t a brush-off. It may be all the coach is allowed to send yet.' },
        ],
      },
      {
        heading: 'Division by division',
        blocks: [
          { type: 'list', items: [
            'Division I: for most sports, coaches can begin calling, texting, emailing and messaging on June 15 after sophomore year. Football, basketball and a handful of other sports have their own calendars, and some dates are later.',
            'Division II: communication generally opens June 15 after sophomore year as well. The NCAA publishes one Division II recruiting guide and calendar covering all sports.',
            'Division III: far fewer restrictions on when coaches can contact you. D3 schools don’t offer athletics scholarships, but many offer academic and need-based aid.',
            'NAIA: coaches generally aren’t limited on when they can reach out.',
            'Junior college (NJCAA and others): contact is generally open as well, which is one reason junior college coaches often recruit late in the process.',
          ] },
          { type: 'note', text: 'Rules change, and conferences and schools can add their own. Treat the dates above as a starting point and confirm yours on your sport’s official calendar or with the school’s athletics compliance office.' },
        ],
      },
      {
        heading: 'Contact, evaluation, quiet and dead periods',
        blocks: [
          { type: 'p', text: 'Once communication is allowed, recruiting calendars divide the year into periods that control in-person recruiting. In the NCAA’s own terms:' },
          { type: 'list', items: [
            'Contact period: a coach may meet you or your parents face to face, watch you compete, visit your high school, and write or call.',
            'Evaluation period: a coach may watch you compete and visit your high school, and write or call, but no off-campus face-to-face contact.',
            'Quiet period: no off-campus face-to-face contact, no watching you compete or visiting your school. Coaches may still write or call.',
            'Dead period: no face-to-face contact at all, and no watching you compete. Coaches may still write or call.',
          ] },
          { type: 'p', text: 'This is why a coach may be at your tournament but only nod hello. During an evaluation period they’re allowed to watch you, not to talk with you there.' },
        ],
      },
      {
        heading: 'Signing dates for 2026–27',
        blocks: [
          { type: 'p', text: 'These are the first dates a high school senior can sign a Division I or II athletics aid agreement this year, as published by the NCAA:' },
          { type: 'list', items: [
            'Division I basketball: early period November 11–18, 2026; regular period opens April 14, 2027.',
            'Division I football: early period December 2–4, 2026; regular period opens February 3, 2027.',
            'All other Division I and II sports: November 11, 2026.',
          ] },
          { type: 'p', text: 'Once you sign, coaches at other schools that offer athletics scholarships have to stop recruiting you. A verbal commitment, by contrast, isn’t binding on you or the school.' },
        ],
      },
      {
        heading: 'What to do at each stage',
        blocks: [
          { type: 'list', items: [
            'Freshman and sophomore year: email coaches at schools you’re interested in, fill out their questionnaires, go to camps, and keep your grades up. Don’t read silence as a no.',
            'June 15 after sophomore year: make sure every coach on your list has your current email, phone number and film. This is when many can start writing back.',
            'Junior year: the busiest stretch for most Division I and II recruiting. Keep coaches updated with your schedule and new film, and answer anyone who writes within a day or two.',
            'Any time: register with the NCAA Eligibility Center if Division I or II is a possibility. The NCAA notes that coaches can see whether you’ve registered.',
          ] },
        ],
      },
    ],
    sources: [
      { label: 'NCAA Recruiting (rules, periods and recruiting calendars)', url: 'https://www.ncaa.org/eligibility-center/recruiting/' },
      { label: 'NCAA Eligibility Center', url: 'https://web3.ncaa.org/ecwr3/' },
    ],
    cta: {
      title: 'Stay on top of it in RecruitGrid',
      text: 'A monthly checklist for your graduation year tells you what to do and when, and you’ll know the moment a coach opens your profile.',
      button: 'Start free',
      href: '/app',
    },
  },
  {
    slug: 'd1-d2-d3-naia-juco-differences',
    faqs: [
      { q: 'Which levels can offer athletic scholarships?', a: 'Division I, Division II, the NAIA and junior colleges can. Division III cannot offer athletic money at all, though academic and need-based aid at those schools is often substantial.' },
      { q: 'Is Division III worse than Division II?', a: 'Not as a playing experience. Good Division III programs beat Division II teams regularly. The difference is how the money works and how much time the sport takes.' },
      { q: 'Who do you register with to be eligible?', a: 'Division I and II use the NCAA Eligibility Center, the NAIA has its own eligibility centre, and junior colleges set their own standards. Division III has no central registration.' },
    ],
    title: 'D1, D2, D3, NAIA or JUCO: What’s the Difference?',
    description:
      'How the college levels compare on scholarships, eligibility and the path to playing, and why most recruiting lists should include more than one of them.',
    updated: '2026-12-23',
    readMinutes: 7,
    shortAnswer:
      'Division I and II and the NAIA can offer athletic scholarships; Division III can’t, but offers academic and need-based aid. Junior colleges are two-year schools where many athletes play, grow and then transfer. There are good players and good programs at every level: the right fit is where you’ll play, afford it and earn a degree.',
    sections: [
      {
        heading: 'The levels at a glance',
        blocks: [
          { type: 'list', items: [
            'NCAA Division I: 363 schools. The biggest athletic budgets and most scholarships, and the most competition for them. Most, but not all, Division I programs offer athletic scholarships.',
            'NCAA Division II: 305 schools. Athletic scholarships, usually partial, often combined with academic aid. Many D2 players could compete at lower D1 programs.',
            'NCAA Division III: 422 schools. No athletic scholarships, but many offer strong academic and need-based aid. Academics come first, and seasons are shorter.',
            'NAIA: about 250 schools in the U.S. and Canada. A separate association from the NCAA with its own rules; schools can offer athletic scholarships, full or partial.',
            'Junior college (JUCO): two-year colleges. NJCAA Division I schools can offer full athletic scholarships, Division II partial ones covering costs like tuition and books, and Division III none. California community colleges, in their own association, don’t offer athletic scholarships.',
          ] },
          { type: 'note', text: 'School counts are from the NCAA’s member directory for 2026–27 and the NAIA’s own figure. Individual programs vary: a scholarship at one D2 school may look nothing like another’s.' },
        ],
      },
      {
        heading: '“Full ride” is rarer than you think',
        blocks: [
          { type: 'p', text: 'Outside a few sports, most athletic scholarships are partial, and coaches split them across a roster. The NCAA itself notes that only a small percentage of high school athletes receive athletic scholarships.' },
          { type: 'p', text: 'What matters is the final cost after all aid. A Division III school with a large academic scholarship can cost less than a Division I school with a partial athletic one. Ask every school for the total cost after aid, in writing, and compare those numbers, not the word “scholarship.”' },
        ],
      },
      {
        heading: 'Eligibility: who you register with',
        blocks: [
          { type: 'list', items: [
            'Division I and II: register with the NCAA Eligibility Center. Recruits generally need an Academic and Athletics Certification account, which checks your core courses and grades.',
            'Division III: no NCAA certification is required to play, though schools set their own admission standards.',
            'NAIA: register with the NAIA Eligibility Center (PlayNAIA).',
            'Junior college: eligibility is generally handled through the college itself. No national certification before you enroll.',
          ] },
          { type: 'p', text: 'If Division I or II is a possibility, start your NCAA account early and plan your high school classes around the core courses it requires.' },
          { type: 'p', text: 'Division I and II also have a time limit. If you first enroll full time in fall 2027 or later, you have up to five years to compete. The five years start when you enroll full time at any college, including a junior college, or at the start of the school year after you turn 19, whichever comes first. The NAIA and Division III have their own rules.' },
        ],
      },
      {
        heading: 'Why junior college isn’t a step down',
        blocks: [
          { type: 'p', text: 'Junior college is a real route, not a consolation prize. Athletes choose it to get more playing time, to raise grades before a four-year school, to grow physically, or to save money on the first two years of a degree. Coaches at four-year schools recruit junior college players every year, and junior college coaches often recruit late, after many four-year rosters are set.' },
        ],
      },
      {
        heading: 'How to use all of this',
        blocks: [
          { type: 'list', items: [
            'Build a list across levels. A good mix is a few “dream” schools, a larger group where you’d realistically play, and a few sure things.',
            'Let coaches tell you your level. Replies and interest from a level are better evidence than any ranking.',
            'Visit if you can, and ask current players how much they actually play and how the team balances school.',
            'Compare offers on total cost, playing time and the degree you want, not just the division name.',
          ] },
        ],
      },
    ],
    sources: [
      { label: 'NCAA: Age-based eligibility rules for Division I and II', url: 'https://www.ncaa.org/eligibility-center/division-i-and-division-ii-age-based-eligibility-rules/' },
      { label: 'NCAA Recruiting and scholarships', url: 'https://www.ncaa.org/eligibility-center/recruiting/' },
      { label: 'NCAA Eligibility Center', url: 'https://web3.ncaa.org/ecwr3/' },
      { label: 'NAIA Eligibility Center (PlayNAIA)', url: 'https://www.playnaia.org/' },
      { label: 'NJCAA', url: 'https://www.njcaa.org/' },
    ],
    cta: {
      title: 'Build a list across every level',
      text: 'RecruitGrid’s College Finder covers Division I through junior college, sorts your schools into Dream, Target and Safety, and links straight to each school’s coaching staff.',
      button: 'Start free',
      href: '/app',
    },
  },
  {
    slug: 'winter-recruiting-camps',
    faqs: [
      { q: 'Are winter prospect camps worth going to?', a: 'For baseball, softball and football, often yes. Winter camps are smaller than summer ones, so a coach has time to actually watch you. For a sport in the middle of its high school season, like basketball, your games are the better use of a January weekend.' },
      { q: 'What is a football junior day?', a: 'A campus visit a college runs in January or February for players in the class they are starting to evaluate. It usually includes a facilities tour, time with position coaches and sometimes a workout. They are often free or close to it, which makes a nearby one hard to beat.' },
      { q: 'Should you go to a winter camp at a school that has never replied to you?', a: 'Email first and go second. A camp where the staff know your name is an audition; one where they do not is a weekend indoors with strangers. One short email two or three weeks before you register changes which of those you get.' },
    ],
    title: 'Winter Recruiting Camps: Which Ones Are Worth It',
    description:
      'What actually runs between December and February by sport, why smaller winter camps can beat big summer ones, what a football junior day is and how to pick one worth the drive.',
    updated: '2026-10-23',
    readMinutes: 8,
    shortAnswer:
      'Baseball and softball run real prospect camps from December through February, and football runs junior days in January and February. Winter camps are smaller than summer ones, so coaches see more of you. Email the coach before you register, and pick a school close enough to drive to that is already answering you.',
    sections: [
      {
        heading: 'Winter is a different season for every sport',
        blocks: [
          { type: 'p', text: 'There is no single answer to whether winter camps are worth it, because winter means something different depending on what your athlete plays.' },
          { type: 'list', items: [
            'Baseball and softball: this is a real camp season. Colleges run prospect and ID camps indoors from December through February, and next year’s roster is still being built.',
            'Football: junior days, mostly January and February. Campus visits for the class a staff is beginning to evaluate, usually cheap or free.',
            'Basketball: high school season is on and college staffs are coaching their own. Winter camps are scarce by design, and that is not a gap you need to fill.',
            'Volleyball, soccer and track: a few winter ID clinics exist, but the main camp season is summer. Indoor track athletes are competing, not camping.',
          ] },
        ],
      },
      {
        heading: 'The quiet advantage: winter camps are small',
        blocks: [
          { type: 'p', text: 'A summer camp at a well-known program can draw a crowd, and being one of a few hundred athletes on a field is not the same as being seen. The same school’s December camp is usually a fraction of the size.' },
          { type: 'p', text: 'That changes what the day is. In a small session a coach has time to watch you through a whole drill, correct something and watch you do it again. That is evaluation. A big summer camp is often closer to a tryout you pay for.' },
          { type: 'note', text: 'If you can only afford one camp this year, a small winter camp at a school that is already talking to you will usually do more than a large summer one at a school that is not.' },
        ],
      },
      {
        heading: 'Football junior days are the winter event to watch',
        blocks: [
          { type: 'p', text: 'Junior days land in January and February, after signing season and before spring practice, which is exactly when a staff turns its attention to the next class. Many are free, most are local to the school’s region and they often include time with the coach who recruits your position.' },
          { type: 'p', text: 'Dates are published late, frequently in December and January, only a few weeks ahead. Checking the football page of the schools on your list every couple of weeks through the winter is worth more than any search you can run in October.' },
        ],
      },
      {
        heading: 'Email before you register, not after',
        blocks: [
          { type: 'p', text: 'This is the step that decides whether the money was worth spending, and it takes ten minutes. Two or three weeks before you register, write to the coach who recruits your position or region. Tell them you are planning to come, and include your film link, grad year and position.' },
          { type: 'example', title: 'Short note before a winter camp', text: 'Coach Alvarez,\n\nI’m planning to register for your December prospect camp. I’m a 2028 catcher at Silverado High School in Las Vegas, 5\'11", and here’s my film: [link]\n\nI wanted to let you know I’ll be there so you can look for me. Anything specific you’d like to see from a catcher that day?\n\nThanks,\nJordan Reyes' },
          { type: 'p', text: 'Even with no reply, your name is in front of them before you arrive. With a reply, you have a coach expecting you and something to follow up about afterwards.' },
        ],
      },
      {
        heading: 'Pick for proximity, not prestige',
        blocks: [
          { type: 'p', text: 'Winter travel is expensive and the weather is a coin flip. A school two hours away that has been answering your emails is worth more than a flight to a big name that has not.' },
          { type: 'list', items: [
            'Start with schools already on your list that have replied to something.',
            'Then schools within driving distance at the division your athlete realistically fits.',
            'Treat a camp at a program that has never responded as a long shot, and price it accordingly.',
            'Check what the day actually includes before paying: a session with position coaches is different from a group workout.',
          ] },
        ],
      },
      {
        heading: 'For an in-season sport, winter is about your games',
        blocks: [
          { type: 'p', text: 'If your athlete is in the middle of their season, the recruiting work in winter is not a camp. It is making sure the coaches on your list know when and where you play, and that there is current film from this season to watch.' },
          { type: 'p', text: 'When coaches may watch in person, and when they may contact you, differs by sport and by division, and the rules change. Check what applies to your athlete on the NCAA’s own recruiting pages rather than taking a date from a message board.' },
        ],
      },
      {
        heading: 'Follow up within a few days',
        blocks: [
          { type: 'p', text: 'Write to the coach two or three days after the camp. Thank them, mention one specific thing from the day (a drill, something they corrected, a conversation) and include your film and your upcoming schedule.' },
          { type: 'p', text: 'A camp you attended and never followed up on is a weekend you paid for and threw away. The follow-up is the part that turns a day on a field into a coach who remembers your name in April.' },
        ],
      },
    ],
    sources: [
      { label: 'NCAA Recruiting', url: 'https://www.ncaa.org/eligibility-center/recruiting/' },
    ],
    cta: {
      title: 'See which winter camps are at your schools',
      text: 'RecruitGrid lists verified camps by sport and state with dates, cost and a registration link, keeps your coach emails in one place and reminds you a week before a camp you signed up for.',
      button: 'Start free',
      href: '/app',
    },
  },
  {
    slug: 'winter-break-recruiting-reset',
    // Seasonal, Dec 2026. Not in the printed Playbook; ships with a one-page
    // printable checklist (public/winter-break-recruiting-reset.pdf, source in
    // ~/Desktop/recruitgrid-graphics/.build/winter-reset-checklist.html).
    notInPlaybook: true,
    faqs: [
      { q: 'What should a high school athlete do for recruiting over winter break?', a: 'Six things: refresh your film, reset your list of schools, fill out the recruiting questionnaires, email the coaches on your list, check your grades and core courses, and put your spring and summer events and camps on one calendar.' },
      { q: 'Can a freshman or sophomore email college coaches?', a: 'Yes. In most Division I sports, coaches cannot send recruiting emails until June 15 after sophomore year, but nothing stops an athlete from writing to them first. The coach can read it, and the email is waiting in their inbox when the date arrives.' },
      { q: 'When do NCAA Division I core course grades lock?', a: 'Ten of the 16 core courses, seven of them in English, math or science, must be finished before the start of senior year, and once senior year begins those ten can no longer be retaken to raise the grade. Check the details for your athlete with your school counselor and the NCAA Eligibility Center.' },
    ],
    title: 'Winter Break Recruiting Reset: A Checklist for Every Sport',
    description:
      'Six things to do over winter break to get recruiting back on track: film, your list of schools, questionnaires, coach emails, grades and your spring calendar. Includes a free printable checklist.',
    updated: '2026-12-10',
    readMinutes: 6,
    shortAnswer:
      'Use the break to refresh your film, reset your list to 8 to 10 schools across every level, fill out each school’s recruiting questionnaire, email the coaches before spring, check your grades and core courses, and map your spring and summer events. Juniors aiming for Division I should look at their core courses now, because those grades lock when senior year starts.',
    sections: [
      {
        heading: 'Print the checklist first',
        blocks: [
          { type: 'p', text: 'The six steps below fit on one page. Print it, tick things off as you go and leave it somewhere the whole family can see it.' },
          { type: 'download', title: 'Winter Break Recruiting Reset checklist', text: 'One page, printable, every sport and every grade.', href: '/winter-break-recruiting-reset.pdf', link: 'Download the checklist (PDF)' },
        ],
      },
      {
        heading: '1. Refresh your film',
        blocks: [
          { type: 'p', text: 'Coaches decide quickly whether to keep watching, so the newest and best clips belong at the front.' },
          { type: 'list', items: [
            'Add your newest clips from this season or your club season.',
            'Put your best play first.',
            'Show your name, grad year, position and jersey number on the first frame, so a coach knows who to watch.',
          ] },
        ],
      },
      {
        heading: '2. Reset your list',
        blocks: [
          { type: 'p', text: 'Aim for 8 to 10 schools: a couple of dream schools, several realistic targets and a few you are confident about. If every school on the list is a reach, the list needs work more than the email does.' },
          { type: 'p', text: 'Look at every level before you cross any off: Division I, Division II, Division III, NAIA and junior college. All five are college athletics, and the right fit is often not where a family first looked.' },
        ],
      },
      {
        heading: '3. Fill out the recruiting questionnaires',
        blocks: [
          { type: 'p', text: 'Most college programs have a recruiting questionnaire on their athletics site. It puts your name, grades, contact details and schedule in front of the staff in the format they already use.' },
          { type: 'p', text: 'Do them in one sitting, one per school on your list, with your grades, test scores and event schedule open in another tab.' },
          { type: 'tool', title: 'Find the forms', text: 'RecruitGrid links the recruiting questionnaire for thousands of college programs by sport and school.', href: '/questionnaires', link: 'Find your questionnaires' },
        ],
      },
      {
        heading: '4. Email coaches before spring',
        blocks: [
          { type: 'p', text: 'A short email does more than a long one. Cover three things:' },
          { type: 'list', items: [
            'Who you are: grad year, position and team.',
            'One real reason you picked their school.',
            'Your film link and your next events, so they know where to see you.',
          ] },
          { type: 'note', text: 'In most Division I sports, coaches cannot send recruiting emails until June 15 after sophomore year. You can still email them, and they can read it.' },
        ],
      },
      {
        heading: '5. Check your grades',
        blocks: [
          { type: 'p', text: 'Juniors aiming for Division I: 10 of your 16 core courses must be finished before senior year starts, and 7 of those 10 must be English, math or science. Once senior year starts, those ten grades are locked, so if one needs fixing, talk to your counselor now.' },
          { type: 'p', text: 'Aiming for Division I or II? Register with the NCAA Eligibility Center. For Division III, a free Profile Page there is enough. NAIA schools use their own eligibility center at playnaia.org.' },
        ],
      },
      {
        heading: '6. Map your spring and summer',
        blocks: [
          { type: 'list', items: [
            'Put every tournament, showcase and club event on one calendar, so you can tell coaches where you will be.',
            'Pick 2 or 3 camps at schools already on your list.',
          ] },
          { type: 'p', text: 'A camp where the coach already knows your name beats a big one where nobody does. Email before you register, and follow up a few days after.' },
        ],
      },
    ],
    sources: [
      { label: 'NCAA Division I eligibility', url: 'https://www.ncaa.org/eligibility-center/initial-eligibility-requirements/division-i/' },
      { label: 'NCAA Division III eligibility', url: 'https://www.ncaa.org/eligibility-center/initial-eligibility-requirements/division-iii/' },
      { label: 'NAIA Eligibility Center', url: 'https://play.mynaia.org/high-schools/' },
    ],
    cta: {
      title: 'Do the whole reset in one place',
      text: 'RecruitGrid keeps your list of schools, coach emails, questionnaires and camps together, and tells you when a coach opens your profile.',
      button: 'Start free',
      href: '/app',
    },
  },
  {
    slug: 'are-prospect-camps-worth-it',
    faqs: [
      { q: 'Does a camp invitation mean a college is recruiting you?', a: 'Usually not. Most invitations go to every name in a program\'s database. An invitation that mentions where they saw you play is a different thing entirely.' },
      { q: 'When is a prospect camp worth the money?', a: 'When coaches from schools on your realistic list will be there, the group is small enough to be seen, and you email the staff beforehand to say you are coming.' },
      { q: 'What should you do after a camp?', a: 'Email the coaches who ran your group within a few days, mention something specific from the day, and attach film. The follow-up is worth more than the camp.' },
    ],
    title: 'Are Prospect Camps and Showcases Worth It?',
    description:
      'The difference between a college’s own prospect camp and a showcase, what a camp “invite” really means, what to ask before you pay, and how to follow up so the day counts.',
    updated: '2026-09-15',
    readMinutes: 7,
    shortAnswer:
      'A camp is worth it when coaches from schools on your realistic list will be there to watch you, and you follow up afterward. A college’s own prospect camp puts you in front of that school’s staff. A showcase is only worth the money if it names the programs attending and they fit your level. An emailed invitation alone doesn’t mean a school is recruiting you.',
    sections: [
      {
        heading: 'Prospect camp or showcase?',
        blocks: [
          { type: 'list', items: [
            'A college prospect or elite camp is run by one school’s coaching staff, usually on its campus. You’re coached and watched by the people who decide that program’s recruiting: the most direct exposure a camp can give you to a single school.',
            'A showcase is run by an events company, with coaches from several programs invited to attend. It can put you in front of many schools in one day, but only the schools that actually show up, and only if they recruit at your level.',
          ] },
          { type: 'note', text: 'RecruitGrid only lists a showcase when its own page names the programs attending, so you can check the schools before you pay.' },
        ],
      },
      {
        heading: 'What an “invite” really means',
        blocks: [
          { type: 'p', text: 'NCAA rules generally require a college’s camps to be open to anyone who registers, within limits like age, grade and space. Many schools email camp information to every prospect in their database, and camps help fund programs.' },
          { type: 'p', text: 'So an email inviting you to camp is a good sign you’re in their system, not proof you’re a priority. A coach who has actually watched you usually says so specifically: where they saw you, and what they liked.' },
        ],
      },
      {
        heading: 'When a camp is worth it',
        blocks: [
          { type: 'list', items: [
            'The school is on your list, and at a level where you could realistically play.',
            'The coaches who recruit your position will be working it, not only current players or volunteers.',
            'The group is small enough to be seen. A limit on the number of campers is a good sign.',
            'The total cost (registration, travel, a hotel, time off) makes sense for what you’d get.',
            'You’ve already emailed the coach, so they know who you are before you walk in.',
          ] },
        ],
      },
      {
        heading: 'Ask before you pay',
        blocks: [
          { type: 'p', text: 'A short email to the coach a few weeks before can save you a wasted trip:' },
          { type: 'example', title: 'Before-camp email', text: 'Hi Coach Reyes,\n\nI’m a 2028 point guard at [High School] in [City, State] and I’m planning to attend your October 10 camp. My film and profile: [link]\n\nAre you evaluating 2028 guards at this camp? I’d like to make sure it’s a good fit before registering.\n\nThanks,\n[Your Name]' },
          { type: 'p', text: 'A specific answer, “yes, we’re looking at 2028 guards, come introduce yourself”, tells you far more than the camp flyer. No answer is useful information too.' },
          { type: 'list', items: [
            'Read the refund policy before paying. Many events keep part of the fee or only give credit toward another event if you cancel.',
            'For a showcase, ask which coaches are confirmed, and whether any recruit your position and graduation year.',
          ] },
        ],
      },
      {
        heading: 'Make the day count',
        blocks: [
          { type: 'list', items: [
            'Bring energy for the whole session. Coaches notice effort, communication and how you respond to coaching as much as highlights.',
            'Introduce yourself to the coach if the setting allows it, and thank them at the end.',
            'Write down one specific thing a coach said to you or a drill you did well. You’ll use it in your follow-up.',
          ] },
        ],
      },
      {
        heading: 'Follow up within a few days',
        blocks: [
          { type: 'p', text: 'The follow-up is where most athletes let a good camp go to waste. Within two or three days, email the coach: thank them, mention one specific moment from the day, and include your film link and upcoming schedule.' },
          { type: 'p', text: 'If a coach says “stay in touch” or “come back next year,” set a reminder for that date. Months go by fast, and the families who remember are the ones coaches hear from.' },
        ],
      },
    ],
    sources: [
      { label: 'NCAA Recruiting', url: 'https://www.ncaa.org/eligibility-center/recruiting/' },
    ],
    cta: {
      title: 'Find camps where your schools will be',
      text: 'RecruitGrid shows the camps and showcases at the schools already on your list, has templates for before and after camp, and reminds you on the day a coach’s next step is due.',
      button: 'Start free',
      href: '/app',
    },
  },
  {
    slug: 'recruiting-timeline-by-grade',
    faqs: [
      { q: 'When should recruiting start?', a: 'Grades and core courses from the first day of ninth grade, because they decide eligibility later. Serious outreach usually begins in sophomore year, though there is no wrong time to start.' },
      { q: 'Is junior year too late to start?', a: 'No. Division II, Division III, NAIA and junior college coaches recruit later and keep recruiting through senior year, and many rosters are still being filled in the spring.' },
      { q: 'What matters most in senior year?', a: 'Applying to the schools talking to you, filing financial aid forms on time, keeping your transcript clean, and continuing to email coaches at levels that recruit late.' },
    ],
    title: 'Your Recruiting Timeline, Grade by Grade',
    description:
      'What to do in each year of high school, from choosing the right classes as a freshman to comparing offers as a senior, so nothing important arrives too late.',
    updated: '2026-12-23',
    readMinutes: 8,
    shortAnswer:
      'Freshman year: grades, the right classes, film and a first list of schools. Sophomore year: start emailing coaches and register with the NCAA Eligibility Center if Division I or II is possible. Junior year: the busiest stretch: updates, questionnaires, camps and visits. Senior year: narrow your list, apply, file the FAFSA and decide. Every level recruits on its own clock, so keep Division II, III, NAIA and junior college schools on your list the whole way.',
    sections: [
      {
        heading: 'Before high school',
        blocks: [
          { type: 'list', items: [
            'Treat grades as part of your game. Colleges see every high school grade, starting freshman year.',
            'Save game clips as you go. A folder of clips now makes a highlight video easy later.',
            'Play at the highest level you can. Club, travel and AAU teams are where you find out where you stand.',
          ] },
        ],
      },
      {
        heading: 'Freshman year',
        blocks: [
          { type: 'list', items: [
            'Ask your counselor which classes count as NCAA core courses. Division I requires 16 of them; picking the right classes now is free, fixing it senior year is not.',
            'Put 10 schools on a list across three groups: a few dream schools, more where you’d realistically play, and a few sure things.',
            'Save film from every game.',
            'Fill out recruiting questionnaires for schools on your list. Any age is fine, and it puts you in their system.',
            'In spring, look for a summer camp at a school on your list.',
          ] },
        ],
      },
      {
        heading: 'Sophomore year',
        blocks: [
          { type: 'list', items: [
            'Start a free NCAA Eligibility Center profile if Division I or II is a possibility.',
            'Grow your list to about 20 schools across all levels.',
            'Email an introduction to the schools where you’d realistically play, with your film link. Coaches may not be allowed to reply personally yet, but they can read it.',
            'Send a short update with new film during your season.',
            'Plan two or three summer camps where schools on your list will be.',
          ] },
          { type: 'note', text: 'June 15 after sophomore year is when coaches in most Division I and II sports can begin calling, texting and emailing you. Make sure every coach on your list has your current email, phone number and film before then. Some sports, like football, have later dates.' },
        ],
      },
      {
        heading: 'Junior year',
        blocks: [
          { type: 'list', items: [
            'Fall: email every coach on your list a junior-year update: grades, schedule and newest film. Submit a questionnaire for every school that has one.',
            'Send your season schedule so coaches can come watch you play.',
            'Winter: keep the coaches who answer close with short updates every few weeks, and let replies tell you your level.',
            'Spring: plan summer camps and showcases where your schools will be, and upgrade to an NCAA Certification Account if Division I or II schools are interested. It’s needed before an official visit or a scholarship offer from those divisions.',
            'Ask the coaches you talk to most for a call or a campus visit.',
            'Summer: tell coaches where you’ll play before each event, and email every coach you met within a few days after.',
            'Ask your counselor to send your transcript through junior year to the Eligibility Center once grades post.',
          ] },
        ],
      },
      {
        heading: 'Senior year',
        blocks: [
          { type: 'list', items: [
            'Fall: focus on the schools that are talking to you, and apply for admission. Athletes still have to be admitted. Ask each coach about deadlines.',
            'File the FAFSA. It opens around October 1, and some aid is first come, first served.',
            'Register with the NAIA Eligibility Center if NAIA schools are on your list.',
            'November: many Division I and II programs sign their class when signing periods open. Ask each coach talking to you about their timeline.',
            'Keep emailing Division II, III, NAIA and junior college coaches. Many recruit well into spring.',
            'Winter: send senior-season film. If a scholarship isn’t there at a school you love, ask about walk-on spots.',
            'Spring: compare offers on total cost after aid, playing time and the degree you want. Check deposit deadlines. Many are May 1.',
            'Send a courtesy note to every school you’re not choosing. Coaches remember, and they move between schools.',
            'Summer: make sure your final transcript and proof of graduation reach the NCAA or NAIA Eligibility Center.',
          ] },
        ],
      },
      {
        heading: 'Still looking after graduation?',
        blocks: [
          { type: 'p', text: 'Junior college and a prep or post-graduate year are real routes. Junior college coaches can contact you at any time and often fill rosters late, and many four-year coaches recruit players after a year or two of development. Keep your film and profile current.' },
          { type: 'note', text: 'Check your age before you choose a post-graduate or gap year. For athletes who start college in fall 2027 or later, the five years to compete in Division I or II begin when you enroll full time or at the start of the school year after you turn 19, whichever comes first. If you turn 19 before September 1 of that extra year, it can use up one of the five.' },
        ],
      },
    ],
    sources: [
      { label: 'NCAA: Age-based eligibility rules for Division I and II', url: 'https://www.ncaa.org/eligibility-center/division-i-and-division-ii-age-based-eligibility-rules/' },
      { label: 'NCAA Eligibility Center', url: 'https://web3.ncaa.org/ecwr3/' },
      { label: 'NCAA Recruiting', url: 'https://www.ncaa.org/eligibility-center/recruiting/' },
      { label: 'NAIA Eligibility Center (PlayNAIA)', url: 'https://www.playnaia.org/' },
      { label: 'FAFSA (studentaid.gov)', url: 'https://studentaid.gov/h/apply-for-aid/fafsa' },
    ],
    cta: {
      title: 'Get this as a checklist every month',
      text: 'Add your graduation year in RecruitGrid and you’ll see what to do this month on your roster, ticking itself as you go, plus an optional Sunday update for a parent.',
      button: 'Start free',
      href: '/app',
    },
  },
  {
    slug: 'recruiting-questionnaires',
    faqs: [
      { q: 'Does filling out a questionnaire mean you are being recruited?', a: 'No. It puts your information in a program\'s database, which is where recruiting starts rather than proof of it. It is still worth doing, and it is free.' },
      { q: 'How many questionnaires should you fill out?', a: 'One for every school you would genuinely attend. Ten to twenty is a normal number, and it is worth keeping a record of which ones you have sent.' },
      { q: 'Should you use the athlete\'s email or a parent\'s?', a: 'The athlete\'s. Everything that follows (camp invitations, replies, newsletters) goes to whatever address is typed into the form.' },
    ],
    title: 'Recruiting Questionnaires: What They Are and Why to Fill Them Out',
    description:
      'What a college recruiting questionnaire is, why it’s one of the easiest ways onto a coach’s radar, what to have ready before you start, and what to do after you hit submit.',
    updated: '2026-09-15',
    readMinutes: 5,
    shortAnswer:
      'A recruiting questionnaire is a form on a college’s athletics website that puts your information into that program’s recruiting database. It’s free, takes a few minutes, and you can fill it out at any age. Do one for every school on your list, then email the coach to say you did.',
    sections: [
      {
        heading: 'What a questionnaire is',
        blocks: [
          { type: 'p', text: 'Most college athletic programs have a prospective student-athlete form, usually called a recruiting or prospect questionnaire, on their athletics website, often on the team’s page. It asks for your contact details, school, graduation year, position, measurements, academics, schedule and coaches.' },
          { type: 'p', text: 'What you submit goes into the software that coaching staff use to track recruits. That’s how a school can send you camp information or add you to a list for its sport and graduation year.' },
        ],
      },
      {
        heading: 'Why it’s worth ten minutes',
        blocks: [
          { type: 'list', items: [
            'It puts you in the program’s own system, where coaches look when they’re building a class.',
            'You can do it before coaches are allowed to contact you. An athlete filling out a questionnaire is not something the recruiting rules limit.',
            'It shows interest in that specific school, something a coach can see.',
            'Many programs send camp dates and news to the prospects in their database, so you hear about opportunities first.',
          ] },
          { type: 'note', text: 'A questionnaire gets you on the radar; it doesn’t replace an email. Coaches receive a lot of them, so pair each one with a short personal note.' },
        ],
      },
      {
        heading: 'Have this ready before you start',
        blocks: [
          { type: 'list', items: [
            'An email address you check and a phone number.',
            'Your high school’s name, address and your graduation year.',
            'Position, height, weight and any testing or key stats.',
            'GPA, test scores and intended major, if you know them.',
            'NCAA Eligibility Center ID (or NAIA ID), if you have one.',
            'High school and club coach names, emails and phone numbers.',
            'A film or recruiting profile link, and your upcoming schedule.',
            'A parent or guardian’s contact information.',
          ] },
          { type: 'p', text: 'Keep it in one place and every form after the first takes a few minutes. Use exactly the same details on each one so schools can match you up.' },
        ],
      },
      {
        heading: 'Make sure it’s the real form',
        blocks: [
          { type: 'p', text: 'Look for the questionnaire on the college’s own athletics website, for your sport. Some links found online lead to third-party recruiting sites that ask you to create a profile or pay. That isn’t the school’s form. If a page asks for a credit card, it isn’t a college questionnaire.' },
          { type: 'list', items: [
            'Check that the form is for your sport, and for men’s or women’s where it matters. Some schools use one form for every sport with a dropdown to choose yours.',
            'Fill in every field you can. A half-empty form is easy to skip.',
            'Update it, or send the coach new information, when your grades, stats or schedule change.',
          ] },
        ],
      },
      {
        heading: 'After you submit',
        blocks: [
          { type: 'p', text: 'Email the coach who recruits your position the same day or the next. Keep it short:' },
          { type: 'example', title: 'After-questionnaire email', text: 'Hi Coach Reyes,\n\nI just filled out your recruiting questionnaire and wanted to introduce myself.\n\n[Grad year] [position] · [height] · [High School], [City, State]\nFilm and profile: [link]\n\n[One real reason your program interests me.]\n\nI’d like to be on your list as I go through the process.\n\nThanks for your time,\n[Your Name]' },
          { type: 'p', text: 'Then keep track of which schools you’ve done. It’s easy to lose count across twenty schools, and to wonder later whether a school has your information.' },
        ],
      },
    ],
    sources: [
      { label: 'NCAA Recruiting', url: 'https://www.ncaa.org/eligibility-center/recruiting/' },
    ],
    cta: {
      title: 'Find the right form faster',
      text: 'RecruitGrid’s questionnaire finder links each school’s form for your sport, copies your answers so every form takes minutes, and tracks which schools you’ve submitted, with an email template for right after.',
      button: 'Find questionnaires',
      href: '/questionnaires',
    },
  },
  {
    slug: 'ncaa-core-courses',
    faqs: [
      { q: 'How many NCAA core courses do you need?', a: 'Sixteen for both Division I and Division II, in set subject areas, with a qualifying core-course GPA and a final transcript sent to the Eligibility Center.' },
      { q: 'What is the 10/7 rule?', a: 'A Division I requirement that ten of the sixteen core courses, including seven in English, maths and science, are finished before the start of senior year. Grades in those ten are locked once the seventh semester begins.' },
      { q: 'Do Division III and NAIA use core courses?', a: 'No. Division III sets admission and eligibility standards school by school, and the NAIA has its own requirements through its eligibility centre.' },
    ],
    title: 'What Classes Do You Need? NCAA Core Courses Explained',
    description:
      'The 16 NCAA-approved core courses, the subjects they have to cover, the 10/7 rule, the GPA you need for Division I and II, and what Division III, NAIA and junior colleges require instead.',
    updated: '2026-09-15',
    readMinutes: 7,
    shortAnswer:
      'For Division I and II you need 16 NCAA-approved core courses in set subjects, a core-course GPA of at least 2.3 (D1) or 2.2 (D2), and a final transcript with proof of graduation. Division I adds the 10/7 rule: 10 of the 16, including 7 in English, math or science, must be finished before senior year. Not every class at your school counts, so check your school’s NCAA-approved course list with your counselor early.',
    sections: [
      {
        heading: 'What a “core course” is',
        blocks: [
          { type: 'p', text: 'A core course is an academic class your high school has had approved by the NCAA: the courses that count toward eligibility. Every high school has its own NCAA-approved course list, and a class that is not on it does not count, whatever grade you get.' },
          { type: 'p', text: 'Your NCAA core-course GPA is calculated only from those approved courses. It is not the GPA on your report card, and it can come out higher or lower than the one your school shows.' },
          { type: 'note', text: 'Ask your counselor for your school’s NCAA-approved course list before you pick next year’s classes. Fixing a schedule as a freshman or sophomore is easy; finding a gap as a senior often isn’t.' },
        ],
      },
      {
        heading: 'Division I: 16 core courses',
        blocks: [
          { type: 'list', items: [
            'English: 4 years',
            'Math (Algebra I or higher): 3 years',
            'Science: 2 years',
            'Extra English, math or science: 1 year',
            'Social science: 2 years',
            'Extra core courses (world language, comparative religion or philosophy among them): 4 years',
          ] },
          { type: 'p', text: 'Division I also requires a core-course GPA of at least 2.3, a final transcript with proof of graduation, and certification by the NCAA Eligibility Center before you can practice, compete or receive athletics aid as a freshman.' },
        ],
      },
      {
        heading: 'The 10/7 rule (Division I only)',
        blocks: [
          { type: 'p', text: 'Timing counts as much as the total. Ten of your 16 core courses, seven of them in English, math or science, must be complete before the start of your seventh semester, which is the start of senior year.' },
          { type: 'p', text: 'In practice the work has to be spread across freshman, sophomore and junior years. You cannot save core courses for senior year and catch up.' },
          { type: 'note', text: 'Division I students who graduate on time may be able to use one additional NCAA-approved core course within a year after graduation, before enrolling full time in college.' },
        ],
      },
      {
        heading: 'Division II: 16 core courses, different spread',
        blocks: [
          { type: 'list', items: [
            'English: 3 years',
            'Math (Algebra I or higher): 2 years',
            'Science: 2 years',
            'Extra English, math or science: 3 years',
            'Social science: 2 years',
            'Extra core courses (world language, comparative religion or philosophy among them): 4 years',
          ] },
          { type: 'p', text: 'Division II requires a core-course GPA of at least 2.2 and a final transcript with proof of graduation. There is no 10/7 rule in Division II.' },
        ],
      },
      {
        heading: 'Division III, NAIA and junior college',
        blocks: [
          { type: 'list', items: [
            'Division III: schools set their own admissions and academic standards. There is no NCAA core-course requirement. Register with the Eligibility Center for an NCAA ID (a free Profile page) and ask each school what it expects.',
            'NAIA: an entering freshman is eligible with a final high school GPA of at least 2.3. Below that, you need two of these three: a 2.0 GPA, graduating in the top half of your class, or an 18 ACT / 970 SAT. Register at the NAIA Eligibility Center.',
            'Junior college: standards are set by the NJCAA or your state’s system and by the college itself, and are generally the most flexible. Ask the college directly, and if you plan to transfer to a four-year school later, ask what credits will transfer before you enroll.',
          ] },
        ],
      },
      {
        heading: 'What to do, by year',
        blocks: [
          { type: 'list', items: [
            'Freshman year: get your school’s NCAA-approved course list and plan four years of classes against it with your counselor.',
            'Sophomore year: create an NCAA Eligibility Center account, and check that you’re on pace for the 10/7 rule if Division I is possible.',
            'Junior year: recheck the count before you choose senior classes, and ask your counselor to upload your transcript once junior grades post.',
            'Senior year: keep your grades up (eligibility is decided on the final transcript) and have your counselor send that transcript with proof of graduation.',
          ] },
          { type: 'p', text: 'If a course was not approved, or a grade pulls the core GPA below the line, there are usually options, but only with time left to use them. That is the whole reason to check early.' },
        ],
      },
      {
        heading: 'Where these numbers come from',
        blocks: [
          { type: 'p', text: 'Everything above is taken from the NCAA Eligibility Center’s own Division I, II and III pages and the NAIA’s freshman eligibility rules, checked on September 15, 2026. Standards change, and rules differ for international students. Confirm with the official pages below and your counselor before making a decision.' },
        ],
      },
    ],
    sources: [
      { label: 'NCAA Division I initial eligibility requirements', url: 'https://www.ncaa.org/eligibility-center/initial-eligibility-requirements/division-i/' },
      { label: 'NCAA Division II initial eligibility requirements', url: 'https://www.ncaa.org/eligibility-center/initial-eligibility-requirements/division-ii/' },
      { label: 'NCAA Division III initial eligibility requirements', url: 'https://www.ncaa.org/eligibility-center/initial-eligibility-requirements/division-iii/' },
      { label: 'NCAA Eligibility Center (register)', url: 'https://web3.ncaa.org/ecwr3/' },
      { label: 'NAIA freshman eligibility basics', url: 'https://interpretations.naia.org/basics-of-freshman-eligibility/' },
      { label: 'NAIA Eligibility Center (PlayNAIA)', url: 'https://www.playnaia.org/' },
    ],
    cta: {
      title: 'Keep the academic steps on your list',
      text: 'RecruitGrid’s monthly checklist reminds you to check core courses with your counselor, register with the Eligibility Center and send transcripts. In the year each one matters.',
      button: 'Start free',
      href: '/app',
    },
  },
  {
    slug: 'highlight-video-coaches-watch',
    faqs: [
      { q: 'How long should a highlight video be?', a: 'Two to four minutes. Coaches often decide within the first thirty seconds, so the best five or six plays belong at the front rather than saved for the end.' },
      { q: 'Do coaches want full game film as well?', a: 'Yes, once they are interested. Highlights get you watched; full games show how you play when nothing is happening, which is what actually gets evaluated.' },
      { q: 'How do coaches know which player is you?', a: 'You tell them in every clip: an arrow, a circle or a spotlight at the start of the play, and a title card with your name, grad year, position and school.' },
    ],
    title: 'How to Make a Highlight Video College Coaches Actually Watch',
    description:
      'How long it should be, what goes in the first 30 seconds, how to show who you are in every clip, what to leave out, and when to send full game film instead.',
    updated: '2026-09-17',
    readMinutes: 6,
    shortAnswer:
      'Keep it to two to four minutes, put your best five or six plays first, and make it obvious in every clip which player is you. Coaches often decide in the first 30 seconds whether to keep watching, so the opening matters more than the length. Have full game film ready for when a coach asks.',
    sections: [
      {
        heading: 'Start with who you are',
        blocks: [
          { type: 'p', text: 'Open with a simple title card for three to five seconds: name, graduation year, position, height, high school and club team, jersey number, and an email or phone number. No music intro, no slow-motion montage.' },
          { type: 'p', text: 'Then go straight to basketball, soccer, softball, whatever the sport. Every second before the first play is a second a coach might close the video.' },
        ],
      },
      {
        heading: 'The first 30 seconds decide it',
        blocks: [
          { type: 'list', items: [
            'Put your five or six best plays first, not in the order they happened.',
            'Lead with what a coach at your position wants to see: a guard creating and finishing, a pitcher’s velocity and command, a defender winning one-on-one.',
            'Show the whole play, from a second or two before your action to just after it. A coach wants to see how you read the situation, not only the finish.',
          ] },
        ],
      },
      {
        heading: 'Make it easy to find you',
        blocks: [
          { type: 'list', items: [
            'Before each clip, mark yourself: a circle or arrow for a second, or freeze the first frame. Coaches will not guess which jersey is yours.',
            'Use your jersey number and color in the title card, so a coach can follow you if the marker is missed.',
            'Film from high and wide when you can, so the whole play is visible.',
          ] },
        ],
      },
      {
        heading: 'Length and what to leave out',
        blocks: [
          { type: 'list', items: [
            'Two to four minutes is plenty. A longer video usually means weaker plays mixed in with strong ones.',
            'Skip loud music with lyrics. Many coaches watch with the sound off, and some find it distracting.',
            'Leave out plays where you are not doing much, repeated clips of the same move, and anything from years ago unless it is your only film.',
            'Include a few plays that show more than scoring: defense, effort, communication, what you do off the ball.',
          ] },
        ],
      },
      {
        heading: 'Full game film',
        blocks: [
          { type: 'p', text: 'A highlight video gets a coach interested; full game film is how they evaluate. Keep two or three recent full games uploaded and ready, and when a coach asks for more, send them the same day.' },
          { type: 'p', text: 'Update your highlights during and after each season. New film is also the best reason to send a coach a short update email.' },
        ],
      },
      {
        heading: 'Where to put it',
        blocks: [
          { type: 'p', text: 'Upload to Hudl or YouTube (unlisted is fine), and put the link in the first lines of every email and on your recruiting profile. Test the link from a phone that isn’t signed in to anything: a private video is a dead end for a coach.' },
        ],
      },
    ],
    sources: [],
    cta: {
      title: 'Put your film where coaches will see it',
      text: 'Add your Hudl or YouTube link to your RecruitGrid profile, and every email you send includes it, with an alert when a coach opens it.',
      button: 'Start free',
      href: '/app',
    },
  },
  {
    slug: 'college-coach-phone-call-questions',
    faqs: [
      { q: 'Should the athlete or the parent answer the call?', a: 'The athlete. A parent can be in the room and can join at the end, but a coach is calling to hear how the player talks, thinks and answers.' },
      { q: 'What questions should you ask a college coach?', a: 'Ask about your role and the players they are recruiting at your position, what a normal week looks like in and out of season, and what the school costs after aid.' },
      { q: 'What happens after the call?', a: 'Send a short thank-you the same day, answer anything you promised to send, and write down what was said. In three months those details are what make the next conversation easy.' },
    ],
    title: 'What to Say When a College Coach Calls, and What to Ask',
    description:
      'How to handle the first call with a college coach, how to talk about yourself, and the questions worth asking about playing time, the roster, academics and cost.',
    updated: '2026-09-17',
    readMinutes: 7,
    shortAnswer:
      'Answer yourself, be ready to talk about your season and your goals, and ask real questions. Coaches expect them, and they tell you whether a program fits. Keep a short list of questions on your phone, take notes after every call, and send a thank-you the same day.',
    sections: [
      {
        heading: 'Before the phone rings',
        blocks: [
          { type: 'list', items: [
            'Save the coaches on your list in your contacts, so you recognize the call and answer it.',
            'Know a few things about each program: last season’s record, the conference, the head coach’s name, and a major you might study there.',
            'Have your season stats, grades and upcoming schedule where you can see them.',
            'The athlete takes the call, not a parent. Coaches want to hear how you communicate.',
          ] },
        ],
      },
      {
        heading: 'On the call',
        blocks: [
          { type: 'list', items: [
            'Find a quiet place, say thank you, and let the coach lead at first.',
            'When asked about yourself, be specific: your position, what you do well, what you are working on, and your goals in college: on the court or field and in the classroom.',
            'It’s fine to say “I don’t know yet” about a major or a decision date. It’s not fine to sound uninterested.',
          ] },
        ],
      },
      {
        heading: 'Questions to ask about the program',
        blocks: [
          { type: 'list', items: [
            'How do you see me fitting into your program: what position and role?',
            'How many players at my position are you recruiting in my class?',
            'What does a typical week look like in season and out of season?',
            'How do players earn playing time as freshmen?',
            'What is your style of play, and why do you think my game fits it?',
          ] },
        ],
      },
      {
        heading: 'Questions about school, life and cost',
        blocks: [
          { type: 'list', items: [
            'How do athletes on the team balance classes with practice and travel? Are there majors that don’t work with the schedule?',
            'What academic support is there for athletes?',
            'Is there athletic aid available for my position, and how do academic and need-based aid work alongside it at your school?',
            'What should I do next: a visit, a camp, a questionnaire, more film?',
          ] },
          { type: 'note', text: 'Asking about money is normal and expected. Coaches would rather you ask than be surprised later.' },
        ],
      },
      {
        heading: 'After the call',
        blocks: [
          { type: 'list', items: [
            'Write down what you learned while it’s fresh: names, what they asked for, any dates.',
            'Send a short thank-you email the same day, mentioning one thing from the conversation.',
            'Do what they asked for, and set a reminder if they said to follow up at a certain time.',
          ] },
        ],
      },
    ],
    sources: [
      { label: 'NCAA Recruiting (contact rules)', url: 'https://www.ncaa.org/eligibility-center/recruiting/' },
    ],
    cta: {
      title: 'Keep every conversation on track',
      text: 'RecruitGrid keeps notes on each coach, has a thank-you template for right after a call, and reminds you on the day a coach’s next step is due.',
      button: 'Start free',
      href: '/app',
    },
  },
  {
    slug: 'parents-role-in-recruiting',
    faqs: [
      { q: 'What should a parent do in the recruiting process?', a: 'The organising: deadlines, film logistics, travel, money questions and keeping track of who has been contacted, while the athlete does the talking and the emailing.' },
      { q: 'Do coaches mind talking to parents?', a: 'Not at all, about the right things: cost, academics, safety, travel. What costs opportunities is a parent answering questions asked of the athlete.' },
      { q: 'What is the most common parent mistake?', a: 'Sending the emails themselves. Coaches notice immediately, and it raises the one question they cannot ask out loud, whether the athlete wants this.' },
    ],
    title: 'The Parent’s Role in College Recruiting: What Helps and What Hurts',
    description:
      'How parents can help without taking over: what coaches want from families, where parents make the biggest difference, and the mistakes that cost athletes opportunities.',
    updated: '2026-09-17',
    readMinutes: 6,
    shortAnswer:
      'Coaches want to recruit the athlete, not the parent. The biggest help a parent gives is behind the scenes: organizing, keeping deadlines, handling the money questions and asking honest questions at home, while the athlete does the emailing, the calls and the talking.',
    sections: [
      {
        heading: 'What coaches notice',
        blocks: [
          { type: 'p', text: 'College coaches recruit a person they will coach for four years. How an athlete communicates, and how the family behaves, is part of what they evaluate. Coaches watch sidelines and stands at games and camps, and many say a difficult parent can end their interest in a player they otherwise like.' },
        ],
      },
      {
        heading: 'Where parents help most',
        blocks: [
          { type: 'list', items: [
            'Organizing: a shared list of schools, deadlines, camp dates and who has been contacted.',
            'Keeping momentum: a weekly check-in on what was sent, who replied and what is due.',
            'Honest conversations at home about level, distance, cost and what matters beyond sports.',
            'Money: understanding financial aid, the FAFSA and what each school will really cost.',
            'Visits: coming along, asking your own questions, and watching how the program treats families.',
            'Film: helping record games and keeping the video organized.',
          ] },
        ],
      },
      {
        heading: 'What to let the athlete do',
        blocks: [
          { type: 'list', items: [
            'Send the emails, from the athlete’s own address. Draft them together if that helps.',
            'Take coach calls and answer texts.',
            'Talk first during visits and meetings. Parents can add questions after.',
            'Make the final decision, with your guidance.',
          ] },
        ],
      },
      {
        heading: 'Mistakes that cost opportunities',
        blocks: [
          { type: 'list', items: [
            'Writing to coaches as the parent, or answering questions meant for the athlete.',
            'Criticizing coaches, officials or teammates in the stands or on social media.',
            'Overselling ability. Coaches evaluate for themselves; exaggeration hurts trust.',
            'Aiming only at dream schools. A list with realistic and sure-thing schools keeps options open.',
            'Leaving money questions until an offer arrives.',
          ] },
        ],
      },
      {
        heading: 'Questions worth asking coaches as a parent',
        blocks: [
          { type: 'list', items: [
            'What does support for athletes look like: academics, health, time management?',
            'What is the total cost of attendance, and what aid is typical for athletes in this program?',
            'How do you communicate with families, and who do we contact with questions?',
          ] },
        ],
      },
    ],
    sources: [],
    cta: {
      title: 'Stay in the loop without taking over',
      text: 'With a RecruitGrid account, the athlete does the outreach and a parent can get a short Sunday update: coaches contacted, who opened the profile, and what’s coming up.',
      button: 'Start free',
      href: '/app',
    },
  },
  {
    slug: 'social-media-college-coaches',
    faqs: [
      { q: 'Do college coaches really check social media?', a: 'Assume every coach recruiting you will look. It costs them two minutes, and it is the cheapest character reference available to them.' },
      { q: 'What on social media costs an athlete an offer?', a: 'Anything a coach would have to explain to an athletic director: fights, slurs, drink and drugs, running down teammates or officials, and arguing in comments.' },
      { q: 'What should an athlete post instead?', a: 'A clear photo, a bio with grad year, position, school and film link, and the ordinary things: workouts, team wins, academic news. It does not need to be a highlight reel.' },
    ],
    title: 'What College Coaches Look at on Your Social Media',
    description:
      'Why coaches check recruits’ social media, what helps and what hurts, a clean-up checklist, and how to use your accounts to share film and updates.',
    updated: '2026-09-17',
    readMinutes: 5,
    shortAnswer:
      'Assume every coach recruiting you will look. Remove anything you wouldn’t want a coach, teacher or employer to see, keep a clear photo and bio, and use your accounts to share film, stats, schedules and the teams you play for.',
    sections: [
      {
        heading: 'Why coaches look',
        blocks: [
          { type: 'p', text: 'Social media is a quick look at character: how you talk about teammates, coaches and opponents, how you handle losses, and what you post and share. Coaches are adding someone to a team and a campus, and many say what they find online has changed their interest in a recruit. In both directions.' },
        ],
      },
      {
        heading: 'What hurts',
        blocks: [
          { type: 'list', items: [
            'Profanity, sexual content, drugs or alcohol, and photos with them in the background.',
            'Complaining about coaches, teammates, officials or teachers.',
            'Harassing or mocking anyone, including in comments and reposts.',
            'Anything illegal or dangerous, including “jokes.”',
          ] },
          { type: 'note', text: 'Reposts, likes and comments count. So does a private account that a friend screenshots.' },
        ],
      },
      {
        heading: 'What helps',
        blocks: [
          { type: 'list', items: [
            'A clear photo and a bio with your sport, position, graduation year, school and club team.',
            'Short highlight clips and a link to your full highlight video.',
            'Schedules and tournament dates, so coaches know where to see you.',
            'Academic achievements, community service and team moments.',
            'Tagging your high school or club team, and following programs you are genuinely interested in.',
          ] },
        ],
      },
      {
        heading: 'A clean-up checklist',
        blocks: [
          { type: 'list', items: [
            'Scroll back through at least two years of posts, stories highlights and tagged photos.',
            'Check likes, reposts and comments, not only your own posts.',
            'Change a handle that you wouldn’t say out loud to a coach.',
            'Search your full name to see what comes up.',
            'Ask a coach or counselor to take a quick honest look.',
          ] },
        ],
      },
      {
        heading: 'Messages from coaches',
        blocks: [
          { type: 'p', text: 'Many coaches reach out through direct messages. Check your message requests folder, answer promptly and politely, and move the conversation to email or a call when it gets serious. Be careful with accounts that claim to be coaches but aren’t from an official program. Look for a verified school account or confirm through the athletics website.' },
        ],
      },
    ],
    sources: [
      { label: 'NCAA Recruiting (contact rules)', url: 'https://www.ncaa.org/eligibility-center/recruiting/' },
    ],
    cta: {
      title: 'Send coaches to one clean page',
      text: 'A RecruitGrid profile puts your film, stats and grades on one page to link from your bio, hidden from Google, and you’ll know when a coach opens it.',
      button: 'Start free',
      href: '/app',
    },
  },
  {
    slug: 'college-coach-messaged-you-on-x',
    // Written after the Playbook; not one of its chapters.
    notInPlaybook: true,
    faqs: [
      { q: 'A college coach messaged me on X. What do I say back?', a: 'Reply the same day if you can. Thank them, answer what they asked and give your cell number, your email and your film link, so they have every way to reach you in one message.' },
      { q: 'A coach left me on Seen. Did they lose interest?', a: 'Not necessarily. Coaches read messages from many recruits at once and often answer in batches or by phone. Wait a few days, then send one email to that coach with your film and number, instead of another message.' },
      { q: 'Should I send a coach more than one message on X?', a: 'One reply, then move to email. Several messages in a row with no answer reads as impatient, and an email keeps a record you, your parents and the coach can all find again.' },
    ],
    title: 'A College Coach Messaged You on X. Here’s How to Reply.',
    description:
      'What to say when a college coach messages you on X, what their message usually means, what to do when you’re left on Seen, when to follow up, what to say after a call or an offer and how to message a coach first.',
    updated: '2026-12-13',
    readMinutes: 7,
    shortAnswer:
      'Reply the same day with a thank-you, your cell number, your email and your film link. If you’re left on Seen, don’t send message after message. Wait a few days, then send one short email to that coach and copy the recruiting coordinator.',
    sections: [
      {
        heading: 'First, make sure it’s really a coach',
        blocks: [
          { type: 'p', text: 'Check that the account belongs to a real coach at a real program. The school’s athletics website has a staff directory with every coach’s name and title, and most coaches link their X account from their staff bio or post about their program.' },
          { type: 'note', text: 'A real coach will never ask you to pay to be recruited or ask for passwords. If a message asks for money, a fee or anything that feels off, show a parent or your high school coach before you reply.' },
        ],
      },
      {
        heading: 'Reply the same day',
        blocks: [
          { type: 'p', text: 'Answer what they asked, then give them every way to reach you in one message. Keep it short, use “Coach” and their last name, and write it the way you’d talk to a teacher you respect.' },
          { type: 'example', title: 'When a coach asks for your number', text: 'Thank you Coach Reyes, I appreciate you reaching out! My cell is (555) 555-0123 and my email is jordan@example.com. Here is my full film and profile: [link]. Looking forward to talking with you.' },
          { type: 'example', title: 'When a coach says they like your film', text: 'Thank you Coach Reyes! That means a lot. I’d love to learn more about your program. Here is my full film and transcript info: [link]. What would you like to see from me next?' },
        ],
      },
      {
        heading: 'What a coach’s message usually means',
        blocks: [
          { type: 'list', items: [
            'Asking for your number usually means they want to talk. That’s real interest. Answer fast.',
            'Asking you to fill out a questionnaire means they want you in their recruiting database. Do it that day and tell them when it’s done.',
            'A follow or a like is an early look. It’s a good reason to send that coach a short email with your film.',
            'An invitation to a camp or visit is worth a reply even if you can’t go. Thank them and ask about other dates.',
          ] },
        ],
      },
      {
        heading: 'When you’re left on Seen',
        blocks: [
          { type: 'p', text: 'It’s hard to watch “Seen” sit there. But coaches read messages from many recruits at once, travel a lot and often answer in batches or with a phone call. Silence for a few days doesn’t mean they lost interest.' },
          { type: 'list', items: [
            'Don’t send another message right away, and never more than one follow-up message.',
            'After three or four days, send one short email to that coach. Copy the recruiting coordinator or head coach from the staff directory.',
            'Remind them they reached out on X, repeat your number and link your film.',
            'Then wait about a week. If you still hear nothing, send one more update with something new: a new clip, grades, a camp you’re attending.',
          ] },
          { type: 'example', title: 'The email after you’re left on Seen', text: 'Subject: 2027 OL · 6\'3" 285 · Following up from X\n\nHi Coach Reyes,\n\nThank you for reaching out to me on X last week. I wanted to make sure you have everything in one place.\n\nCell: (555) 555-0123\nFilm and profile: [link]\n\nI’m very interested in your program and would love to talk whenever works for you. Is there anything else you need from me?\n\nThank you,\nJordan Lee\nCentral High School, Class of 2027' },
        ],
      },
      {
        heading: 'A simple follow-up timeline',
        blocks: [
          { type: 'list', items: [
            'Day 0: a coach messages you. Reply the same day.',
            'Day 3 or 4: if you’re left on Seen, send one email instead of another message.',
            'About a week later: still quiet? One update with something new.',
            'Every 3 or 4 weeks after that: real news, like a new clip, grades or a camp. Two or three follow-ups over a season is normal, not pushy.',
          ] },
        ],
      },
      {
        heading: 'Move it to email and the phone',
        blocks: [
          { type: 'p', text: 'X is a great way for a coach to start a conversation, but messages get buried fast. Email keeps everything in one place you, your parents and the coach can find again, and a phone call is where real recruiting conversations happen. Once a coach reaches out on X, the goal is to get to one of those.' },
        ],
      },
      {
        heading: 'After the call',
        blocks: [
          { type: 'p', text: 'Send a thank-you message the same day, then a short email with what you talked about: any dates they mentioned, what they asked you to send and your next step. Coaches talk to a lot of recruits, and a clear recap helps them remember you.' },
        ],
      },
      {
        heading: 'If a coach makes you an offer',
        blocks: [
          { type: 'p', text: 'Thank them and tell them you’re excited, but you don’t have to answer on the spot. Ask about visiting campus, then talk it over with your family before you say yes or no.' },
          { type: 'example', title: 'Replying to an offer', text: 'Thank you so much, Coach Reyes! I’m really excited and grateful for the offer. I’d love to visit campus and meet the team. What dates work best for you?' },
        ],
      },
      {
        heading: 'Messaging a coach first',
        blocks: [
          { type: 'p', text: 'You don’t have to wait for a coach to find you. Follow the coach and the program, then send one short message: who you are, one real reason you like their program and your film link. Some coaches only take messages from accounts they follow back, so if you can’t message them, send an email instead.' },
          { type: 'example', title: 'Your first message', text: 'Hi Coach Reyes, I’m Jordan Lee, a 2027 OL at Central High School (Mobile, AL). I loved how your line played against Westfield this fall. Here is my film and profile: [link]. Thank you for your time!' },
        ],
      },
      {
        heading: 'What not to do',
        blocks: [
          { type: 'list', items: [
            'Several messages in a row before the coach answers.',
            'Slang, all caps or a one-word reply.',
            'Messaging every coach on a staff the same day. Pick the one who reached out.',
            'Ignoring message requests. Check your requests folder every few days, because a coach you don’t follow lands there.',
          ] },
        ],
      },
    ],
    sources: [
      { label: 'NCAA Recruiting (contact rules)', url: 'https://www.ncaa.org/eligibility-center/recruiting/' },
    ],
    cta: {
      title: 'Keep every coach in one place',
      text: 'Add the school to your RecruitGrid list, mark the coach contacted and the follow-up email is already drafted with your film and profile link.',
      button: 'Start free',
      href: '/app',
    },
  },
  {
    slug: 'how-much-are-athletic-scholarships',
    faqs: [
      { q: 'Do most college athletes get a full ride?', a: 'No. Outside a handful of sports at the top of Division I, most athletic aid is partial, and many athletes combine it with academic and need-based money.' },
      { q: 'Can Division III schools offer athletic money?', a: 'No, but the academic and need-based aid can be large enough that a Division III school costs a family less than a partial scholarship elsewhere.' },
      { q: 'How should families compare offers?', a: 'On what you would actually pay after all aid, for all four years, not on the percentage of a scholarship. Ask each school for the net cost in writing.' },
    ],
    title: 'How Much Are Athletic Scholarships Really Worth?',
    description:
      'Full versus partial scholarships, what changed in Division I in 2025, why Division III and academic aid can cost less than an offer elsewhere, and how to compare real costs between schools.',
    updated: '2026-09-17',
    readMinutes: 7,
    shortAnswer:
      'Outside a few sports at the top of Division I, most athletic aid is partial: a share of the cost, not all of it. Division III schools offer no athletic scholarships but can offer academic and need-based aid. The number that matters is what a school will actually cost your family after all aid, so compare net cost, not the word “scholarship.”',
    sections: [
      {
        heading: 'Full and partial scholarships',
        blocks: [
          { type: 'p', text: 'A full athletic scholarship covers tuition, fees, room, board and books. Many athletes receive a partial scholarship instead: a coach divides a limited budget across a roster, so an award might cover a quarter or half of the cost, and it can change from year to year.' },
          { type: 'p', text: 'Always ask exactly what an award covers, for how many years, and what happens to it if you are injured or the coach leaves. Get it in writing.' },
        ],
      },
      {
        heading: 'What changed in Division I in 2025',
        blocks: [
          { type: 'p', text: 'After the House settlement, the NCAA removed sport-specific scholarship limits in Division I from July 1, 2025. Schools in the settlement’s conferences, and others that opted in, now have roster limits instead, and can choose to offer scholarships to any or all athletes on that roster.' },
          { type: 'p', text: 'That can mean more scholarships in some programs, but it is each school’s choice, and roster spots are now limited. Ask each Division I program how it handles scholarships and roster spots in your sport.' },
        ],
      },
      {
        heading: 'Division II, NAIA and junior college',
        blocks: [
          { type: 'p', text: 'Division II and NAIA programs can offer athletic scholarships, and awards are commonly partial and combined with academic or need-based aid. Junior college rules depend on the association and division, for example, NJCAA Division III programs and California community colleges do not offer athletic scholarships. Ask each college what it can offer.' },
        ],
      },
      {
        heading: 'Division III: no athletic scholarships, but not necessarily more expensive',
        blocks: [
          { type: 'p', text: 'Division III schools do not offer athletic scholarships. Many do offer merit scholarships and need-based grants, and some private schools with high sticker prices end up costing less than a public school’s partial athletic offer. Strong grades widen these options.' },
        ],
      },
      {
        heading: 'How to compare what schools will really cost',
        blocks: [
          { type: 'list', items: [
            'File the FAFSA every year from senior year. Many schools also use the CSS Profile.',
            'Use each college’s Net Price Calculator. Every college that takes federal aid is required to have one on its website.',
            'Look up average net price by family income on the College Scorecard.',
            'Compare offers on total cost after all aid, over four years, not on the size of the athletic award.',
            'Ask whether academic aid can be combined with athletic aid; policies differ by school and division.',
          ] },
        ],
      },
    ],
    sources: [
      { label: 'NCAA: Division I roster limit changes (2025)', url: 'https://www.ncaa.org/news/2025/6/23/media-center-di-board-of-directors-formally-adopts-changes-to-roster-limits.aspx' },
      { label: 'NCAA Division III: no athletics scholarships', url: 'https://www.ncaa.org/eligibility-center/initial-eligibility-requirements/division-iii/' },
      { label: 'College Scorecard', url: 'https://collegescorecard.ed.gov/' },
      { label: 'FAFSA (studentaid.gov)', url: 'https://studentaid.gov/h/apply-for-aid/fafsa' },
    ],
    cta: {
      title: 'Build a list you can afford',
      text: 'RecruitGrid keeps your schools in Dream, Target and Safety lanes across every level, so the best offer isn’t the only one you have.',
      button: 'Start free',
      href: '/app',
    },
  },
  {
    slug: 'junior-college-route',
    faqs: [
      { q: 'Is junior college a step down?', a: 'No. It is a way to play immediately, improve, raise a GPA and cost less, then transfer with tape and a transcript that prove it.' },
      { q: 'Do junior colleges offer scholarships?', a: 'Many do, at some levels covering tuition, books and sometimes housing. What is available varies by division and by state.' },
      { q: 'Do junior college years count toward NCAA eligibility?', a: 'Yes. For athletes who first enroll full time in fall 2027 or later, Division I and II allow up to five years to compete, and full-time junior college starts that clock. After two years at a junior college, you would have up to three left.' },
      { q: 'When do junior college coaches recruit?', a: 'Late, and for longer. Junior college rosters are still being filled through spring and summer, which makes them the list that is still live when others have closed.' },
    ],
    title: 'The Junior College Route: How It Works and When It Makes Sense',
    description:
      'Why athletes choose junior college, what scholarships are available, how recruiting works at the two-year level, and what to check before planning a transfer to a four-year school.',
    updated: '2026-12-23',
    readMinutes: 6,
    shortAnswer:
      'Junior college lets an athlete play right away, improve, raise grades and cost less, then transfer to a four-year school. It works best when you choose a program that plays at a high level, develops players, and has a track record of sending athletes on. Plan the transfer from day one: credits and eligibility rules decide whether it works.',
    sections: [
      {
        heading: 'Why athletes choose junior college',
        blocks: [
          { type: 'list', items: [
            'More playing time sooner, often against strong competition.',
            'A year or two to grow physically and improve before four-year coaches evaluate again.',
            'A chance to raise grades or complete requirements for four-year eligibility.',
            'Lower cost, sometimes with athletic aid.',
            'Many four-year coaches recruit junior college players who are ready to contribute right away.',
          ] },
        ],
      },
      {
        heading: 'Scholarships at junior colleges',
        blocks: [
          { type: 'p', text: 'It depends on the association and the division. In the NJCAA, Division I colleges can offer athletic scholarships, Division II aid is more limited, and Division III programs don’t offer athletic scholarships. California community colleges do not offer athletic scholarships, though tuition is low. Ask each college exactly what it offers.' },
        ],
      },
      {
        heading: 'How junior college recruiting works',
        blocks: [
          { type: 'p', text: 'Junior college coaches can contact athletes at any time, and many recruit late, through spring and summer after senior year. Email them the same way you would a four-year coach: film, stats, grades and schedule. Many junior college programs also hold tryouts or camps.' },
        ],
      },
      {
        heading: 'Choosing a program',
        blocks: [
          { type: 'list', items: [
            'Ask how many players have moved on to four-year programs in the last few years, and to which levels.',
            'Ask about academic support and how many players finish their associate degree.',
            'Look at housing, cost and how far from home. Some junior colleges have no dorms.',
            'Visit if you can, and talk to current players.',
          ] },
        ],
      },
      {
        heading: 'Plan the transfer from day one',
        blocks: [
          { type: 'p', text: 'Transfer eligibility rules for moving from a two-year to a four-year school are specific and depend on the division, your high school academic record, and the credits and grades you earn. Meet with an academic advisor in your first semester, take courses that transfer, and ask the compliance office at the four-year schools you are interested in what they will require.' },
          { type: 'p', text: 'Know about the five-year clock, too. If you first enroll full time in fall 2027 or later, you have up to five years to compete in Division I or II, and full-time junior college starts the clock. Two years at a junior college leaves up to three. Sitting out a season no longer saves a year, because the NCAA ended its redshirt rules. Age counts as well: the clock starts at the beginning of the school year after you turn 19, even if you haven’t enrolled yet.' },
        ],
      },
    ],
    sources: [
      { label: 'NCAA: Age-based eligibility rules for Division I and II', url: 'https://www.ncaa.org/eligibility-center/division-i-and-division-ii-age-based-eligibility-rules/' },
      { label: 'NCAA Eligibility Center', url: 'https://web3.ncaa.org/ecwr3/' },
      { label: 'NJCAA', url: 'https://www.njcaa.org/' },
      { label: '3C2A: California Community College Athletic Association', url: 'https://www.3c2asports.org/' },
    ],
    cta: {
      title: 'Keep junior colleges on your list',
      text: 'RecruitGrid covers NAIA and junior college programs alongside the NCAA, with coaching staff links, so they belong in your Safety lane from the start.',
      button: 'Start free',
      href: '/app',
    },
  },
  {
    slug: 'how-college-recruiting-works',
    faqs: [
      { q: 'How do college coaches build their recruiting lists?', a: 'From camps, questionnaires, film sent to them, events they attend, and coaches they trust. For most programs the list starts at hundreds of names per class.' },
      { q: 'Is a verbal offer binding?', a: 'No. A verbal offer binds neither side and can be withdrawn: staff change, classes fill. The document that matters is a written offer of athletics aid, which states the money and the term.' },
      { q: 'What actually decides it at the end?', a: 'Eligibility. Core courses, a qualifying GPA and a final transcript decide whether recruiting turns into a roster spot, and athletes lose places here every year.' },
    ],
    title: 'How College Recruiting Actually Works, From the Coach’s Side',
    description:
      'The five stages a college coach moves through: building a list, first contact, evaluation, offers, signing, and what an athlete should be doing at each one.',
    updated: '2026-09-17',
    readMinutes: 8,
    shortAnswer:
      'Coaches build a long list, contact it broadly, evaluate a much shorter list in person and on film, make offers to a handful, and sign the ones who say yes and are eligible. An athlete’s job is to get onto the list early, make evaluation easy, and keep grades clean, because the last stage is decided by a transcript, not a highlight video.',
    sections: [
      {
        heading: 'Stage 1: The list',
        blocks: [
          { type: 'p', text: 'Long before anyone is recruited, a staff builds a list of names for each graduating class: players they’ve seen, players their contacts mention, names from questionnaires and camp rosters, and film that landed in the inbox. For most programs that list is hundreds of names long.' },
          { type: 'p', text: 'What gets you on it: a questionnaire submitted, an email with film, a camp at that school, or a high school or club coach who calls on your behalf. None of that means you’re being recruited. It means you exist to them, which is the first requirement.' },
          { type: 'note', text: 'Your job at this stage: be on more lists. Email the coaches yourself, submit questionnaires, and keep your film current.' },
        ],
      },
      {
        heading: 'Stage 2: First contact, and what it does and doesn’t mean',
        blocks: [
          { type: 'p', text: 'Programs send a lot of mail: camp invitations, general letters, questionnaires, occasional social media follows. Most of it goes to the whole list. It is not an offer, and it usually isn’t personal.' },
          { type: 'list', items: [
            'A form letter or camp invite means you’re in the database.',
            'A message that names where they saw you play, and what they liked, means a person is paying attention.',
            'A reply to something you sent is worth more than anything unsolicited.',
          ] },
          { type: 'p', text: 'Answer everything that comes from a school you would actually attend, within a day or two, from the athlete’s own email. Ask a direct question back: are you evaluating my position in my class?' },
        ],
      },
      {
        heading: 'Stage 3: Evaluation',
        blocks: [
          { type: 'p', text: 'The list gets cut. Coaches watch film, come to games and events, run camps to see players in person, and start phone calls. They are judging more than skill: how you move without the ball, how you respond to a mistake, how you treat teammates, whether your body will hold up, and whether your grades work.' },
          { type: 'list', items: [
            'Make evaluation easy: film that’s current, clearly marked, and quick to open; a schedule they can plan around; honest measurements.',
            'Tell coaches where you’ll be playing before tournaments and showcases.',
            'Expect quiet stretches. Coaches watch far more players than they speak to.',
          ] },
        ],
      },
      {
        heading: 'Stage 4: Offers',
        blocks: [
          { type: 'p', text: 'An offer can mean several different things, so ask plainly what is being offered.' },
          { type: 'list', items: [
            'A verbal offer is a coach saying they want you, often with athletic aid attached. It is not binding on either side, and it can be withdrawn. Coaches move, classes fill, staffs change.',
            'A written offer of athletics aid is the real document. It says what money you get and for how long.',
            'A roster spot or preferred walk-on spot means a place on the team without athletic aid. That can still be a great outcome, especially where academic or need-based aid is strong.',
          ] },
          { type: 'p', text: 'Ask what the offer covers, for how long, what happens if you’re injured or the coach leaves, and when they need an answer. Get the terms in writing before you decide.' },
        ],
      },
      {
        heading: 'Stage 5: Signing and eligibility',
        blocks: [
          { type: 'p', text: 'How signing works changed recently: the National Letter of Intent program ended in Division I in 2024, and athletes there now sign a written offer of athletics aid instead. Division II still uses the NLI. Ask each school exactly what you will sign, what it commits you to, and what it commits them to.' },
          { type: 'p', text: 'Then eligibility decides it. For Division I and II that means NCAA-approved core courses, a qualifying core-course GPA, and a final transcript with proof of graduation sent to the Eligibility Center; NAIA and junior colleges have their own standards. Every year, athletes lose spots here after the recruiting was already done.' },
        ],
      },
      {
        heading: 'What this means for how you spend your time',
        blocks: [
          { type: 'list', items: [
            'Early years: grades and core courses, film, and getting on lists.',
            'Middle years: emails, questionnaires, camps at schools you’d attend, and answering fast when someone replies.',
            'Late: narrowing to programs that talk to you, asking hard questions about money and role, and keeping your transcript clean.',
            'Throughout: keep Division II, III, NAIA and junior college schools on your list. Most college athletes play outside Division I, and those coaches recruit later and longer.',
          ] },
        ],
      },
    ],
    sources: [
      { label: 'NCAA Recruiting', url: 'https://www.ncaa.org/eligibility-center/recruiting/' },
      { label: 'NCAA Eligibility Center', url: 'https://web3.ncaa.org/ecwr3/' },
    ],
    cta: {
      title: 'Work the process, not the wait',
      text: 'RecruitGrid keeps your schools in three lanes, links each one’s coaching staff, gives you the emails to send, and tells you when a coach opens your profile.',
      button: 'Start free',
      href: '/app',
    },
  },
  {
    slug: 'recruited-from-outside-the-us',
    // Written after the Playbook; not one of its chapters.
    notInPlaybook: true,
    // Rules checked 2026-12-18 against ncaa.org (international initial
    // eligibility page), naia.org/findyourpath/international, travel.state.gov
    // and studyinthestates.dhs.gov. Fees left out on purpose: NCAA documents
    // disagreed on the current international amount.
    // Added 2026-12-23: the 20% roster limit, read word for word in the manager's
    // amendment to S. 4668 (H. Rept. 119-931, Sec. 128). Passed by Congress Dec 20,
    // NOT signed as of Dec 23: update the wording once it is signed or changed.
    // Five-year clock from the NCAA's age-based eligibility page.
    faqs: [
      { q: 'Can international athletes be recruited by US colleges?', a: 'Yes. Every level recruits outside the US: NCAA Division I, II and III, NAIA and junior colleges. You go through the same steps as an American athlete, plus an eligibility review of your school records, an English requirement for admission and a student visa.' },
      { q: 'Is there a limit on international athletes on a college team?', a: 'Not today. In December 2026 Congress passed a bill, the Protect College Sports Act, that would limit international athletes to 20% of each varsity team’s roster from July 1, 2029, or one athlete on a team with fewer than 10. As of December 23, 2026 it was waiting for the President’s signature. US citizens and green card holders generally don’t count toward the limit.' },
      { q: 'Do international athletes need the SAT or ACT for NCAA eligibility?', a: 'No. NCAA Divisions I and II removed test scores from initial eligibility in 2023. A college can still ask for a test score for admission or scholarships, so check with each school.' },
      { q: 'Do my school records need to be translated?', a: 'If they are not in English, yes. The NCAA wants your records in the original language plus a complete, word-for-word certified English translation from someone not connected to you or to the college recruiting you. Your school sends the records, not you.' },
    ],
    title: 'Getting Recruited From Outside the US: A Guide for International Athletes',
    description:
      'How international athletes get recruited by US colleges: which levels recruit abroad, NCAA and NAIA eligibility for international records, translations, emailing coaches from another country, English tests, the student visa and money.',
    updated: '2026-12-23',
    readMinutes: 10,
    shortAnswer:
      'US colleges at every level recruit international athletes. Email coaches the same way an American athlete would, but explain your league and level, give measurements in both systems and say when you graduate. Register with the NCAA or NAIA Eligibility Center early, because your school records need an official review and often a certified English translation. Once a college admits you, it sends the form you need to apply for a student visa.',
    sections: [
      {
        heading: 'Yes, US colleges recruit outside the US',
        blocks: [
          { type: 'p', text: 'NCAA Division I, II and III, NAIA and junior colleges all have international players. In some sports, like tennis, golf and soccer, international athletes are a regular part of many rosters. Coaches are open to it. What they need from you is the same as from any recruit: film, results, grades and a clear sense that you can be admitted and be eligible.' },
          { type: 'p', text: 'The difference is paperwork and distance. Your school records go through an official review, you need to meet the college’s English requirement and you need a student visa. None of it is hard, but all of it takes time, so start earlier than you think you need to.' },
        ],
      },
      {
        heading: 'A limit that could start in 2029',
        blocks: [
          { type: 'p', text: 'In December 2026 Congress passed the Protect College Sports Act. As of December 23 it was waiting for the President’s signature, so it is not law yet. One part of it matters to every international recruit:' },
          { type: 'list', items: [
            'From July 1, 2029, international athletes could make up no more than 20% of each varsity team’s official roster. A team with fewer than 10 athletes could have one.',
            'It covers colleges that take part in federal student aid. That is most US colleges, at every level: Division I, II and III, NAIA and junior colleges.',
            'You would count as international if you are not a US national or a green card holder, or if another country’s Olympic or Paralympic committee has ever given you money for your sport.',
            'There is no exception in the bill for athletes who are already on a team when it starts.',
          ] },
          { type: 'p', text: 'Nothing changes about getting recruited today. But if you start college in 2027 or 2028, you could still be on a roster when the limit begins. Small teams with many international players, like golf and tennis, would feel it most. Ask each coach: “How many international athletes are on your team now, and how are you planning for the 2029 limit?”' },
          { type: 'note', text: 'Congress could still change the limit before 2029. We’ll update this page if anything changes.' },
        ],
      },
      {
        heading: 'Which levels to look at',
        blocks: [
          { type: 'list', items: [
            'NCAA Division I and II: the NCAA Eligibility Center reviews your school records and your sports history. These are the most rules-heavy levels.',
            'NCAA Division III: each college sets its own academic standards. The NCAA Eligibility Center still reviews your sports history. No athletic scholarships, but academic aid can be large.',
            'NAIA: the NAIA Eligibility Center reviews your records. International students also buy an InCred credential evaluation and should have all records in at least two months before the term starts.',
            'Junior colleges: the college itself checks eligibility. Ask the coach and the admissions office what they need from an international student.',
          ] },
          { type: 'note', text: 'Keep more than one level on your list. Division II, Division III, NAIA and junior colleges recruit later and more widely than most Division I programs.' },
        ],
      },
      {
        heading: 'NCAA eligibility for international students',
        blocks: [
          { type: 'p', text: 'To play in Division I or II, you need 16 NCAA-approved core course credits, a minimum core course GPA (2.3 for Division I, 2.2 for Division II) and proof that you graduated from secondary school. The Eligibility Center works out how your country’s courses and grades count, using a profile for each country or education system.' },
          { type: 'list', items: [
            'Your school sends a final official transcript from year nine and up, in the original language, plus proof of graduation.',
            'If your records are not in English, a complete, word-for-word certified English translation goes with them.',
            'Records you email yourself are not accepted. Your school, the issuing body or the translation service sends them.',
            'Students educated only outside the US don’t have to meet the 10/7 rule (10 core courses before the final year of high school) that American students do.',
            'You don’t need an SAT or ACT score for NCAA eligibility. A college can still ask for one for admission.',
          ] },
          { type: 'p', text: 'Watch your age, too. If you first enroll full time in fall 2027 or later, you have up to five years to compete in Division I or II. The five years start when you enroll full time at any college, in the US or abroad, or at the start of the school year after you turn 19, whichever comes first. They keep running while you take a gap year or play for a club, so waiting to enroll can cost you a season.' },
          { type: 'p', text: 'If you study in another country’s system, follow that system. A student at a French school in Venezuela earning a French diploma uses the rules for France. Students taking GCSE, IGCSE or A levels generally use the rules for England and Wales.' },
        ],
      },
      {
        heading: 'Getting translations right',
        blocks: [
          { type: 'p', text: 'This is where international files get stuck. The NCAA’s rules for translations are specific:' },
          { type: 'list', items: [
            'Use a university language instructor or a professionally certified translator.',
            'The translator can’t be related to you or connected with the college that is recruiting you.',
            'The translator includes a letter, with any stamps or seals, explaining their qualifications, plus their full name, address, phone and email.',
            'The translation goes with the original documents. It never replaces them.',
          ] },
          { type: 'note', text: 'Ask your school early who sends official records and how long it takes. Some schools close for long holidays, and a missing record can hold up your eligibility after a coach has already offered you a spot.' },
        ],
      },
      {
        heading: 'Your sports history',
        blocks: [
          { type: 'p', text: 'The Eligibility Center asks about every club and team you have played for. That matters more if you come from a club system where youth teams sit inside professional clubs. Answer everything fully and keep a list of your clubs, teams and dates.' },
          { type: 'p', text: 'Before you sign any contract with a club, or accept pay, prize money or a sponsorship, ask the compliance office at a college that is recruiting you. It is much easier to ask first than to fix it later.' },
        ],
      },
      {
        heading: 'Register with the Eligibility Center',
        blocks: [
          { type: 'p', text: 'You can start with a Profile Page on the NCAA Eligibility Center, which has no cost. For Division I or II you will need the full certification account, and Division III international students need an athletics certification account. The NAIA has its own Eligibility Center with an international registration.' },
          { type: 'p', text: 'Registration fees for international students are higher than for US students, and they change. Check the current amount on the NCAA or NAIA site before you pay.' },
        ],
      },
      {
        heading: 'Emailing coaches from another country',
        blocks: [
          { type: 'p', text: 'Write the same short email any recruit would, with your grad year, position, school and film link at the top. Then add the things a US coach can’t guess:' },
          { type: 'list', items: [
            'Your league and level. A US coach may not know your league, so say what it is: the top youth division in your country, a national team selection, a regional ranking.',
            'Measurements in both systems: centimeters and feet and inches, kilograms and pounds. Times and marks with the event and where you set them.',
            'When you graduate and when you could start college. School years run on different calendars around the world.',
            'Your time zone, and that you’re happy to talk on a video call or WhatsApp.',
            'Whether you could come to the US for a camp or a visit, and when.',
          ] },
          { type: 'example', title: 'A first email from outside the US', text: 'Subject: 2027 Midfielder · 178 cm (5\'10") · Germany · Film\n\nHi Coach Reyes,\n\nI’m Lena Weber, a 2027 central midfielder at Gymnasium Nord in Hamburg, Germany. I play for my club’s U19 team in the top youth league in our region and was selected for our state team this year. I graduate in June 2027 and could start college in August 2027.\n\nI’d love to play for your program because of how your team keeps the ball, and because of your sports science degree.\n\nFilm and profile: [link]\n\nI’m in Germany (6 hours ahead of New York) and happy to talk on a video call any time that suits you. Is there anything else you need from me?\n\nThank you,\nLena Weber' },
        ],
      },
      {
        heading: 'English tests and admission',
        blocks: [
          { type: 'p', text: 'Getting admitted is separate from eligibility. Each college sets its own English requirement for international applicants, and many ask for a test score. Ask admissions which tests they accept and the minimum score, and book a test date early so the score is ready when a coach asks.' },
        ],
      },
      {
        heading: 'The student visa',
        blocks: [
          { type: 'p', text: 'Most international athletes come on an F-1 student visa. The order is always the same:' },
          { type: 'list', items: [
            'The college admits you and issues a Form I-20. It will ask how your costs will be paid, including any scholarship.',
            'You pay the I-901 SEVIS fee online, using the SEVIS ID on your I-20.',
            'You apply for the F-1 visa at a US embassy or consulate and bring your signed I-20 to the interview.',
            'You can enter the US up to 30 days before the start date on your I-20.',
          ] },
          { type: 'note', text: 'Wait times for visa interviews vary a lot by country. As soon as you have your I-20, book your appointment. Your college’s international student office is the right place to ask questions.' },
        ],
      },
      {
        heading: 'Paying for it',
        blocks: [
          { type: 'p', text: 'International students can’t use US government financial aid, so scholarships from the college matter more. Ask each coach what athletic aid is possible, and ask admissions what academic scholarships international students can get.' },
          { type: 'p', text: 'No one can guarantee you a scholarship. Be careful with anyone who promises one in exchange for a fee.' },
        ],
      },
      {
        heading: 'A simple timeline',
        blocks: [
          { type: 'list', items: [
            'Two to three years before you graduate: keep your grades up in core subjects, make your film and start a list of colleges.',
            'Two years before: start emailing coaches, submit their questionnaires and create your Eligibility Center account.',
            'The year before: take your English test, ask your school about sending official records and plan any trip to the US for camps or visits.',
            'After an offer: apply for admission, get your I-20, then book your visa appointment.',
          ] },
        ],
      },
    ],
    sources: [
      { label: 'NCAA: International student initial eligibility', url: 'https://www.ncaa.org/eligibility-center/initial-eligibility-requirements/international-student-athletes/' },
      { label: 'NCAA: Age-based eligibility rules for Division I and II', url: 'https://www.ncaa.org/eligibility-center/division-i-and-division-ii-age-based-eligibility-rules/' },
      { label: 'US House: Protect College Sports Act amendment, Section 128 (H. Rept. 119-931)', url: 'https://www.govinfo.gov/content/pkg/CRPT-119hrpt931/pdf/CRPT-119hrpt931.pdf' },
      { label: 'NCAA Eligibility Center', url: 'https://web3.ncaa.org/ecwr3/' },
      { label: 'NAIA: International students', url: 'https://www.naia.org/findyourpath/international/index' },
      { label: 'US State Department: Student visas', url: 'https://travel.state.gov/content/travel/en/us-visas/study/student-visa.html' },
      { label: 'Study in the States: International student steps', url: 'https://studyinthestates.dhs.gov/students/get-started/international-student-life-cycle' },
    ],
    cta: {
      title: 'Build your list from anywhere',
      text: 'RecruitGrid covers NCAA, NAIA and junior college programs with coaching staff links and recruiting questionnaires, so you can build your college list and email coaches from home.',
      button: 'Start free',
      href: '/app',
    },
  },
  {
    slug: 'can-you-email-college-coaches-before-they-can-contact-you',
    notInPlaybook: true,
    // Written 2026-12-19 from Search Console questions. Dates match the
    // contact-rules guide (checked 2026-09-15); ncaa.org calendar pages
    // redirected on 2026-12-19, so no new dates were added here.
    faqs: [
      { q: 'Is it against NCAA rules for an athlete to email a college coach early?', a: 'No. The rules limit when coaches may reach out to recruits. An athlete or parent can email a coach at any age.' },
      { q: 'Why didn’t the coach write back?', a: 'At many Division I and II programs, the coach may not be allowed to reply personally until a set date in the athlete’s sophomore or junior year. Silence before then is usually the calendar, not a verdict.' },
      { q: 'Can a parent email the coach instead?', a: 'Yes, and in the early years parents often do. As the athlete gets older, coaches want to hear from the athlete directly, so hand the writing over by junior year.' },
    ],
    title: 'Can You Email a College Coach Before They’re Allowed to Contact You?',
    description:
      'Yes. Recruiting rules limit coaches, not athletes. Why a coach may not answer yet, what they can still do with your email and what to send so you are on their list when the calendar opens.',
    updated: '2026-12-19',
    readMinutes: 5,
    shortAnswer:
      'Yes. The NCAA rules about contact limit when a coach may reach out to you, not when you may reach out to them. You can email a coach as a freshman or even earlier. The coach may not be allowed to write back personally yet, but they can usually still read your email, watch your film and add you to their list. For many Division I and II sports, coaches can start replying on June 15 after sophomore year. Your sport’s official NCAA recruiting calendar has the exact date.',
    sections: [
      {
        heading: 'The rules are written for coaches',
        blocks: [
          { type: 'p', text: 'Many families worry about this: “Are we breaking a rule if we email first?” You aren’t. Recruiting rules tell college coaches when they may call, text, email or message a recruit. Nothing stops an athlete or a parent from writing to a coach.' },
          { type: 'p', text: 'So the question isn’t whether you’re allowed to email. It’s what happens to your email when the coach isn’t allowed to answer yet.' },
        ],
      },
      {
        heading: 'What a coach can still do with your email',
        blocks: [
          { type: 'p', text: 'Even before they can write back to you personally, most coaches can still:' },
          { type: 'list', items: [
            'Read your email and save your name to their recruiting list.',
            'Watch your film and note your grad year and position.',
            'Send general materials, like camp information or a link to the program’s recruiting questionnaire.',
            'Come back to your email when their calendar opens.',
          ] },
          { type: 'p', text: 'That’s why a camp flyer in reply to a heartfelt email isn’t a brush-off. At that stage it may be all the coach is allowed to send.' },
          { type: 'note', text: 'Division III, NAIA and junior college coaches have far fewer limits on when they can contact you. If you’re a younger athlete and a coach at one of those levels writes back first, that’s normal.' },
        ],
      },
      {
        heading: 'Why early emails are still worth sending',
        blocks: [
          { type: 'p', text: 'When the calendar opens, coaches start with the names already on their list. An athlete who wrote a clear, short email a year earlier, filled out the questionnaire and sent film is a name they already know. An athlete who waited is a stranger.' },
          { type: 'p', text: 'Early emails also give you practice. The first few are the hardest to write. By junior year, when replies start coming, you’ll know exactly what to say.' },
        ],
      },
      {
        heading: 'What to send before a coach can reply',
        blocks: [
          { type: 'list', items: [
            'Your name, grad year, position, high school and club team.',
            'One or two key numbers for your sport, and your GPA.',
            'A link to your film, starting with your best clip.',
            'Your upcoming schedule, so a coach can see you play.',
            'One honest sentence about why this school, so the email doesn’t read like a copy sent to a hundred programs.',
          ] },
          { type: 'example', title: 'A first email from a sophomore', text: 'Subject: 2028 Outside Hitter, Jordan Smith, Example High School\n\nCoach Lee,\n\nI’m a sophomore outside hitter at Example High School and I play club for Texas Elite. I’m interested in your program because of your nursing school and the way your team plays fast in transition.\n\nI’m 5’11” with a 3.6 GPA. My highlight film is here: [link]\n\nI’ll be at the Winter Classic in Dallas on January 16 and 17. I know you may not be able to reply yet, and I’ll keep you updated as my season goes.\n\nThank you,\nJordan Smith' },
          { type: 'p', text: 'Then fill out the program’s recruiting questionnaire. It puts your information straight into the system coaches use, and it’s allowed at any age.' },
        ],
      },
      {
        heading: 'When the calendar opens',
        blocks: [
          { type: 'p', text: 'Mark the date for your sport and division. When it comes, send a short update to every coach on your list: new film, new numbers and your schedule. Some coaches who never replied before will write back that week, because now they can.' },
          { type: 'note', text: 'Rules differ by sport and division and can change. Check your sport’s calendar on the NCAA site or ask the school’s compliance office for the exact dates.' },
        ],
      },
    ],
    sources: [
      { label: 'NCAA Recruiting (rules and recruiting calendars)', url: 'https://www.ncaa.org/eligibility-center/recruiting/' },
    ],
    cta: {
      title: 'Write your first coach email tonight',
      text: 'RecruitGrid helps you write the email in your own words, keeps every school and questionnaire in one place and tells you when a coach opens your profile.',
      button: 'Start free',
      href: '/app',
    },
  },
  {
    slug: 'is-naia-or-juco-lower-than-d3',
    notInPlaybook: true,
    // Written 2026-12-19. Facts reuse d1-d2-d3-naia-juco-differences (school
    // counts and scholarship rules checked 2026-09-15).
    faqs: [
      { q: 'Is NAIA lower than Division III?', a: 'Not as a rule. The NAIA is a separate association, not a level of the NCAA. Many NAIA programs can offer athletic scholarships, which Division III cannot, and the level of play varies from school to school in both.' },
      { q: 'Is JUCO below Division III?', a: 'Junior college is a different path, not a lower rung. JUCO schools are two-year colleges, and many players use them to develop and then transfer to four-year programs at every level, including Division I.' },
      { q: 'Is NAIA the same as Division I?', a: 'No. The NAIA is its own association with its own rules, eligibility center and championships. It is not part of the NCAA divisions.' },
    ],
    title: 'Is NAIA or JUCO Lower Than D3? How the Levels Really Compare',
    description:
      'NAIA and junior college aren’t rungs below Division III. What each level is, how scholarships differ and how to compare schools by fit instead of by label.',
    updated: '2026-12-19',
    readMinutes: 5,
    shortAnswer:
      'No, not as a rule. NCAA Division III, the NAIA and junior college aren’t steps on one ladder. The NAIA is a separate association whose schools can offer athletic scholarships. Division III schools can’t offer athletic money but often give generous academic and need-based aid. Junior colleges are two-year schools, and many of their players transfer to four-year programs at every level. Strong and less strong programs exist in all three, so compare the specific schools, not the labels.',
    sections: [
      {
        heading: 'Why it feels like a ladder',
        blocks: [
          { type: 'p', text: 'Most families learn the levels as a list: D1, D2, D3, then NAIA, then JUCO. Read top to bottom, it looks like a ranking. It isn’t. The list mixes three different things: the NCAA’s three divisions, a separate association called the NAIA and two-year colleges with their own associations.' },
          { type: 'p', text: 'That’s why searches like “is NAIA below D3” or “is JUCO D3” don’t have a simple yes or no. The honest answer is that they’re different systems, and the level of play depends far more on the program than on the label.' },
        ],
      },
      {
        heading: 'NAIA and Division III',
        blocks: [
          { type: 'list', items: [
            'Money: NAIA schools can offer athletic scholarships, full or partial. Division III schools can’t offer athletic money at all, though many offer substantial academic and need-based aid.',
            'Who runs it: Division III is part of the NCAA. The NAIA is its own association, with about 250 schools in the U.S. and Canada.',
            'Eligibility: the NAIA has its own eligibility center. Division III has no central registration; each school checks admission and eligibility itself.',
            'Recruiting: both have far fewer limits on when coaches can contact you than Division I or II, so coaches at these levels often reach out earlier.',
          ] },
          { type: 'p', text: 'In many sports, a strong NAIA team and a strong Division III team would be a good game. Neither one is automatically better.' },
        ],
      },
      {
        heading: 'Junior college is a path, not a rung',
        blocks: [
          { type: 'p', text: 'Junior colleges are two-year schools. Their players come for many reasons: to keep playing while raising grades, to get more film and more minutes, to grow physically or to save money on the first two years of college.' },
          { type: 'list', items: [
            'NJCAA Division I schools can offer full athletic scholarships.',
            'NJCAA Division II schools can offer partial ones, covering costs like tuition and books.',
            'NJCAA Division III schools don’t offer athletic scholarships.',
            'California community colleges have their own association and don’t offer athletic scholarships.',
          ] },
          { type: 'p', text: 'After junior college, players transfer to four-year schools at every level. Some of the strongest junior college programs regularly send players to Division I. So “JUCO” says where an athlete starts, not how far they can go.' },
        ],
      },
      {
        heading: 'How to compare schools instead of labels',
        blocks: [
          { type: 'list', items: [
            'Where would you actually play? Minutes matter more than the letters on the jersey.',
            'What will it cost after all aid? Ask each school for the total in writing and compare those numbers.',
            'Does the school have your major, and would you be happy there if the sport ended tomorrow?',
            'Does the coach know your name and want you? Interest from a coach is worth more than prestige from a level.',
          ] },
          { type: 'note', text: 'Most good recruiting lists include more than one level. A family that only looks at one label usually ends up with fewer real options.' },
        ],
      },
    ],
    sources: [
      { label: 'NCAA Recruiting and scholarships', url: 'https://www.ncaa.org/eligibility-center/recruiting/' },
      { label: 'NAIA Eligibility Center (PlayNAIA)', url: 'https://www.playnaia.org/' },
      { label: 'NJCAA', url: 'https://www.njcaa.org/' },
    ],
    cta: {
      title: 'Build a list across every level',
      text: 'RecruitGrid’s College Finder covers NCAA, NAIA and junior college programs, with staff pages, team rosters and recruiting questionnaires, so you can compare real schools side by side.',
      button: 'Start free',
      href: '/app',
    },
  },
  {
    slug: 'do-college-coaches-look-at-instagram-and-tiktok',
    notInPlaybook: true,
    faqs: [
      { q: 'Do college coaches really look at recruits’ social media?', a: 'Many do. A coach who is interested in an athlete often looks at their public accounts to get a sense of who they are away from the field. Treat anything public as something a coach may see.' },
      { q: 'Should I make my Instagram private?', a: 'You can keep a personal account private and still be easy to find. Many athletes keep a public account for sports only, with film, schedule and a link to their recruiting profile.' },
      { q: 'Will a coach DM me on Instagram or TikTok?', a: 'Some coaches use direct messages once the rules allow them to contact you. Check your message requests, because a first message from someone you don’t follow can land there.' },
    ],
    title: 'Do College Coaches Look at Your Instagram and TikTok?',
    description:
      'Many coaches check a recruit’s public accounts. What they notice, what to clean up, how to set up a sports account that helps and how to keep your personal life private.',
    updated: '2026-12-19',
    readMinutes: 5,
    shortAnswer:
      'Many do. When a coach is interested in you, a quick look at your public accounts is an easy way to learn how you carry yourself. They aren’t looking for a perfect feed. They’re looking for red flags and for a sense of your character. Keep anything public clean and kind, put your film and schedule where they’re easy to find and keep the personal stuff private.',
    sections: [
      {
        heading: 'What coaches are actually looking for',
        blocks: [
          { type: 'p', text: 'A coach recruiting you is thinking about the next four years: how you’ll treat teammates, how you’ll handle a bad game and whether you’ll represent their school well. Your public accounts give them a small window into that.' },
          { type: 'list', items: [
            'How you talk about teammates, coaches, referees and opponents.',
            'Whether your posts and comments are kind or cruel.',
            'Anything involving alcohol, drugs, violence or hateful jokes, including posts you shared or were tagged in.',
            'Whether you seem to love the sport and work at it.',
          ] },
          { type: 'p', text: 'None of this needs to be polished. A goofy video with friends is fine. A post mocking a teammate is not.' },
        ],
      },
      {
        heading: 'A quick cleanup, without the panic',
        blocks: [
          { type: 'list', items: [
            'Scroll your own public accounts the way a stranger would. Delete or archive anything you wouldn’t want a coach to read out loud.',
            'Check posts you’re tagged in and comments you’ve left on other accounts.',
            'Look at your username, bio and profile photo. They should be fine to show a principal.',
            'Make personal accounts private if you’d rather keep them for friends.',
          ] },
          { type: 'note', text: 'Parents: do this together, not as a lecture. Most athletes are happy to clean things up once they understand coaches may look.' },
        ],
      },
      {
        heading: 'Make it easy for the right things to be found',
        blocks: [
          { type: 'p', text: 'A public account can work for you. Many athletes keep one just for sports:' },
          { type: 'list', items: [
            'Your name, grad year, position and school in the bio.',
            'A link to your film or recruiting profile in the bio.',
            'Short clips from games and practice, with your jersey number in the caption.',
            'Your upcoming tournament and camp schedule.',
          ] },
          { type: 'p', text: 'Keep the sports account free of anything private. Profile links often end up in bios where anyone can open them, so share an email address and a phone number only if you’re comfortable with them being public. A parent’s number is a common choice.' },
        ],
      },
      {
        heading: 'Messages from coaches',
        blocks: [
          { type: 'p', text: 'Once the recruiting rules allow it, some coaches send direct messages on Instagram, TikTok or X. A first message from someone you don’t follow can land in your message requests, so check them during recruiting season.' },
          { type: 'p', text: 'Reply like you would to an email: thank them, answer what they asked and give your email address so the conversation can move somewhere easier to keep track of.' },
        ],
      },
    ],
    sources: [
      { label: 'NCAA Recruiting', url: 'https://www.ncaa.org/eligibility-center/recruiting/' },
    ],
    cta: {
      title: 'Put one link in your bio',
      text: 'A RecruitGrid profile puts your film, stats, schedule and contact choices on one page made for coaches, and you control exactly what it shows.',
      button: 'Start free',
      href: '/app',
    },
  },
  {
    slug: 'do-you-need-a-paid-recruiting-service',
    notInPlaybook: true,
    // No company names or prices on purpose (house rule). RecruitGrid's own
    // paid plans are mentioned plainly so the page stays honest.
    faqs: [
      { q: 'Do college coaches use recruiting services to find athletes?', a: 'Some coaches look at recruiting service databases, but most recruiting still starts with the athlete: an email, a questionnaire, a camp or film a coach asked to see. A profile in a database is not a substitute for reaching out.' },
      { q: 'Can a family do recruiting without paying anyone?', a: 'Yes. Emailing coaches, filling out questionnaires, going to the right camps and sending film are all things a family can do itself. What a paid service sells is mostly time, organization and coaching on how to do those steps.' },
      { q: 'What should I ask before paying for a recruiting service?', a: 'Ask how long the contract runs, whether you can cancel, who writes and sends the emails to coaches, whether replies come to the athlete’s own inbox and what exactly you get that you can’t do yourself.' },
    ],
    title: 'Do You Need a Paid Recruiting Service?',
    description:
      'What recruiting services actually do, what your family can do itself, when paying might make sense and the questions to ask before you sign anything.',
    updated: '2026-12-19',
    readMinutes: 6,
    shortAnswer:
      'Most families don’t need one. The steps that get athletes recruited are emailing coaches, filling out questionnaires, going to the right camps and sending good film, and a family can do all of them. A paid service mostly sells time, organization and guidance. It can make sense if you have no time or need help with something specific, like editing film. Before you sign, ask how long the contract runs, whether you can cancel and whether coaches will hear from the athlete directly.',
    sections: [
      {
        heading: 'What recruiting services usually offer',
        blocks: [
          { type: 'p', text: 'Services vary a lot, but most offer some mix of these:' },
          { type: 'list', items: [
            'A profile page in their database that coaches can search.',
            'Emails sent to college coaches on the athlete’s behalf.',
            'Help making or editing highlight film.',
            'Calls with an advisor about schools and next steps.',
            'Lists of schools, coaches and camps.',
          ] },
          { type: 'p', text: 'Some families find that worth it. Others find out after signing that they were paying for things they could have done in an evening a week.' },
        ],
      },
      {
        heading: 'What your family can do itself',
        blocks: [
          { type: 'list', items: [
            'Email coaches directly. Coaches notice the difference between a real email from an athlete and a mass email, and replies go straight to you.',
            'Fill out recruiting questionnaires. Almost every program has one, and it puts your information into the system the coaches use.',
            'Choose camps where the coaches you want are actually working.',
            'Make a simple highlight video. Coaches want to see you clearly in the first clips, not special effects.',
            'Keep track of who you emailed, who answered and when to follow up.',
          ] },
          { type: 'p', text: 'None of this takes special access. It takes a plan and a little time each week.' },
        ],
      },
      {
        heading: 'When paying for help might make sense',
        blocks: [
          { type: 'list', items: [
            'Your family truly doesn’t have the time, and the alternative is doing nothing.',
            'You need one specific skill, like editing game film into a clean highlight video, and you can hire for just that.',
            'You want an experienced person to talk through options, and you can find one who charges by the hour instead of a long contract.',
          ] },
          { type: 'note', text: 'You can pay for one piece of help without signing up for everything. A film editor or a one-time conversation with an experienced coach often covers what a family actually needs.' },
        ],
      },
      {
        heading: 'Questions to ask before you sign anything',
        blocks: [
          { type: 'list', items: [
            'How long is the contract, and can we cancel? What happens to the money if we do?',
            'Who writes the emails to coaches, and do they come from the athlete’s own email address?',
            'Will coaches’ replies come to us, or to the service?',
            'What exactly will you do each month that we can’t do ourselves?',
            'Can we talk to families in our sport who used you recently?',
          ] },
          { type: 'p', text: 'Be cautious with anyone who promises a scholarship, says a coach will only see you through them or pushes you to decide on the first call. No one can promise a scholarship, and coaches are reachable by email.' },
        ],
      },
      {
        heading: 'Where RecruitGrid fits',
        blocks: [
          { type: 'p', text: 'RecruitGrid is a tool, not a service. It doesn’t contact coaches for you. It helps your athlete find schools, write emails in their own words, track questionnaires and camps and see when a coach opens their profile. There’s a Free plan, and paid plans are available for families who want more, like every coach’s email address at a glance.' },
        ],
      },
    ],
    sources: [
      { label: 'NCAA Recruiting', url: 'https://www.ncaa.org/eligibility-center/recruiting/' },
    ],
    cta: {
      title: 'Do it yourself, with help',
      text: 'Start with one school tonight. RecruitGrid keeps your schools, coach emails, questionnaires and camps in one place, and the emails stay in your athlete’s own words.',
      button: 'Start free',
      href: '/app',
    },
  },
  {
    slug: 'protect-college-sports-act',
    notInPlaybook: true,
    // Drafted 2026-12-23 from the bill text: Rules Committee Print of S. 4668
    // plus the manager's amendment in H. Rept. 119-931 (considered adopted).
    // Written as "would" because it was NOT signed yet. When it is signed,
    // change the status section, the FAQs, the short answer and "would"/"could".
    // Section numbers behind each claim: scholarships 105(c), medical 106,
    // transfers 112, eligibility 113, NIL 101 and 114(a), agents 102 and 103,
    // contact windows 117, roster spots 125, international limit 128.
    faqs: [
      { q: 'Is the Protect College Sports Act a law yet?', a: 'Not as of December 23, 2026. The House passed it on December 15 and the Senate passed it on December 20. It becomes law if the President signs it.' },
      { q: 'Does the Protect College Sports Act change NCAA grades or core courses?', a: 'No. The bill leaves academic standards to the NCAA, conferences and colleges. The NCAA’s core course and GPA requirements stay as they are unless the NCAA changes them.' },
      { q: 'Could a college take away a scholarship because of an injury?', a: 'Not under the bill. A college that gives athletic aid could not cut or cancel it because of an injury, performance or a roster decision. It could still do so if the athlete transfers, breaks conduct or team rules or falls below the academic standards.' },
      { q: 'Can a high school athlete be paid by a college under the bill?', a: 'Not before enrolling. A booster group tied to a college also could not make a name, image and likeness deal with a recruit until the recruit has signed a binding written agreement. A verbal commitment would not count.' },
    ],
    title: 'The Protect College Sports Act: What It Means for Recruits and Parents',
    description:
      'What the college sports bill Congress passed in December 2026 would change for high school recruits: scholarships, transfers, the five-year limit, NIL money, agents, coach contact and international athletes.',
    updated: '2026-12-23',
    readMinutes: 8,
    shortAnswer:
      'Congress passed the Protect College Sports Act in December 2026. As of December 23 it was waiting for the President’s signature, so it is not law yet. For recruits, the biggest changes would be stronger scholarship protection, one transfer without losing eligibility, a five-year limit on Division I and II eligibility, tighter rules on money before you sign and a limit on international athletes from July 2029. It does not change the classes or grades you need, and it does not stop you from emailing coaches.',
    sections: [
      {
        heading: 'Where it stands',
        blocks: [
          { type: 'p', text: 'The House passed the bill on December 15, 2026 and the Senate passed it on December 20. It becomes law if the President signs it. Until then, everything below is what would change, not what has changed.' },
          { type: 'p', text: 'Many parts have no separate start date, so they could apply as soon as the bill is signed. Others come later, like the limit on international athletes in July 2029. The NCAA and colleges will also need time to write their own rules, and Congress or the courts could still change parts of it.' },
        ],
      },
      {
        heading: 'What stays the same',
        blocks: [
          { type: 'list', items: [
            'The classes and grades you need. The bill leaves academic standards to the NCAA, conferences and colleges.',
            'Your side of recruiting. You can still email coaches, fill out questionnaires and send film at any age.',
            'The dates when coaches can contact you, unless the NCAA changes them. More on that below.',
            'Division III schools still don’t offer athletic scholarships.',
          ] },
        ],
      },
      {
        heading: 'Scholarships: harder to take away',
        blocks: [
          { type: 'p', text: 'This may be the most useful part for families. A college that gives athletic aid could not cut, cancel or put conditions on it because of:' },
          { type: 'list', items: [
            'How well the athlete plays or how much they help the team.',
            'An injury or illness, physical or mental.',
            'A roster decision, like bringing in a new player.',
          ] },
          { type: 'p', text: 'A college could still reduce or end the aid if the athlete transfers, breaks the school’s conduct rules, breaks team rules about mandatory activities or falls below the academic standards. It would have to give written notice.' },
          { type: 'note', text: 'Still ask every coach how many years the offer covers and get it in writing. The bill protects aid you have been given. It doesn’t say how many years a college has to offer.' },
        ],
      },
      {
        heading: 'Transfers: one without a penalty',
        blocks: [
          { type: 'p', text: 'An athlete could move from one four-year college to another once without losing eligibility. A second transfer would mean sitting out the first school year at the new college.' },
          { type: 'p', text: 'There are exceptions. An athlete could transfer again without a penalty if the college drops the sport, the head coach leaves, the athlete was sexually assaulted or harassed by someone connected with the college or the athlete is starting a graduate degree.' },
          { type: 'p', text: 'Junior college athletes get something too. The NCAA could not hold a player coming from a two-year college to tougher academic standards than a player coming from a four-year college.' },
        ],
      },
      {
        heading: 'Five years to play, starting at 19 or when you enroll',
        blocks: [
          { type: 'p', text: 'The bill would write into law a rule the NCAA has already adopted. In Division I and II, you have up to five years to compete. The five years start when you first enroll full time at any college, including a junior college, or at the start of the school year after you turn 19, whichever comes first.' },
          { type: 'p', text: 'Time away for pregnancy, a religious mission or active-duty military service would not count. The NCAA could add other reasons, like a serious injury.' },
          { type: 'note', text: 'Thinking about a post-graduate year, a gap year or repeating a grade? Check your age first. An athlete who is already 19 could use up one of the five years before ever playing in college.' },
        ],
      },
      {
        heading: 'NIL money and high school recruits',
        blocks: [
          { type: 'p', text: 'NIL means name, image and likeness: money an athlete earns from things like endorsements, social media posts or signing autographs. College athletes would have a right to it in federal law, and a college could not take away a scholarship because of an NIL deal.' },
          { type: 'p', text: 'For recruits, the rules get tighter:' },
          { type: 'list', items: [
            'A college could not pay a recruit before the recruit enrolls.',
            'A booster group tied to a college could not make an NIL deal with a recruit until the recruit has signed a binding written agreement with that college. A verbal commitment or a social media announcement would not count.',
            'Division I recruits and athletes would have to report NIL deals worth more than $600.',
          ] },
          { type: 'note', text: 'This bill is about college rules. Whether a high school athlete can earn NIL money while still playing in high school is up to your state and its high school association. Check with them before you sign anything.' },
        ],
      },
      {
        heading: 'Agents: a cap and a public list',
        blocks: [
          { type: 'list', items: [
            'An agent could take no more than 5% of an endorsement deal.',
            'Agents would have to be registered with a state and have a written contract with the athlete.',
            'The contract could not last longer than the athlete’s college eligibility.',
            'The NCAA would have to keep a public list of certified agents that families can search.',
          ] },
          { type: 'p', text: 'An agent is not the same as a recruiting service. If someone offers to represent your athlete, ask which state they are registered in and look them up.' },
        ],
      },
      {
        heading: 'When coaches can contact you',
        blocks: [
          { type: 'p', text: 'The bill would let the NCAA set contact windows for each sport, two to five weeks long, and keep colleges from contacting recruits outside them. It would also let the NCAA require that athletes opt in before they are contacted.' },
          { type: 'p', text: 'It says the NCAA may do this, not that it must. Until the NCAA announces something, today’s dates still apply. For most Division I and II sports, that is June 15 after sophomore year.' },
          { type: 'p', text: 'If windows do get shorter, reaching out first would matter even more. A coach who already has your film and questionnaire doesn’t have to go looking for you.' },
        ],
      },
      {
        heading: 'International athletes',
        blocks: [
          { type: 'p', text: 'From July 1, 2029, international athletes could make up no more than 20% of each varsity team’s roster, or one athlete on a team with fewer than 10. Green card holders generally don’t count toward the limit. Our guide to getting recruited from outside the US explains who counts and what to ask coaches.' },
        ],
      },
      {
        heading: 'Injuries and smaller sports',
        blocks: [
          { type: 'list', items: [
            'Medical bills: Division I colleges would cover an athlete’s out-of-pocket costs for injuries from their sport while they play. For athletes who finish their eligibility there, that would last five more years.',
            'Roster spots: Division I colleges with at least $50 million a year in athletics revenue would generally have to keep as many total roster spots and scholarships in sports that don’t make money as they had in 2024-25. That includes most women’s and Olympic sports. A college could still move spots from one sport to another.',
          ] },
        ],
      },
      {
        heading: 'What to do now',
        blocks: [
          { type: 'list', items: [
            'Keep going. Nothing in the bill is a reason to wait on emailing coaches, questionnaires or film.',
            'Work out when your five years would start, especially if your athlete is older for their grade.',
            'Ask about aid in writing: how much, how many years and what could end it.',
            'Don’t count a verbal promise of NIL money as part of an offer.',
            'Be careful with anyone who uses the new law to rush you into signing or paying.',
          ] },
          { type: 'example', title: 'Questions to ask a college coach', text: 'How many years does this offer cover, and what could change it?\n\nHow many athletes in my position do you plan to bring in from high school, and how many from transfers?\n\nHow do you expect the new law to change your roster over the next few years?\n\nWho in your compliance office can answer our eligibility questions?' },
          { type: 'p', text: 'This guide is general information, not legal advice. For a question about your own situation, ask the compliance office at the college that is recruiting you.' },
        ],
      },
    ],
    sources: [
      { label: 'US House Rules Committee: S. 4668, Protect College Sports Act (bill text and amendments)', url: 'https://rules.house.gov/bill/119/s-4668' },
      { label: 'House Report 119-931: final changes, including the international athlete limit', url: 'https://www.govinfo.gov/content/pkg/CRPT-119hrpt931/pdf/CRPT-119hrpt931.pdf' },
      { label: 'NCAA: Age-based eligibility rules for Division I and II', url: 'https://www.ncaa.org/eligibility-center/division-i-and-division-ii-age-based-eligibility-rules/' },
      { label: 'NCAA Recruiting (contact rules)', url: 'https://www.ncaa.org/eligibility-center/recruiting/' },
    ],
    cta: {
      title: 'Rules change. The next step doesn’t.',
      text: 'Pick a school, fill out its questionnaire and email the coach. RecruitGrid keeps your schools, coach emails, questionnaires and film in one place.',
      button: 'Start free',
      href: '/app',
    },
  },
];

// Planned, listed on /resources so families know what's coming. Not linked.
export const UPCOMING_GUIDES = [
];

// Guides that are also chapters in the Playbook PDF.
export const PLAYBOOK_GUIDES = GUIDES.filter((g) => !g.notInPlaybook);

export const guideBySlug = (slug) => GUIDES.find((g) => g.slug === slug) || null;
