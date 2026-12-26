// One sample of every email RecruitGrid sends to families and club coaches,
// with made-up people. Used by scripts/test-email-look.mjs and
// scripts/preview-emails.mjs. Nothing here sends anything.
import { createJiti } from 'jiti';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const jiti = createJiti(import.meta.url, { alias: { '@': root.replace(/\/$/, '') }, moduleCache: false, fsCache: false });
const load = (f) => jiti.import(`../lib/emails/${f}.js`);

const U = 'https://recruitgrid.app/unsubscribe?t=abc&type=updates';
const END = '2027-01-02T20:00:00Z';

export async function emailSamples() {
  const [pw, first, setup, ch, news, campRem, campAl, sub, signup, open, next, giftEnd, gift, bounce, coach, limit, invite, tips, up, ann, welcome, winter] =
    await Promise.all(['parent-weekly', 'first-email', 'setup-nudge', 'challenge', 'newsletter', 'camp-reminder', 'camp-alert', 'subscription-confirmation', 'signup-reminder', 'open-alert', 'next-step', 'gift-ending', 'season-gift', 'bounce-alert', 'coach-weekly', 'free-limit', 'invite-reward', 'plan-tips', 'parent-upgrade', 'announcement', 'welcome', 'winter-plan'].map(load));

  const camps = [
    { school: 'Lakeview State', camp_name: 'Winter Prospect Camp', date: '2027-01-16', city: 'Henderson', state: 'NV', cost: 95, source_url: 'https://example.edu/camp', division: 'NCAA D2' },
    { school: 'Harbor College', camp_name: 'Elite ID Day', date: '2027-01-23', city: 'Reno', state: 'NV', cost: null, source_url: '', division: 'NAIA' },
  ];
  const stats = { published: true, schools: 6, addresses: 3, questionnaires: 2, emailed: 1, nextSteps: 1 };
  const g = { buyer_name: 'Pat Reyes', recipient_name: 'Jordan Smith', recipient_email: 'jordan@example.com', code: 'K7MPQ2RX', note: 'So proud of you.', delivery: 'email', send_on: null };
  const n = (o) => first.firstEmailNudge({ firstName: 'Jordan', school: 'Lakeview State', coachLabel: 'Coach Lee', coachId: 'c1', staffUrl: 'https://example.edu/staff', unsubscribeUrl: U, ...o });
  const team = { teamName: 'Desert Elite 17U', athletes: 9, sharing: 7, notSharing: 2, week: { emailed: 12, replies: 3, camps: 4 }, good: ['Jordan emailed 4 coaches', 'Sam got a reply'], nudge: ['Riley hasn’t emailed a coach yet'] };
  const teamUrls = { teamUrl: 'https://recruitgrid.app/app', stopUrl: 'https://recruitgrid.app/stop' };
  const prices = { season: '$39', monthly: '$12', annual: '$79' };

  const s = {
    'welcome': welcome.welcomeEmail({ loginEmail: 'jordan@example.com', school: { name: 'Lakeview State', slug: 'lakeview-state' } }),
    'winter-plan': winter.winterPlanEmail({ firstName: 'Jordan', coaches: 4, schools: 4, emailed: 1, unsubscribeUrl: U }),
    'signup-reminder': signup.signupReminderEmail({ signInUrl: 'https://recruitgrid.app/auth/confirm?t=1&x=2', code: '482913', stopUrl: 'https://recruitgrid.app/api/signup-reminder-stop?t=abc' }),
    'signup-reminder-nocode': signup.signupReminderEmail({ signInUrl: 'https://recruitgrid.app/auth/confirm?t=1', stopUrl: 'https://recruitgrid.app/s' }),
    'setup-1': setup.setupNudgeEmail({ which: 1, firstName: 'Jordan', unsubscribeUrl: U }),
    'setup-1-parent': setup.setupNudgeEmail({ which: 1, firstName: 'Jordan', parent: true, unsubscribeUrl: U }),
    'setup-2': setup.setupNudgeEmail({ which: 2, firstName: '', unsubscribeUrl: U }),
    'first-write': n({ which: 1, mode: 'write', strandedCount: 2, strandedSchool: 'Harbor College', strandedUrl: 'https://example.edu/h' }),
    'first-find': n({ which: 1, mode: 'find', strandedCount: 3, parent: true }),
    'first-schools': n({ which: 1, mode: 'schools' }),
    'first-write-2': n({ which: 2, mode: 'write', questionnaire: { school: 'Lakeview State', url: 'https://example.edu/q', label: 'basketball questionnaire' } }),
    ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((day) => [`challenge-${day}`, ch.challengeEmail({ day, done: false, firstName: 'Jordan', stats, unsubscribeUrl: U, upgrade: day === 7 ? { price: '$39', limit: 10 } : null })])),
    'challenge-1-done': ch.challengeEmail({ day: 1, done: true, firstName: 'Jordan', stats, unsubscribeUrl: U }),
    'challenge-3-last': ch.challengeEmail({ day: 3, done: false, firstName: 'Jordan', parent: true, stats, unsubscribeUrl: U, last: true }),
    'newsletter': news.newsletterEmail({ firstName: 'Jordan', newCamps: camps, upcomingCamps: camps, unsubscribeUrl: U, now: new Date('2026-12-28T15:00:00Z') }),
    'camp-reminder': campRem.campReminderEmail({ firstName: 'Jordan', camp: camps[0], daysAway: 3, unsubscribeUrl: U }),
    'camp-reminder-parent': campRem.campReminderEmail({ firstName: 'Jordan', parent: true, camp: camps[1], daysAway: 1, unsubscribeUrl: U }),
    'camp-alert-confirm': campAl.campAlertConfirmEmail({ what: 'Nevada basketball camps', confirmUrl: 'https://recruitgrid.app/confirm?a=1&b=2', unsubscribeUrl: U }),
    'camp-alert': campAl.campAlertEmail({ what: 'Nevada basketball camps', camps, pageUrl: 'https://recruitgrid.app/camps/basketball/nevada', unsubscribeUrl: U }),
    'paid-athlete': sub.subscriptionConfirmationEmail({ firstName: 'Jordan', planName: 'Athlete Yearly', currentPeriodEnd: '2027-12-23T20:00:00Z', loginEmail: 'jordan@example.com' }),
    'paid-season': sub.subscriptionConfirmationEmail({ firstName: '', planName: 'Season Pass', currentPeriodEnd: null, loginEmail: 'jordan@example.com' }),
    'paid-team': sub.subscriptionConfirmationEmail({ firstName: 'Casey', planName: 'Team / Club Pass', currentPeriodEnd: '2027-04-23T20:00:00Z', loginEmail: 'casey@example.com' }),
    'open-alert': open.openAlertEmail({ firstName: 'Jordan', coachLabel: 'Coach Lee', school: 'Lakeview State', openCount: 2, lastEmailed: 'Dec 12', coachId: 'c1', unsubscribeUrl: U, inviteUrl: 'https://recruitgrid.app/join/abc' }),
    'next-step-1': next.nextStepEmail({ firstName: 'Jordan', steps: [{ coachId: 'c1', coachLabel: 'Coach Lee', school: 'Lakeview State', note: 'Send new film', late: false }], unsubscribeUrl: U }),
    'next-step-2': next.nextStepEmail({ firstName: 'Jordan', steps: [{ coachId: 'c1', coachLabel: 'Coach Lee', school: 'Lakeview State', note: 'Send new film', late: false }, { coachId: 'c2', coachLabel: 'Coach Park', school: 'Harbor College', note: '', late: true }], unsubscribeUrl: U }),
    'parent-weekly': pw.parentWeeklyEmail({
      firstName: 'Jordan', athleteName: 'Jordan Smith', subject: 'Jordan’s recruiting week: 3 coaches contacted', preheader: '3 coaches contacted this week', subtitle: 'Dec 14 to Dec 20',
      stats: { contacted: 3, opened: 1, questionnaires: 2 },
      opens: [{ coach: 'Coach Lee', school: 'Lakeview State', tier: 'target', meta: 'Opened Thursday' }],
      question: 'Which of these schools could you picture yourself at?',
      dueSteps: [{ note: 'Send new film', school: 'Harbor College', tier: 'dream', meta: 'Due Tuesday' }],
      nudges: [{ school: 'Mesa Tech', tier: 'safety', meta: 'Last contact Nov 10' }],
      upcoming: [{ title: 'Winter Prospect Camp', url: 'https://example.edu/camp', meta: 'Sat, Jan 16 · Henderson, NV' }],
      checklist: { month: 'December', items: [{ label: 'Update your stats', done: true }, { label: 'Email two Target schools', done: false }] },
    }, 'https://recruitgrid.app/stop'),
    'parent-confirm': pw.parentConfirmEmail({ athleteName: 'Jordan Smith', firstName: 'Jordan', confirmUrl: 'https://recruitgrid.app/confirm' }),
    'parent-pause': pw.parentPauseEmail({ athleteName: 'Jordan Smith', firstName: 'Jordan' }, 'https://recruitgrid.app/stop'),
    'parent-upgrade': up.parentUpgradeEmail({ firstName: 'Jordan', schools: 10, contacted: 4, questionnaires: 3, profileUrl: 'recruitgrid.app/jordan-smith', sport: 'basketball', limit: 10, upgradeUrl: 'https://recruitgrid.app/upgrade?t=1' }),
    'parent-paid': up.parentPaidEmail({ firstName: 'Jordan', planName: 'Athlete Yearly' }),
    'gift-ending': giftEnd.giftEndingEmail({ firstName: 'Jordan', endsOn: END, upgradeUrl: 'https://recruitgrid.app/upgrade?t=1' }),
    'gift-recipient': gift.recipientEmail(g),
    'gift-buyer': gift.buyerEmail(g),
    'gift-buyer-print': gift.buyerEmail({ ...g, delivery: 'print' }),
    'bounce': bounce.bounceAlertEmail({ firstName: 'Jordan', coachName: 'Alex Lee', school: 'Lakeview State', address: 'alee@example.edu', sentAt: '2026-12-15T20:00:00Z', staffUrl: 'https://example.edu/staff' }),
    'coach-weekly': coach.coachWeeklyEmail(team, teamUrls),
    'coach-weekly-quiet': coach.coachWeeklyEmail({ ...team, sharing: 0 }, teamUrls),
    'free-limit': limit.freeLimitEmail({ firstName: 'Jordan', prices }),
    'invite-reward': invite.inviteRewardEmail({ firstName: 'Jordan', teammate: 'Sam', until: END }),
    'plan-tips': tips.planTipsEmail({ firstName: 'Jordan', planName: 'Season Pass', endsOn: '2027-04-20', unused: ['coachFinder', 'camps', 'clips'] }),
    'news-september': ann.announcementEmail({ firstName: 'Jordan', nextStep: 'Publish your profile.', unsubscribeUrl: U }),
    'news-addresses': ann.addressesAnnouncementEmail({ firstName: 'Jordan', nextStep: '5 schools have an address waiting.', unsubscribeUrl: U }),
    'news-gift': ann.giftAnnouncementEmail({ firstName: 'Jordan', unsubscribeUrl: U }),
  };
  // "Send their code" on /outreach, for a partner who said yes.
  const partner = await load('partner-code');
  for (const [kind, name, code] of [['club', 'Desert Storm Volleyball', 'STORM25'], ['photographer', 'Sideline Studio', 'SIDELINE25'], ['trainer', 'Apex Speed & Strength', 'APEX25']]) {
    s[`partner-code-${kind}`] = partner.partnerCodeEmail({ name, kind, note: partner.partnerCodeNote(kind), code, off: 14, uses: 100 });
  }
  // Plan ending / renewing notices and the Playbook download (added with the
  // Dec 23 2026 warm look; before that they lived inside their routes).
  const notices = await load('plan-notices').catch(() => null);
  if (notices) {
    for (const [k, plan] of [['renews', 'Athlete Yearly'], ['season-ends', 'Season Pass'], ['team-ends', 'Team / Club Pass'], ['school-ends', 'Team / Club (School)'], ['member-ends', 'Team Member']]) {
      s[`plan-${k}`] = notices.planNoticeEmail(plan, END);
    }
    s['playbook'] = notices.playbookEmail({ firstName: 'Jordan', link: 'https://recruitgrid.app/api/playbook?t=1&e=2' });
  }
  return s;
}
