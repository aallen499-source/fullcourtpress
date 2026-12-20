import { notFound } from 'next/navigation';
import { getShowcase } from '@/lib/team-showcase';
import { qrSvg } from '@/lib/qr';
import PrintButton from './PrintButton';
import styles from './qr.module.css';

// The printable QR sheet for a team (Dec 19 2026): one page with the team
// name and a QR code to /team/<slug>, for the bench, the parent table or a
// program. The code is drawn here by lib/qr.js.

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await getShowcase(slug);
  return { title: data ? `${data.team.name} QR sheet | RecruitGrid` : 'Team not found', robots: { index: false, follow: false } };
}

export default async function TeamQr({ params }) {
  const { slug } = await params;
  const data = await getShowcase(slug);
  if (!data) notFound();
  const svg = qrSvg(data.url, { size: 360 });
  return (
    <main className={`${styles.page} qr-print-page`}>
      <div className={styles.bar}><PrintButton /></div>
      <section className={styles.sheet}>
        <div className={styles.label}>{data.team.sport ? `${data.team.sport} · ` : ''}Recruiting profiles</div>
        <h1 className={styles.name}>{data.team.name}</h1>
        <p className={styles.lead}>Scan for every athlete’s film, stats, schedule and contact details.</p>
        <div className={styles.qr} dangerouslySetInnerHTML={{ __html: svg }} />
        <div className={styles.url}>{data.url.replace('https://', '')}</div>
        <div className={styles.brand}>RecruitGrid</div>
      </section>
    </main>
  );
}
