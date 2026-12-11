import Link from 'next/link';
import { createAdminClient } from '@/lib/supabase-admin';
import { inviterForCode, cleanInviteCode, INVITE_DAYS } from '@/lib/referrals';
import SaveInvite from './SaveInvite';
import styles from '../../gift/gift.module.css';

// A teammate's invite link (Dec 2026, lib/referrals.js). Shows the inviter's
// first name and nothing else about them. Not for search engines: every page
// here is one person's link.
export const metadata = { title: 'You’re invited to RecruitGrid', robots: { index: false, follow: false } };
export const revalidate = 3600;

export default async function Join({ params }) {
  const { code: raw } = await params;
  const code = cleanInviteCode(raw);
  const inviter = code ? await inviterForCode(createAdminClient(), code).catch(() => null) : null;
  const name = inviter?.firstName || '';
  const next = inviter ? `/app?ref=${code}` : '/app';
  return (
    <main className={styles.wrap}>
      <div className={styles.inner}>
        <Link className={styles.back} href="/">← RecruitGrid</Link>
        <h1 className={styles.title}>{name ? <>{`${name} invited you to `}<em>RecruitGrid</em></> : <>Join <em>RecruitGrid</em></>}</h1>
        <p className={styles.lede}>
          {name ? `${name} uses RecruitGrid to email college coaches and see when they open the profile.` : 'RecruitGrid helps high school athletes email college coaches and see when they open the profile.'}{' '}
          Start with a free account{inviter ? `, plus ${INVITE_DAYS / 7} weeks of Athlete from ${name || 'your teammate'} once you add your first school` : ''}.
        </p>
        <ul className={styles.list}>
          <li>Build your list of colleges and their coaching staffs</li>
          <li>Email coaches and see when they open your profile</li>
          <li>Fill out each school&apos;s recruiting questionnaire</li>
        </ul>
        <form action="/signin" method="get" className={styles.card} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input type="hidden" name="intent" value="new" />
          <input type="hidden" name="next" value={next} />
          <label htmlFor="j-email" className="sr-only">Your email</label>
          <input id="j-email" name="email" type="email" className={styles.input} placeholder="your email" required style={{ flex: '1 1 220px', width: 'auto' }} />
          <button type="submit" className={styles.gold}>Start free</button>
        </form>
        <p className={styles.fine}>
          {name ? `Only ${name}'s first name shows here. Their list, schools and profile stay private.` : 'Free to start. No credit card.'}{' '}
          Already have an account? <Link href="/signin">Sign in</Link>.
        </p>
        {inviter && <SaveInvite code={code} />}
      </div>
    </main>
  );
}
