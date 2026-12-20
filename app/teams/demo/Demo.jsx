'use client';

import { useState } from 'react';
import Link from 'next/link';
import CoachTeam from '@/app/app/CoachTeam';
import { qrSvg } from '@/lib/qr';
import styles from './demo.module.css';

const SAMPLE_QR = qrSvg('https://recruitgrid.app/teams', { size: 150 });

const START = '/signin?intent=coach';
const mk = (id, name, gy, pos, shared, n, note, profile = true) => ({ id, name, gradYear: gy, position: pos, profile: profile ? '#team-page' : '', shared, ...(shared ? { numbers: n, week: {}, note } : {}) });

// Made-up team. Names are samples, never real athletes.
const DEMO = {
  team: { id: 'demo', name: 'Sample Elite 17U', code: 'K7Q2XM', slug: 'demo', weeklyEmail: true },
  season: { plan: 'Team/Club Pass', status: 'active', end: '2027-04-19T18:00:00Z' },
  totals: { published: 7, sharing: 6, emailed: 48, replies: 9, camps: 14 },
  members: [
    mk('1', 'Jordan Smith', 2027, 'PG', true, { schools: 18, emailed: 12, replies: 3, camps: 3 }, { tone: 'go', text: 'Emailed 4 coaches' }),
    mk('2', 'Avery Johnson', 2027, 'SF', true, { schools: 15, emailed: 10, replies: 2, camps: 2 }, { tone: 'go', text: 'Got a reply' }),
    mk('3', 'Morgan Reyes', 2028, 'C', true, { schools: 12, emailed: 9, replies: 2, camps: 4 }, { tone: 'go', text: 'Tracked 2 camps' }),
    mk('4', 'Casey Lee', 2027, 'SG', true, { schools: 10, emailed: 8, replies: 1, camps: 2 }, { tone: 'go', text: 'Sent a questionnaire' }),
    mk('5', 'Riley Brooks', 2028, 'PF', true, { schools: 8, emailed: 6, replies: 1, camps: 1 }, { tone: 'nudge', text: 'Quiet 2 weeks' }),
    mk('6', 'Taylor Brooks', 2029, 'G', true, { schools: 4, emailed: 0, replies: 0, camps: 2 }, { tone: 'nudge', text: 'No emails yet' }, false),
    mk('7', 'Drew Kim', 2027, 'G', false),
    mk('8', 'Sam Patel', 2028, 'F', false, null, null, false),
    mk('9', 'Quinn Walker', 2029, 'W', false),
  ],
  updates: [
    { id: 'u1', body: 'Send your updated schedule to 3 coaches on your list this week. The camp list has new spring dates.', created_at: '2026-12-14T18:00:00Z', seen: 7 },
    { id: 'u2', body: 'Welcome to RecruitGrid! Join the team, publish your profile and add your film.', created_at: '2026-12-02T18:00:00Z', seen: 9 },
  ],
};
const SHOWCASE = [
  ['Jordan Smith', 'PG', 2027, '6’1”'], ['Avery Johnson', 'SF', 2027, '6’4”'], ['Casey Lee', 'SG', 2027, '6’0”'],
  ['Drew Kim', 'G', 2027, '5’11”'], ['Morgan Reyes', 'C', 2028, '6’7”'], ['Riley Brooks', 'PF', 2028, '6’5”'],
];

export default function Demo() {
  const [loadedAt] = useState(() => Date.parse('2026-12-19T18:00:00Z'));
  const [share, setShare] = useState(true);
  const [show, setShow] = useState(true);

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.wrap}>
          <div className={styles.eyebrow}>Team plan · live demo</div>
          <h1 className={styles.title}>See your whole team’s recruiting in one place.</h1>
          <p className={styles.lead}>
            This is the real coach view with a sample team. Click around: post an update, remove an athlete or open the
            team page. Nothing is saved, and the athletes are made up.
          </p>
          <div className={styles.heroBtns}>
            <Link href={START} className={styles.gold}>Start your team</Link>
            <Link href="/teams" className={styles.ghost}>How the Team plan works</Link>
          </div>
        </div>
      </section>

      <section className={styles.block}>
        <div className={styles.wrap}>
          <div className={styles.step}>1 · What the coach sees</div>
          <div className={styles.frame}>
            <CoachTeam
              demo={DEMO}
              sport="Basketball"
              loadedAt={loadedAt}
              links={{ page: '#team-page', qr: '#qr-sheet' }}
              onRenew={() => { window.location.href = START; }}
            />
          </div>
        </div>
      </section>

      <section className={styles.block}>
        <div className={`${styles.wrap} ${styles.two}`}>
          <div>
            <div className={styles.step}>2 · What each athlete sees</div>
            <h2 className={styles.h2}>Your updates land on their Today list.</h2>
            <p className={styles.p}>
              Athletes choose what you can see. Sharing is off until they turn it on, and it’s counts only: never which
              schools, which coaches or what they wrote.
            </p>
          </div>
          <div className={styles.phone}>
            <div className="coach-update">
              <div className="lab">From your coach</div>
              <p>Send your updated schedule to 3 coaches on your list this week. The camp list has new spring dates.</p>
              <small>Sample Elite 17U · Dec 14</small>
            </div>
            <div className="migrate-prompt">
              <label className="team-switch">
                <span>
                  <b>Share my progress with my coach</b>
                  <span className="hint" style={{ display: 'block' }}>
                    Your coach sees how many schools are on your list, how many coaches you’ve emailed, replies and camps
                    you track. Never which schools or coaches, what you wrote, replies, notes or film.
                  </span>
                </span>
                <input type="checkbox" checked={share} onChange={(e) => setShare(e.target.checked)} />
              </label>
              <label className="team-switch">
                <span>
                  <b>Show me on the team page</b>
                  <span className="hint" style={{ display: 'block' }}>
                    The page your coach shares at tournaments, with your photo, position, grad year, height and a link
                    to your profile.
                  </span>
                </span>
                <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
              </label>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.block}>
        <div className={`${styles.wrap} ${styles.two}`}>
          <div>
            <div className={styles.step}>3 · Every Sunday</div>
            <h2 className={styles.h2}>A short team email, so you don’t have to log in to know.</h2>
            <p className={styles.p}>Who emailed coaches, new replies and who might need a nudge. One click turns it off.</p>
          </div>
          <div className={styles.email}>
            <div className={styles.emailHead}><small>RECRUITGRID</small><b>Your team this week</b><span>Sample Elite 17U</span></div>
            <div className={styles.emailBody}>
              <div className={styles.tiles}><div><b>11</b>coaches emailed</div><div><b>3</b>new replies</div><div><b>4</b>camps added</div></div>
              <div className={styles.emailLabel}>Good weeks</div>
              <div className={styles.emailRow}>Jordan: emailed 4 coaches</div>
              <div className={styles.emailRow}>Avery: got a reply</div>
              <div className={styles.emailLabel}>Might need a nudge</div>
              <div className={styles.emailRow}>Taylor hasn’t emailed a college coach yet</div>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.block} id="team-page">
        <div className={styles.wrap}>
          <div className={styles.step}>4 · For tournaments</div>
          <h2 className={styles.h2}>A team page college coaches can open in one tap.</h2>
          <p className={styles.p}>Only athletes who publish a profile and choose to appear are listed.</p>
          <div className={styles.showcase}>
            <div className={styles.scHead}><b>Sample Elite 17U</b><span>Basketball · Recruiting profiles</span></div>
            <div className={styles.grid}>
              {SHOWCASE.map(([n, p, g, h]) => (
                <div key={n} className={styles.card}>
                  <span className={styles.initials}>{n.split(' ').map((w) => w[0]).join('')}</span>
                  <b>{n}</b>
                  <span>{`${p} · Class of ${g} · ${h}`}</span>
                  <span className={styles.open}>View profile →</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className={styles.block} id="qr-sheet">
        <div className={`${styles.wrap} ${styles.two}`}>
          <div>
            <div className={styles.step}>5 · Print it</div>
            <h2 className={styles.h2}>A QR sheet for the bench and the parent table.</h2>
            <p className={styles.p}>One page with your team name and a code that opens your team page. Every team gets one.</p>
          </div>
          <div className={styles.sheet}>
            <small>BASKETBALL · RECRUITING PROFILES</small>
            <b>Sample Elite 17U</b>
            <span className={styles.qrBox} dangerouslySetInnerHTML={{ __html: SAMPLE_QR }} />
            <span className={styles.qrUrl}>recruitgrid.app/team/your-team</span>
            <span className={styles.qrNote}>Scan this sample: it opens our Teams page.</span>
          </div>
        </div>
      </section>

      <section className={styles.end}>
        <div className={styles.wrap}>
          <div className={styles.endTitle}>Ready to set up your team?</div>
          <p className={styles.endP}>Team / Club plan: $360 a season for up to 12 athletes, about $30 each. Every athlete gets the full plan.</p>
          <div className={styles.heroBtns}>
            <Link href={START} className={styles.gold}>Start your team</Link>
            <a href="mailto:info@recruitgrid.app?subject=School%20or%20club%20plan" className={styles.ghostDark}>A school or more than 12 athletes? Email us</a>
          </div>
        </div>
      </section>
    </main>
  );
}
