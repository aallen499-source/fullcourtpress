// Single source of truth for pricing.
//
// This config used to be duplicated by hand in app/app/page.jsx (the in-app
// Plans tab) and in public/recruitgrid-app.html (the landing page), and
// they drifted — the landing copy still advertised "All 7 email templates"
// long after there were 10. Adding a /pricing page would have made a third
// copy, so it lives here instead.

// Stripe hosts checkout, so card details never touch this site.
export const STRIPE_LINKS = {
  annual: 'https://buy.stripe.com/dRm8wP7picbTdGy5ke0Fi02',
  monthly: 'https://buy.stripe.com/28EbJ16ledfXbyq8wq0Fi08', // Athlete Monthly, $12, created 2026-11-10
  season: 'https://buy.stripe.com/cNi7sLgZSa3LcCucMG0Fi03',
  team: 'https://buy.stripe.com/dRmbJ14d6gs9byq6oi0Fi06',
};

// The free-tier numbers here are copy. What actually enforces them is the
// insert policies in supabase/21-enforce-free-limits.sql and
// supabase/22-free-unlimited-film-links.sql — change both.
// What a reader sees for a stored plan name. The yearly Stripe product is
// still called "Athlete" (renaming it would touch live subscriptions), but
// next to "Athlete Monthly" and "Season Pass" a bare "Athlete" read as a
// fourth thing, so it shows as "Athlete Yearly" (2026-12-13). Everything else
// shows as stored.
export function planLabel(plan) {
  return String(plan || '').trim().toLowerCase() === 'athlete' ? 'Athlete Yearly' : (plan || '');
}

export const PLANS = [
  {
    id: 'free', name: 'Free', price: '$0', cadence: 'forever',
    blurb: 'Everything you need to get started and stay organized.',
    features: ['Up to 10 coaches, with links to each school’s coaching staff', 'All 13 email templates, and writing to several coaches at once', 'Alerts when a coach opens your profile', 'Next-step reminders, daily to-do list and monthly checklist', 'Sunday update for a parent', 'Unlimited YouTube & Hudl film links, 2 uploaded videos'],
  },
  {
    id: 'annual', name: 'Athlete Yearly', price: '$79', cadence: 'per year', highlight: true,
    blurb: 'Less than one camp registration. Cancel anytime.',
    features: ['Coach Finder: every coach in your sport, by state and division, with addresses', 'Every verified camp, boys and girls', 'Unlimited coaches', 'Unlimited video uploads', 'Shareable single-clip links', 'Spreadsheet import'],
  },
  // Month to month for the family that just hit the ten-coach cap and is
  // not ready to commit to a year. The button says "Coming soon" until
  // STRIPE_LINKS.monthly is set; the Stripe product and price nickname must
  // both be named "Athlete Monthly", because the webhook names the plan
  // after whichever of those it sees, and the Plans tab matches on "month".
  {
    id: 'monthly', name: 'Athlete Monthly', price: '$12', cadence: 'per month',
    blurb: 'Everything in Athlete Yearly, month to month. Cancel any time.',
    features: ['Everything in Athlete Yearly', 'Cancel in one click, no questions'],
  },
  {
    id: 'season', name: 'Season Pass', price: '$39', cadence: '4 months',
    blurb: 'For camp season only. Does not auto-renew.',
    features: ['Everything in Athlete Yearly', 'Expires on its own, nothing to cancel'],
  },
  {
    id: 'team', name: 'Team / Club', price: '$360', cadence: 'per season',
    blurb: 'Up to 12 athletes on one roster. About $30 each.',
    features: ['Everything in Athlete Yearly, for every athlete', 'One invoice for the program', 'Coach/director overview'],
  },
];

// Feature-by-feature grid for the pricing page. Deliberately compares our own
// plans and nothing else: naming a competitor's price on a commercial page is
// a claim we'd have to keep accurate and be able to defend, and it goes stale
// the moment they change it.
//
// "Email coaches" is phrased as *drafts* on purpose. The app opens a
// pre-filled message in the athlete's own mail client — it never sends on
// their behalf. Saying "message coaches" would contradict the disclosure on
// the landing page and overstate what this does.
export const COMPARISON = {
  columns: ['Free', 'Athlete', 'Monthly', 'Season Pass', 'Team / Club'],
  rows: [
    ['Coach roster', '10 coaches', 'Unlimited', 'Unlimited', 'Unlimited', 'Unlimited'],
    // Two lines on purpose. The address for a school you add is free for
    // everyone and was announced that way; searching all of them is paid.
    // Since Dec 8 2026 the Free plan's is ten schools, ever (lib/coach-reveals.js),
    // so deleting and re-adding coaches cannot walk the whole directory.
    ['Coach’s address on schools you add', 'First 10 schools', 'Yes', 'Yes', 'Yes', 'Yes'],
    ['Coach Finder (40,000+ coaches, by state and division)', 'No', 'Yes', 'Yes', 'Yes', 'Yes'],
    ['Email templates + drafts', 'All 13', 'All 13', 'All 13', 'All 13', 'All 13'],
    ['Coaching staff links (1,200+ colleges)', 'Yes', 'Yes', 'Yes', 'Yes', 'Yes'],
    ['“Coach opened your profile” alerts', 'Yes', 'Yes', 'Yes', 'Yes', 'Yes'],
    ['Next-step reminders + daily to-do list', 'Yes', 'Yes', 'Yes', 'Yes', 'Yes'],
    ['Monthly checklist + Sunday parent update', 'Yes', 'Yes', 'Yes', 'Yes', 'Yes'],
    ['YouTube / Hudl film links', 'Unlimited', 'Unlimited', 'Unlimited', 'Unlimited', 'Unlimited'],
    ['Uploaded video', '2', 'Unlimited', 'Unlimited', 'Unlimited', 'Unlimited'],
    ['Public recruiting profile', 'Yes', 'Yes', 'Yes', 'Yes', 'Yes'],
    ['College finder (1,577+ programs)', 'Yes', 'Yes', 'Yes', 'Yes', 'Yes'],
    ['Verified camp list', 'Names & dates', 'Yes', 'Yes', 'Yes', 'Yes'],
    ['Shareable single-clip links', 'No', 'Yes', 'Yes', 'Yes', 'Yes'],
    ['Spreadsheet import', 'No', 'Yes', 'Yes', 'Yes', 'Yes'],
    ['Athletes covered', '1', '1', '1', '1', 'Up to 12'],
    ['Auto-renews', 'n/a', 'Yes', 'Yes, cancel any time', 'No', 'No'],
  ],
};
