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

const COMPARE = [
  ['Coaches on the list', '10', 'Unlimited'],
  ['Coach email addresses', 'First 10 schools', 'Every school'],
  ['Coach Finder: every coach by state and division', '–', '✓'],
  ['Verified camp list', 'Next 45 days', 'All season'],
  ['Film uploads', '2', 'Unlimited'],
  ['Spreadsheet import', '–', '✓'],
  ['Email templates, reminders, Sunday parent update', '✓', '✓'],
];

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
      {/* Free next to Athlete, so a parent sees what the money changes. The
          rows match the pricing table (lib/plans.js) and the app's limits. Not
          a link to /pricing: a plan bought there lands on a new account, not
          on the athlete's. */}
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5, background: '#fff', border: '1px solid var(--line)', borderRadius: 10, overflow: 'hidden' }}>
        <thead>
          <tr style={{ background: 'var(--ink)', color: '#fff' }}>
            <th style={{ textAlign: 'left', padding: '9px 12px', fontWeight: 600 }}>{`What ${first === 'your athlete' ? 'your athlete' : first} gets`}</th>
            <th style={{ padding: '9px 10px', fontWeight: 600, color: '#c9c9cf' }}>Free</th>
            <th style={{ padding: '9px 10px', fontWeight: 700, color: 'var(--gold)' }}>Athlete</th>
          </tr>
        </thead>
        <tbody>
          {COMPARE.map(([what, free, paid]) => (
            <tr key={what} style={{ borderTop: '1px solid #edeef0' }}>
              <td style={{ padding: '8px 12px' }}>{what}</td>
              <td style={{ textAlign: 'center', color: 'var(--sub)', padding: '8px 6px' }}>{free}</td>
              <td style={{ textAlign: 'center', fontWeight: 600, padding: '8px 6px', color: paid === '✓' ? '#a87d1f' : 'var(--ink)' }}>{paid}</td>
            </tr>
          ))}
        </tbody>
      </table>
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
