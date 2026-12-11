import Link from 'next/link';
import { GIFT_MONTHS, GIFT_PRICE, suggestedSendOn, todayPT } from '@/lib/season-gift';
import GiftForm from './GiftForm';
import styles from './gift.module.css';

export const metadata = {
  title: 'Give a Season Pass | RecruitGrid',
  description: `Give an athlete ${GIFT_MONTHS} months of everything in RecruitGrid Athlete for ${GIFT_PRICE}. They start it when they're ready, so it can wait for camp season.`,
  alternates: { canonical: '/gift' },
};

// The dates move every day; the page itself is cheap.
export const revalidate = 600;

export default function GiftPage() {
  return (
    <main className={styles.wrap}>
      <div className={styles.inner}>
        <Link className={styles.back} href="/pricing">← Pricing</Link>
        <h1 className={styles.title}>Give a <em>Season Pass</em></h1>
        <p className={styles.lede}>
          {`${GIFT_MONTHS} months of everything in Athlete: every college coach in their sport with email addresses, every verified camp and unlimited schools on their list. They start it when they’re ready, so a gift today can wait for camp season. It never renews, so there’s nothing for anyone to cancel.`}
        </p>
        <GiftForm today={todayPT()} suggested={suggestedSendOn()} price={GIFT_PRICE} />
        <p className={styles.fine}>
          You pay once at Stripe, so card details never touch this site. You don&apos;t need an account. The gift
          doesn&apos;t expire. Already have a gift code? <Link href="/redeem">Start it here</Link>. Questions?{' '}
          <a href="mailto:info@recruitgrid.app">info@recruitgrid.app</a>
        </p>
      </div>
    </main>
  );
}
