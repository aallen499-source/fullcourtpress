// Who has the paid plan, and the two-week gift. See lib/plan-access.js.
import { register } from 'node:module';

// lib/emails/* import their neighbours without ".js" (Next resolves that; plain
// node doesn't), so add the extension for relative imports in this test only.
register('data:text/javascript,' + encodeURIComponent(
  "export async function resolve(s, c, next) { try { return await next(s, c); } catch (e) { if (s.startsWith('.') && !/\\.m?js$/.test(s)) return next(s + '.js', c); throw e; } }"
));

const { hasPaidAccess, hasPaidPlan, isGiftPlan, isFixedTerm, renewsOnItsOwn, GIFT_PLAN } = await import('../lib/plan-access.js');
const { giftEndingEmail } = await import('../lib/emails/gift-ending.js');

let failures = 0;
const ok = (label, cond, detail = '') => {
  console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${label}${cond || !detail ? '' : `   (${detail})`}`);
  if (!cond) failures++;
};

const now = Date.parse('2026-12-07T20:00:00Z');
const past = '2026-12-01T00:00:00Z';
const future = '2026-12-21T20:00:00Z';
const row = (plan, end, status = 'active') => ({ plan, status, current_period_end: end });

console.log('plan access: who counts as paid');
ok('no row is free', !hasPaidAccess(null, now));
ok('a canceled row is free', !hasPaidAccess(row('Athlete', future, 'canceled'), now));
ok('a Season Pass before its end is paid', hasPaidAccess(row('Season Pass', future), now));
ok('a Season Pass after its end is free (the Dec 1 row)', !hasPaidAccess(row('Season Pass', past), now));
ok('Team/Club after its end is free', !hasPaidAccess(row('Team/Club Pass', past), now));
ok('a Team Member grant after its end is free', !hasPaidAccess(row('Team Member', past), now));
ok('Athlete with an old date still counts (Stripe renews it)', hasPaidAccess(row('Athlete', past), now));
ok('Athlete Monthly with an old date still counts', hasPaidAccess(row('Athlete Monthly', past), now));
ok('a row with no end date counts', hasPaidAccess(row('Athlete', null), now));
ok('an unreadable date fails open', hasPaidAccess(row('Season Pass', 'not a date'), now));

console.log('plan access: the gift');
ok('the gift plan is recognised', isGiftPlan(GIFT_PLAN) && isGiftPlan(' athlete GIFT ') && !isGiftPlan('Athlete'));
ok('a gift is the full plan while it lasts', hasPaidAccess(row(GIFT_PLAN, future), now));
ok('a gift ends on its date', !hasPaidAccess(row(GIFT_PLAN, past), now));
ok('a gift never renews, though its name says Athlete', !renewsOnItsOwn(GIFT_PLAN) && renewsOnItsOwn('Athlete Monthly'));
ok('a gift is not a payment', !hasPaidPlan(row(GIFT_PLAN, future), now) && hasPaidPlan(row('Athlete', future), now));
ok('fixed-term plans show their end', isFixedTerm(GIFT_PLAN) && isFixedTerm('Season Pass') && isFixedTerm('Team Member') && !isFixedTerm('Athlete'));

console.log('plan access: the email before a gift ends');
const text = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ');
const url = 'https://recruitgrid.app/upgrade?t=abc.def';
const a = giftEndingEmail({ firstName: 'Massimo', endsOn: future, upgradeUrl: url });
ok('the subject names the day', /ends Monday, December 21$/.test(a.subject), a.subject);
ok('it greets the athlete', text(a.html).includes('Hi Massimo,'));
ok('the button is the signed upgrade link', a.html.includes(`href="${url}"`));
ok('it says nothing is lost', text(a.html).includes('Nothing you added goes away'));
ok('it lists every plan with its price', text(a.html).includes('$39 once') && ['Athlete Yearly', '$79 a year', 'Athlete Monthly', '$12 a month'].every((x) => text(a.html).includes(x)));
ok('no em or en dashes', !/[–—]/.test(text(a.html) + a.subject));
ok('Coach Finder goes when the gift ends', text(a.html).includes('use Coach Finder'));
const g = giftEndingEmail({ firstName: 'Jade', endsOn: future, upgradeUrl: url, keepsFinder: true });
ok('an older account keeps Coach Finder, so it isn\'t mentioned', !text(g.html).includes('Coach Finder') && text(g.html).includes("more than 10 schools or see camp prices"), text(g.html).match(/You just[^.]+\./)?.[0]);
const p = giftEndingEmail({ firstName: 'Jordan', parent: true, endsOn: future, upgradeUrl: url });
ok('a parent-run account says "Hi," and names the athlete', text(p.html).includes('Hi,') && !text(p.html).includes('Hi Jordan') && p.html.includes('Jordan’s account'));

if (failures) {
  console.log(`\n${failures} plan access check(s) failed`);
  process.exit(1);
}
console.log('plan access: all good');

{
  const { giftEndingEmail: g } = await import('../lib/emails/gift-ending.js');
  const dec21 = g({ firstName: 'A', endsOn: '2026-12-22T02:03:00Z', upgradeUrl: '#' });
  const dec28 = g({ firstName: 'A', endsOn: '2026-12-29T02:03:00Z', upgradeUrl: '#' });
  ok('a gift ending Dec 21 offers a finals week', dec21.html.includes('Busy with finals'));
  ok('an extended gift ending Dec 28 does not', !dec28.html.includes('Busy with finals'));
}
