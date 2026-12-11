import { notFound } from 'next/navigation';
import { createAdminClient } from '@/lib/supabase-admin';
import { giftForCode, showCode, GIFT_MONTHS } from '@/lib/season-gift';
import PrintButton from './PrintButton';
import styles from '../gift.module.css';

export const metadata = { title: 'Season Pass gift card | RecruitGrid', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

// The printable gift card (Dec 2026). Anyone with the code can see it, the
// same as anyone holding the paper card.
export default async function GiftCard({ searchParams }) {
  const { c } = await searchParams;
  const g = await giftForCode(createAdminClient(), c);
  if (!g) notFound();
  const to = String(g.recipient_name || '').trim();
  return (
    <main className={styles.print}>
      <div className={styles.printBar}>
        <span>Print this page and fold it into a card or a stocking.</span>
        <PrintButton className={styles.gold} />
      </div>
      <div className={styles.giftCard}>
        <div className={styles.giftTop}>
          <div className={styles.giftLogo}>RECRUITGRID</div>
          <div className={styles.giftTitle}>{to ? `${to}, you've got` : "You've got"} a Season Pass 🎁</div>
        </div>
        <div className={styles.giftBody}>
          {g.note && <div className={styles.note}>{g.note}</div>}
          <p className={styles.cardText}>
            {`${GIFT_MONTHS} months of everything in RecruitGrid Athlete: every college coach in your sport with their email address, every verified camp and as many schools on your list as you want.`}
          </p>
          <p className={styles.cardText}>
            <b>{`The ${GIFT_MONTHS} months start when you do,`}</b>{' so you can save it for camp season. It doesn’t expire.'}
          </p>
          <p className={styles.cardText}>Go to <b>recruitgrid.app/redeem</b> and enter:</p>
          <div className={styles.code}>{showCode(g.code)}</div>
          {g.buyer_name && <p className={styles.cardText} style={{ marginTop: 16 }}>{`From ${g.buyer_name}`}</p>}
        </div>
      </div>
    </main>
  );
}
