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
//
// Dec 2026 redesign (mockup: Desktop/recruitgrid-graphics/mockups/overhaul/
// pricing.html): the warm public look, the three everyday plans side by
// side and the occasional ones below. No "Most popular" badge: with a
// handful of paying families that isn't something we can say yet. The
// yearly plan is set apart by a warmer background only.

const plan = (id) => PLANS.find((p) => p.id === id);
const MAIN = ['free', 'annual', 'monthly'].map(plan).filter(Boolean);
const season = plan('season');
const team = plan('team');

// "per year" reads better as "a year" next to a big serif price.
const cadence = (p) =>
  p.id === 'free' ? '' : String(p.cadence || '').replace(/^per /, 'a ').replace(/^4 months$/, 'for 4 months');

const QA = [
  ['Do I need a credit card to start?', 'No. The Free plan only asks for an email address.'],
  [
    'Can I cancel a paid plan?',
    'Yes, any time from My Info. Payments go through Stripe, so your card details never touch our site.',
  ],
  [
    'Who sees my athlete’s profile?',
    'Only people you send the link to. It’s hidden from Google and private until you publish it.',
  ],
  [
    'Can a parent and an athlete share one account?',
    'Yes. Either of you can set it up, and a parent can get the Sunday update at their own email.',
  ],
];

export default function PricingPage() {
  return (
    <main className={styles.wrap}>
      <h1>What RecruitGrid costs</h1>
      <p className={styles.lede}>
        You can do the core work on the Free plan: your list, coach emails and the Sunday update. The paid plans add the
        full camp calendar, every coach’s address in your sport and unlimited schools.
      </p>

      <div className={styles.plans}>
        {MAIN.map((p) => (
          <div className={`${styles.plan}${p.highlight ? ` ${styles.pick}` : ''}`} key={p.id}>
            <div className={styles.name}>{p.name}</div>
            <div className={styles.price}>
              {p.price}
              {cadence(p) && <small>{cadence(p)}</small>}
            </div>
            <p className={styles.blurb}>{p.blurb}</p>
            <ul className={styles.feats}>
              {p.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            {/* Everyone starts the same way: an account first, then upgrade
                from inside the app, so checkout can be matched to a real
                user. Linking straight to Stripe from here would create a
                payment with no account attached to it. */}
            <Link className={p.highlight ? styles.btn : styles.btnLine} href="/signin?intent=new">
              {p.id === 'free' ? 'Start on the Free plan' : 'Get started'}
            </Link>
          </div>
        ))}
      </div>

      <div className={styles.others}>
        {season && (
          <div className={styles.other}>
            <b>{season.name} · {season.price} for 4 months</b>
            <p>Everything in Athlete for camp season. It ends on its own, so there’s nothing to cancel.</p>
            <Link href="/signin?intent=new">Get started →</Link>
          </div>
        )}
        {team && (
          <div className={styles.other}>
            <b>{team.name} · {team.price} {team.cadence}</b>
            <p>{team.blurb} One invoice for the program. Coaches see their team’s progress, post updates and get a team page for tournaments.</p>
            <Link href="/teams/demo">Try the live demo →</Link>
            <span className={styles.sep}> · </span>
            <Link href="/teams" className={styles.quiet}>How it works</Link>
            <p className={styles.more}>
              More than 12 athletes or a school program? <a href="mailto:info@recruitgrid.app?subject=School%20or%20club%20plan">Email us</a>.
            </p>
          </div>
        )}
        {/* The Season Pass as a gift (Dec 2026, /gift): bought without an
            account, started by the athlete when they're ready. */}
        {season && (
          <div className={styles.other}>
            <b>Give a Season Pass</b>
            <p>{season.price} for 4 months of everything in Athlete. They start it when they’re ready.</p>
            <Link href="/gift">Give one →</Link>
          </div>
        )}
      </div>

      <div className={styles.qa}>
        {QA.map(([q, a]) => (
          <div key={q}>
            <b>{q}</b>
            <p>{a}</p>
          </div>
        ))}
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
    </main>
  );
}
