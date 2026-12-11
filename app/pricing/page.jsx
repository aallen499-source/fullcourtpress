import Link from 'next/link';
import { PLANS, COMPARISON } from '@/lib/plans';
import styles from './pricing.module.css';

export const metadata = {
  title: 'Pricing | RecruitGrid',
  description:
    'Public pricing for RecruitGrid. Start free with no credit card. Paid plans add the verified camp list and unlimited roster and film.',
};

// Pricing lives on its own page, reachable without an account, on purpose —
// nobody should have to sign up to find out what something costs. Reads the
// same PLANS config the in-app Plans tab uses so the two can't drift.
export default function PricingPage() {
  return (
    <main className={`${styles.wrap} dark-page`}>
      <div className={styles.inner}>
        <Link className={styles.back} href="/">
          ← RecruitGrid
        </Link>

        <h1 className={styles.title}>Simple pricing</h1>
        <p className={styles.lede}>
          Start free, no credit card. Coach links, email templates, profile alerts and reminders are all on the free plan.
          Upgrade for the full verified camp list and unlimited roster and film.
        </p>

        <div className={styles.grid}>
          {PLANS.map((p) => (
            <div className={`${styles.card}${p.highlight ? ' ' + styles.featured : ''}`} key={p.id}>
              {p.highlight && <div className={styles.flag}>Most popular</div>}
              <div className={styles.name}>{p.name}</div>
              <div className={styles.price}>
                {p.price}
                <span> {p.cadence}</span>
              </div>
              <div className={styles.blurb}>{p.blurb}</div>
              <ul className={styles.feats}>
                {p.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              {/* Everyone starts the same way — an account first, then upgrade
                  from inside the app, so checkout can be matched to a real
                  user. Linking straight to Stripe from here would create a
                  payment with no account attached to it. */}
              <Link className={p.highlight ? styles.ctaGold : styles.ctaGhost} href="/signin?intent=new">
                {p.id === 'free' ? 'Start free' : 'Get started'}
              </Link>
            </div>
          ))}
        </div>

        {/* The Season Pass as a gift (Dec 2026, /gift): bought without an
            account, started by the athlete when they're ready. */}
        <div className={styles.giftStrip}>
          <span className={styles.giftEmoji} aria-hidden="true">🎁</span>
          <p>
            <b>Give a Season Pass.</b>
            {` ${PLANS.find((p) => p.id === 'season')?.price} for 4 months of everything in Athlete. They start it when they’re ready, so it can wait for camp season.`}
          </p>
          <Link className={styles.ctaGold} href="/gift">Give it</Link>
        </div>

        <h2 className={styles.tableTitle}>Compare plans</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Feature</th>
                {COMPARISON.columns.map((c) => (
                  <th scope="col" key={c}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARISON.rows.map(([label, ...cells]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {cells.map((cell, i) => (
                    <td key={COMPARISON.columns[i]}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className={styles.foot}>
          Paid plans are billed through Stripe, so card details never touch this site. You can cancel or downgrade any
          time from My Info once you&apos;re signed in. Questions?{' '}
          <a href="mailto:info@recruitgrid.app">info@recruitgrid.app</a>
        </p>
      </div>
    </main>
  );
}
