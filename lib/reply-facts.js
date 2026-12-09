// The "plan" part of what the reply helper hands Claude (added 2026-12-08):
// what the family has today, what the full plan adds and the prices, all from
// the site's own sources so an answer about cost can't drift from /pricing.

import { isGiftPlan, hasPaidAccess, hasPaidPlan, renewsOnItsOwn } from './plan-access.js';
import { PLANS } from './plans.js';
import { GRANDFATHER_BEFORE } from './coach-finder.js';
import { FREE_COACH_LIMIT } from './outreach.js';

const day = (iso) =>
  new Date(iso).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'America/Los_Angeles' });

export function planFacts(sub, { createdAt = null, now = Date.now() } = {}) {
  const plan = (id) => PLANS.find((p) => p.id === id);
  const prices = ['annual', 'monthly', 'season'].map((id) => {
    const p = plan(id);
    return id === 'season'
      ? `${p.name}: ${p.price} once for ${p.cadence}, does not renew`
      : `${p.name}: ${p.price} ${p.cadence}, cancel any time`;
  });
  const keepsCoachFinder = Date.parse(createdAt || '') < Date.parse(GRANDFATHER_BEFORE);
  const fullPlanAdds = [
    ...(keepsCoachFinder ? [] : ['Coach Finder']),
    `more than ${FREE_COACH_LIMIT} coaches`,
    'camp prices and sign-up links',
    'unlimited video uploads',
  ];

  if (sub && isGiftPlan(sub.plan) && hasPaidAccess(sub, now)) {
    return {
      now: 'A two-week gift of the full Athlete plan from Angela, with no card',
      giftEnds: day(sub.current_period_end),
      afterTheGift: `the Free plan, up to ${FREE_COACH_LIMIT} coaches, and everything they added stays`,
      fullPlanAdds,
      keepsCoachFinder,
      prices,
    };
  }
  if (sub && hasPaidPlan(sub, now)) {
    return {
      now: `Paying for ${sub.plan}`,
      ...(sub.current_period_end
        ? renewsOnItsOwn(sub.plan) ? { renews: day(sub.current_period_end) } : { ends: day(sub.current_period_end) }
        : {}),
      prices,
    };
  }
  return { now: `Free plan, up to ${FREE_COACH_LIMIT} coaches`, fullPlanAdds, keepsCoachFinder, prices };
}
