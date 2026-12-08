import Link from 'next/link';
import { createAdminClient } from '@/lib/supabase-admin';
import { STRIPE_LINKS } from '@/lib/plans';
import { verifyUpgradeToken, checkoutUrl } from '@/lib/parent-upgrade';
import { hasPaidPlan } from '@/lib/plan-access';

// Where the "Upgrade <name>'s account" button in the parent email lands
// (lib/emails/parent-upgrade.js). The parent picks month or year here and
// goes to Stripe with the athlete's account id attached, so the plan lands on
// the athlete's account whatever email the parent pays with.
//
// Shows the athlete's first name and nothing else from the account, and only
// for a correctly signed link.

export const metadata = { title: 'Upgrade an account', robots: { index: false, follow: false } };

// The sign-in page's layout (.auth-wrap): centred, the display font for the
// heading. Text with a name in it is built as one string, because Next's
// compiler can drop the space after {expr} when the line holds an entity.

function Problem({ children }) {
  return (
    <main className="auth-wrap">
      <h1>{children}</h1>
      <p className="muted">
        {"Open the link straight from the email. If it still doesn't work, email "}
        <a href="mailto:info@recruitgrid.app">info@recruitgrid.app</a>
        {" and I'll sort it out by hand."}
      </p>
    </main>
  );
}

export default async function UpgradePage({ searchParams }) {
  const { t } = await searchParams;
  let userId = null;
  try {
    userId = verifyUpgradeToken(typeof t === 'string' ? t : '');
  } catch (e) {
    console.error('upgrade page: could not check the link:', e);
  }
  if (!userId) return <Problem>This link is missing part of its code</Problem>;

  const admin = createAdminClient();
  const [profileRes, subRes] = await Promise.all([
    admin.from('profiles').select('name').eq('id', userId).maybeSingle(),
    admin.from('subscriptions').select('status, plan, current_period_end').eq('user_id', userId).maybeSingle(),
  ]);
  if (!profileRes.data) return <Problem>We couldn&apos;t find that account</Problem>;

  const first = String(profileRes.data.name || '').trim().split(/\s+/)[0] || 'your athlete';
  const owner = first === 'your athlete' ? 'your athlete’s' : `${first}’s`;

  // A plan that has ended, or the two-week gift, still leaves something to buy
  // (lib/plan-access.js), so only a current paid plan stops the page here.
  if (hasPaidPlan(subRes.data)) {
    return (
      <main className="auth-wrap">
        <h1>{`${owner.charAt(0).toUpperCase()}${owner.slice(1)} account already has a paid plan`}</h1>
        <p className="muted">
          {"There's nothing more to pay. If that doesn't look right, email "}
          <a href="mailto:info@recruitgrid.app">info@recruitgrid.app</a>.
        </p>
      </main>
    );
  }

  const line = { display: 'block', textAlign: 'center', textDecoration: 'none', padding: '0.75rem 1rem', borderRadius: 9999, fontWeight: 700 };
  return (
    <main className="auth-wrap">
      <h1>{`Upgrade ${owner} account`}</h1>
      <p className="muted">
        {`The plan goes on ${owner} RecruitGrid account. You pay with your own card and email, and you don't need an account of your own.`}
      </p>
      <ul className="muted" style={{ margin: 0, paddingLeft: 20, lineHeight: 1.8 }}>
        <li>Unlimited schools and film uploads</li>
        <li>Coach Finder: every coach in the sport, by state and division, with addresses</li>
        <li>The full verified camp list, all season</li>
        <li>Spreadsheet import</li>
      </ul>
      <a href={checkoutUrl(STRIPE_LINKS.monthly, userId)} style={{ ...line, background: 'var(--gold)', color: 'var(--turf)' }}>
        $12 a month
      </a>
      <a href={checkoutUrl(STRIPE_LINKS.annual, userId)} style={{ ...line, border: '1px solid var(--line)', color: 'var(--ink)', background: '#fff' }}>
        $79 for the year (saves $65)
      </a>
      <p className="muted small">
        Checkout is on Stripe, so card details never touch RecruitGrid. Cancel any time.
      </p>
      <p className="muted small">
        <Link href="/">About RecruitGrid</Link>
      </p>
    </main>
  );
}
