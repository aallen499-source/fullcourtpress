import Link from 'next/link';
import Stripe from 'stripe';
import { createAdminClient } from '@/lib/supabase-admin';
import { recordGift, deliverGift, sendGiftEmail, showCode, longDay, todayPT, GIFT_MONTHS } from '@/lib/season-gift';
import { giftEmails } from '@/lib/emails/season-gift';
import styles from '../gift.module.css';

export const metadata = { title: 'Thank you | RecruitGrid', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

const SESSION = /^cs_(live|test)_[A-Za-z0-9]{10,200}$/;

// Where Stripe sends a gift buyer after paying. Records the gift from the paid
// session (the webhook does the same, keyed on the session, so once) so the
// card and code show at once.
async function loadGift(id) {
  if (!SESSION.test(id || '') || !process.env.STRIPE_SECRET_KEY) return null;
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const session = await stripe.checkout.sessions.retrieve(id);
    const admin = createAdminClient();
    const gift = await recordGift(admin, session);
    if (gift) await deliverGift(admin, gift, { send: sendGiftEmail, emails: giftEmails });
    return gift;
  } catch (e) {
    console.error('gift thanks:', e?.message || e);
    return null;
  }
}

export default async function GiftThanks({ searchParams }) {
  const { s } = await searchParams;
  const g = await loadGift(s);
  const to = String(g?.recipient_name || '').trim().split(/\s+/)[0] || 'your athlete';
  return (
    <main className={styles.wrap}>
      <div className={styles.inner}>
        <Link className={styles.back} href="/">← RecruitGrid</Link>
        {!g ? (
          <>
            <h1 className={styles.title}>Thank you</h1>
            <p className={styles.lede}>
              Your payment went through at Stripe. We&apos;re finishing your gift and will email you the details and the gift
              code in the next few minutes. Nothing arrived within the hour? Write to{' '}
              <a href="mailto:info@recruitgrid.app" style={{ color: 'var(--gold)' }}>info@recruitgrid.app</a>.
            </p>
          </>
        ) : (
          <>
            <h1 className={styles.title}>Your gift for <em>{to}</em> is set 🎁</h1>
            <p className={styles.lede}>
              {g.delivery === 'print'
                ? `Print the card and give it to ${to} whenever you like.`
                : g.send_on > todayPT()
                  ? `We'll email it to ${to} on ${longDay(g.send_on)}, early in the morning.`
                  : `We just emailed it to ${to}.`}{' '}
              {`${to} starts the ${GIFT_MONTHS} months when they’re ready. We emailed you this code too.`}
            </p>
            <div className={styles.card}>
              <p className={styles.cardText}>Gift code</p>
              <div className={styles.code}>{showCode(g.code)}</div>
              <p className={styles.cardText} style={{ marginTop: 14 }}>
                {`${to} can start it at recruitgrid.app/redeem with this code.`}
              </p>
              <Link className={styles.gold} href={`/gift/card?c=${showCode(g.code)}`}>
                {g.delivery === 'print' ? 'Open the card to print →' : 'Print a card too →'}
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
