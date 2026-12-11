import Link from 'next/link';
import { createClient } from '@/lib/supabase-server';
import { createAdminClient } from '@/lib/supabase-admin';
import { giftForCode, cleanCode, showCode, GIFT_MONTHS } from '@/lib/season-gift';
import RedeemBox from './RedeemBox';
import styles from '../gift/gift.module.css';

export const metadata = {
  title: 'Start your Season Pass | RecruitGrid',
  description: 'Got a RecruitGrid Season Pass as a gift? Start it here with your gift code.',
  robots: { index: false, follow: true },
};
export const dynamic = 'force-dynamic';

// Where a Season Pass gift is started (Dec 2026): the button in the gift
// email, and the address printed on the card.
export default async function Redeem({ searchParams }) {
  const { c } = await searchParams;
  const code = cleanCode(c);
  const [gift, signedIn] = await Promise.all([
    code ? giftForCode(createAdminClient(), code) : null,
    createClient().then((s) => s.auth.getUser()).then(({ data }) => Boolean(data?.user)).catch(() => false),
  ]);
  const from = gift?.buyer_name || '';
  const to = String(gift?.recipient_name || '').trim().split(/\s+/)[0];
  return (
    <main className={styles.wrap}>
      <div className={styles.inner}>
        <Link className={styles.back} href="/">← RecruitGrid</Link>
        <h1 className={styles.title}>
          {gift && from ? <>{`${from} gave you a `}<em>Season Pass</em> 🎁</> : <>Start your <em>Season Pass</em></>}
        </h1>
        <p className={styles.lede}>
          {`${to ? `${to}, that’s` : 'That’s'} ${GIFT_MONTHS} months of everything in Athlete: every college coach in your sport with their email address, every verified camp and as many schools on your list as you want. The ${GIFT_MONTHS} months start when you press start.`}
        </p>
        <div className={styles.card}>
          {gift?.note && <div className={styles.note}>{gift.note}</div>}
          <RedeemBox initialCode={gift ? showCode(gift.code) : code ? showCode(code) : ''} signedIn={signedIn} used={Boolean(gift?.redeemed_at)} />
        </div>
        <p className={styles.fine}>
          {`Already paying for Athlete? The gift goes on as a $39 credit toward your next renewal. On a Season Pass? It adds ${GIFT_MONTHS} months to the end. Questions? `}
          <a href="mailto:info@recruitgrid.app">info@recruitgrid.app</a>
        </p>
      </div>
    </main>
  );
}
