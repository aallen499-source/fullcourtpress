import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getShowcase, initials } from '@/lib/team-showcase';
import styles from './team.module.css';

// The team page a club coach shares at tournaments (Dec 19 2026). Only
// athletes who chose to appear here; see lib/team-showcase.js.

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await getShowcase(slug);
  return {
    title: data ? `${data.team.name} | RecruitGrid` : 'Team not found',
    description: data ? `Recruiting profiles for ${data.team.name}.` : undefined,
    // Pages about minors stay out of search (same rule as athlete profiles).
    robots: { index: false, follow: false },
  };
}

export default async function TeamShowcase({ params }) {
  const { slug } = await params;
  const data = await getShowcase(slug);
  if (!data) notFound();
  const { team, athletes } = data;

  return (
    <main className={styles.page}>
      <header className={styles.head}>
        <div className={styles.wrap}>
          <div className={styles.label}>{team.sport ? `${team.sport} · ` : ''}Recruiting profiles</div>
          <h1 className={styles.name}>{team.name}</h1>
          <p className={styles.sub}>Tap an athlete to see their film, stats, schedule and contact details.</p>
        </div>
      </header>
      <div className={styles.wrap}>
        {athletes.length === 0 ? (
          <p className={styles.empty}>No athletes on this page yet. Profiles show here once athletes publish them and choose to appear.</p>
        ) : (
          <div className={styles.grid}>
            {athletes.map((a) => (
              <Link key={a.id} href={`/${a.public_slug}`} className={styles.card}>
                {a.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.avatar_url} alt="" className={styles.photo} />
                ) : (
                  <span className={styles.initials}>{initials(a.name)}</span>
                )}
                <b className={styles.who}>{a.name}</b>
                <span className={styles.meta}>{[a.position, a.grad_year ? `Class of ${a.grad_year}` : '', a.height].filter(Boolean).join(' · ')}</span>
                {a.school && <span className={styles.meta}>{[a.school, a.school_state].filter(Boolean).join(', ')}</span>}
                <span className={styles.open}>View profile →</span>
              </Link>
            ))}
          </div>
        )}
        <p className={styles.foot}>
          Athletes choose whether they appear here. Profiles by <Link href="/">RecruitGrid</Link>.
        </p>
      </div>
    </main>
  );
}
