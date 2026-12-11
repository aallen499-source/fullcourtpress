// Season Pass gifts (lib/season-gift.js) and teammate invites
// (lib/referrals.js): the rules that decide money and plan time.
// Run: node scripts/test-gift-and-invite.mjs

const gift = await import('../lib/season-gift.js');
const ref = await import('../lib/referrals.js');
const access = await import('../lib/plan-access.js');
const giftMail = await import('../lib/emails/season-gift.js');
const inviteMail = await import('../lib/emails/invite-reward.js');
const ann = await import('../lib/emails/announcement.js');
const openAlert = await import('../lib/emails/open-alert.js');

let failed = 0;
const ok = (name, cond) => {
  console.log(`${cond ? '  ok  ' : '  FAIL'}   ${name}`);
  if (!cond) failed++;
};

const DAY = 86400000;
const now = Date.parse('2026-12-11T18:00:00Z'); // Dec 11, 10 AM Pacific
const iso = (ms) => new Date(ms).toISOString();

// --- price and codes
ok('the gift costs what the Season Pass costs', gift.GIFT_PRICE_CENTS === 3900 && gift.GIFT_PRICE === '$39');
const codes = new Set(Array.from({ length: 2000 }, () => gift.newCode()));
ok('codes are 8 characters from the easy-to-read set', [...codes].every((c) => /^[A-HJKMNP-Z2-9]{8}$/.test(c)));
ok('codes do not repeat in 2,000 tries', codes.size === 2000);
ok('a code reads back with or without the dash, any case', gift.cleanCode('k7mp-q2rx') === 'K7MPQ2RX' && gift.cleanCode('K7MPQ2RX') === 'K7MPQ2RX');
ok('a code with 0, O, 1 or I is not one of ours', gift.cleanCode('K7MP-Q2R0') === null && gift.cleanCode('IIII-IIII') === null);
ok('codes show as XXXX-XXXX', gift.showCode('K7MPQ2RX') === 'K7MP-Q2RX');

// --- the form
const form = (o) => gift.cleanGiftForm({ recipientName: 'Maya', buyerName: 'Grandma Lou', delivery: 'email', recipientEmail: 'maya@example.com', sendOn: '2026-12-25', note: 'So proud of you.', ...o }, now);
ok('a good emailed gift passes', form({}).gift?.sendOn === '2026-12-25' && form({}).gift.recipientEmail === 'maya@example.com');
ok('a printed gift needs no email or day', form({ delivery: 'print', recipientEmail: '', sendOn: '' }).gift?.recipientEmail === null);
ok('no name for the athlete is refused', !!form({ recipientName: '  ' }).error);
ok('no name for the giver is refused', !!form({ buyerName: '' }).error);
ok('a bad email is refused', !!form({ recipientEmail: 'maya@' }).error);
ok('a day in the past is refused', !!form({ sendOn: '2026-12-10' }).error);
ok('today is fine', form({ sendOn: '2026-12-11' }).gift?.sendOn === '2026-12-11');
ok('a day more than 120 days out is refused', !!form({ sendOn: '2027-06-01' }).error);
ok('no day means today', form({ sendOn: '' }).gift?.sendOn === '2026-12-11');
ok('names lose < and >', !/[<>]/.test(form({ recipientName: '<b>Maya</b>' }).gift.recipientName));
ok('a note is at most 300 characters', form({ note: 'x'.repeat(400) }).gift.note.length === 300);
ok('Christmas is suggested in December', gift.suggestedSendOn(now) === '2026-12-25');
ok('after Christmas the suggestion is today', gift.suggestedSendOn(Date.parse('2026-12-27T18:00:00Z')) === '2026-12-27');
ok('Pacific time decides the day (11 PM Pacific is still that day)', gift.todayPT(Date.parse('2026-12-12T07:00:00Z')) === '2026-12-11');

// --- checkout
const params = gift.checkoutParams(form({}).gift);
ok('checkout is a one-time $39 payment', params.mode === 'payment' && params.line_items[0].price_data.unit_amount === 3900);
ok('checkout carries the order as metadata', params.metadata.kind === 'season_gift' && params.metadata.recipient_name === 'Maya' && params.metadata.send_on === '2026-12-25');
ok('metadata values fit Stripe’s 500-character limit', Object.values(params.metadata).every((v) => typeof v === 'string' && v.length <= 500));
ok('checkout returns to the thank-you page with the session', params.success_url.endsWith('/gift/thanks?s={CHECKOUT_SESSION_ID}'));
ok('the product name never looks like the playbook', !/playbook/i.test(params.line_items[0].price_data.product_data.name));
ok('a gift session is recognised, a plan purchase is not', gift.isGiftSession({ metadata: { kind: 'season_gift' } }) && !gift.isGiftSession({ metadata: {} }));

// --- starting a gift
const sub = (plan, end, extra = {}) => ({ user_id: 'u', plan, status: 'active', current_period_end: end ? iso(end) : null, ...extra });
const none = gift.giftOutcome(null, now);
ok('no plan: a Season Pass for 4 months from today', none.kind === 'season' && none.plan === 'Season Pass' && none.end === iso(gift.addMonths(now, 4)));
const seasonOn = gift.giftOutcome(sub('Season Pass', now + 30 * DAY, { stripe_customer_id: 'cus_1' }), now);
ok('a Season Pass: 4 months added to its end', seasonOn.kind === 'season' && seasonOn.end === iso(gift.addMonths(now + 30 * DAY, 4)));
const ended = gift.giftOutcome(sub('Season Pass', now - 30 * DAY), now);
ok('an ended Season Pass: 4 months from today', ended.end === iso(gift.addMonths(now, 4)));
ok('Athlete that renews, with a Stripe customer: a credit', gift.giftOutcome(sub('Athlete', now + 200 * DAY, { stripe_customer_id: 'cus_1' }), now).kind === 'credit');
ok('Athlete Monthly: a credit', gift.giftOutcome(sub('Athlete Monthly', now + 20 * DAY, { stripe_customer_id: 'cus_1' }), now).kind === 'credit');
const onGift = gift.giftOutcome(sub(access.GIFT_PLAN, now + 5 * DAY), now);
ok('a two-week gift: becomes a Season Pass, 4 months after the gift ends', onGift.plan === 'Season Pass' && onGift.end === iso(gift.addMonths(now + 5 * DAY, 4)));
const onTeam = gift.giftOutcome(sub('Team Member', now + 10 * DAY), now);
ok('a team member keeps the team plan, with 4 more months', onTeam.plan === 'Team Member' && onTeam.end === iso(gift.addMonths(now + 10 * DAY, 4)));
ok('a canceled Athlete row: a Season Pass', gift.giftOutcome({ ...sub('Athlete', now + 9 * DAY, { stripe_customer_id: 'cus_1' }), status: 'canceled' }, now).kind === 'season');

// --- gift emails
const g = { code: 'K7MPQ2RX', buyer_name: 'Grandma <Lou>', recipient_name: 'Maya Lee', recipient_email: 'maya@example.com', delivery: 'email', send_on: '2026-12-25', note: 'Go <get> them' };
const r = giftMail.recipientEmail(g);
ok('the gift email names the giver', r.subject.startsWith('Grandma <Lou> gave you'));
ok('everything the buyer typed is escaped', r.html.includes('Grandma &lt;Lou&gt;') && r.html.includes('Go &lt;get&gt; them') && !r.html.includes('<Lou>'));
ok('the gift email links to the start page with the code', r.html.includes('https://recruitgrid.app/redeem?c=K7MP-Q2RX') && r.html.includes('K7MP-Q2RX'));
ok('the gift email has the mailing address', r.html.includes('Las Vegas, NV'));
const bLater = giftMail.buyerEmail(g, { now });
ok('the buyer hears the day it will go', bLater.html.includes('Friday, December 25'));
const bToday = giftMail.buyerEmail({ ...g, send_on: '2026-12-11' }, { now });
ok('a gift for today: the buyer hears it went', bToday.html.includes('We emailed it to'));
const bPrint = giftMail.buyerEmail({ ...g, delivery: 'print', recipient_email: null, send_on: null }, { now });
ok('a printed gift: the buyer gets the card link', bPrint.html.includes('/gift/card?c=K7MP-Q2RX') && bPrint.subject.includes('ready to print'));

// --- delivery, with a pretend database
function fakeAdmin(row) {
  const db = { ...row };
  const api = {
    db,
    from: () => {
      const q = { patch: null, conds: [] };
      const chain = {
        update(p) { q.patch = p; return chain; },
        eq() { return chain; },
        is(col, v) { q.conds.push([col, v]); return chain; },
        select() {
          const okRow = q.conds.every(([c, v]) => db[c] === v || (v === null && db[c] == null));
          if (q.patch && okRow) Object.assign(db, q.patch);
          return Promise.resolve({ data: q.patch && okRow ? [{ id: db.id }] : [] });
        },
        then(res) { if (q.patch) Object.assign(db, q.patch); return Promise.resolve({ data: null }).then(res); },
      };
      return chain;
    },
  };
  return api;
}
const sent = [];
const send = async (m) => { sent.push(m); };
const row = { id: 'g1', ...g, buyer_email: 'lou@example.com', sent_at: null, buyer_notified_at: null };
const adm = fakeAdmin(row);
await gift.deliverGift(adm, row, { send, emails: giftMail.giftEmails, now });
ok('a gift for Dec 25 is not sent on Dec 11', sent.length === 1 && sent[0].to === 'lou@example.com');
ok('the buyer note is marked sent', !!adm.db.buyer_notified_at && !adm.db.sent_at);
sent.length = 0;
await gift.deliverGift(adm, { ...row, ...adm.db }, { send, emails: giftMail.giftEmails, now: Date.parse('2026-12-25T14:00:00Z') });
ok('on Dec 25 the gift goes to the athlete, once', sent.length === 1 && sent[0].to === 'maya@example.com' && !!adm.db.sent_at);
sent.length = 0;
await gift.deliverGift(adm, { ...row, ...adm.db }, { send, emails: giftMail.giftEmails, now: Date.parse('2026-12-25T15:00:00Z') });
ok('a second run sends nothing', sent.length === 0);
const adm2 = fakeAdmin({ ...row, send_on: '2026-12-11' });
let tries = 0;
await gift.deliverGift(adm2, { ...row, send_on: '2026-12-11' }, { send: async () => { tries++; throw new Error('Resend down'); }, emails: giftMail.giftEmails, now });
ok('a failed send is put back for the next run', tries === 2 && adm2.db.sent_at === null && adm2.db.buyer_notified_at === null);

// --- invites
const code = ref.makeInviteCode('Jordan Kelly');
ok('an invite code is the first name and a tail', /^jordan-[a-z2-9]{3}$/.test(code));
ok('a name with accents and marks still makes a code', /^jose-[a-z2-9]{3}$/.test(ref.makeInviteCode('José')) && /^rg-[a-z2-9]{3}$/.test(ref.makeInviteCode('')));
ok('invite codes are checked', ref.cleanInviteCode(' Jordan-K7M ') === 'jordan-k7m' && ref.cleanInviteCode('jordan') === null && ref.cleanInviteCode('../x-abc') === null);
ok('two weeks of Athlete is about $3 of credit', ref.creditCents('Athlete', 14) === 303);
ok('two weeks of Athlete Monthly is $5.60 of credit', ref.creditCents('Athlete Monthly', 14) === 560);
const g1 = ref.grantOutcome(null, 14, now);
ok('no plan: two weeks of the invite plan', g1.kind === 'time' && g1.plan === access.INVITE_PLAN && g1.end === iso(now + 14 * DAY));
const g2 = ref.grantOutcome(sub('Season Pass', now + 40 * DAY), 14, now);
ok('a Season Pass: two weeks added, plan kept', g2.plan === 'Season Pass' && g2.end === iso(now + 54 * DAY));
const g3 = ref.grantOutcome(sub(access.INVITE_PLAN, now + 3 * DAY), 14, now);
ok('a second invite while on one: two more weeks after it', g3.plan === access.INVITE_PLAN && g3.end === iso(now + 17 * DAY));
ok('Athlete that renews: a credit', ref.grantOutcome(sub('Athlete', now + 100 * DAY, { stripe_customer_id: 'cus_1' }), 14, now).kind === 'credit');

// --- plan rules for the invite plan
const inv = sub(access.INVITE_PLAN, now + 5 * DAY);
ok('the invite plan is the full plan while it lasts', access.hasPaidAccess(inv, now) && !access.hasPaidAccess(sub(access.INVITE_PLAN, now - DAY), now));
ok('the invite plan never renews, though its name says Athlete', !access.renewsOnItsOwn(access.INVITE_PLAN));
ok('the invite plan is not a payment', !access.hasPaidPlan(inv, now));
ok('the invite plan shows its end', access.isFixedTerm(access.INVITE_PLAN));
ok('the invite plan is not Angela’s gift (her check-in drafts skip it)', !access.isGiftPlan(access.INVITE_PLAN) && access.isFreeGrant(access.INVITE_PLAN));

// --- invite emails
const ir = inviteMail.inviteRewardEmail({ firstName: 'Jordan', teammate: 'Maya', until: iso(now + 14 * DAY), rewarded: true });
ok('the inviter hears who joined and until when', ir.subject.includes('Maya joined') && ir.html.includes('December 25'));
const capped = inviteMail.inviteRewardEmail({ firstName: 'Jordan', teammate: 'Sam', rewarded: false });
ok('past three teammates, a thank-you only', capped.html.includes('thank-you only'));
const oa = openAlert.openAlertEmail({ firstName: 'Jordan', coachLabel: 'Coach Reyes', school: 'Lakeview State', openCount: 1, lastEmailed: '', coachId: 'c1', unsubscribeUrl: 'https://recruitgrid.app/u', inviteUrl: 'https://recruitgrid.app/join/jordan-k7m' });
ok('the open alert carries the invite link', oa.html.includes('recruitgrid.app/join/jordan-k7m') && oa.html.includes('Know a teammate'));
const oaNo = openAlert.openAlertEmail({ firstName: 'Jordan', coachLabel: 'Coach Reyes', school: 'Lakeview State', openCount: 1, lastEmailed: '', coachId: 'c1', unsubscribeUrl: 'https://recruitgrid.app/u' });
ok('without a link the open alert is unchanged', !oaNo.html.includes('Know a teammate'));
const ga = ann.giftAnnouncementEmail({ firstName: 'Jordan', unsubscribeUrl: 'https://recruitgrid.app/u' });
ok('the holiday email links to /gift and can be stopped', ga.html.includes('https://recruitgrid.app/gift') && ga.html.includes('Stop update emails'));

// --- house style on everything a reader sees
const text = (h) => h.replace(/<[^>]+>/g, ' ');
const all = [r, bLater, bToday, bPrint, ir, capped, oa, ga].map((m) => text(m.subject + ' ' + m.html)).join(' ');
ok('no em or en dashes in any of these emails', !/[–—]/.test(all));
ok('no last name anywhere', !/Schmeckpeper/i.test(all));

if (failed) {
  console.log(`\ngift and invite: ${failed} failed`);
  process.exit(1);
}
console.log('\ngift and invite: all good');
