import Link from 'next/link';
import { PLANS } from '@/lib/plans';
import styles from './teams.module.css';

export const metadata = {
  title: 'Team and club plan | RecruitGrid',
  description:
    'Give every athlete on your club team the full RecruitGrid plan: verified college coach emails, the camp calendar, film and a recruiting profile. $360 a season for up to 12 athletes.',
  alternates: { canonical: '/teams' },
};

// /teams (Dec 19 2026): the Team / Club plan explained for club coaches and
// directors, so a coach can see how it works without emailing first.
// Mockup: Desktop/recruitgrid-graphics/mockups/teams-page. Every line here
// is how the plan works today (lib/team-access.js, supabase/93): 12
// athletes, a 4-month season, access until the coach's season ends,
// renewal carries the team on. No yearly or bigger tiers until a club asks;
// "more than 12" goes to email so nobody buys the wrong thing.
//
// "Start as a club coach" opens sign-up with intent=coach, which starts a
// brand-new account as a club coach on its Team tab (app/app/page.jsx).

const team = PLANS.find((p) => p.id === 'team');
const PRICE = team?.price || '$360';
const START = '/signin?intent=coach';

const GETS = [
  ['Verified coach emails', 'Coach Finder, with each school’s coach and email read from its own staff page, dated.'],
  ['Coach email tools', 'Templates, help writing each email, and alerts when a coach opens their profile.'],
  ['The camp calendar', 'Verified college camps with prices, who can attend and the official sign-up link.'],
  ['Film', 'Uploaded videos and YouTube or Hudl links, right on their profile.'],
  ['Questionnaires', 'Each school’s recruiting questionnaire, with their answers ready to copy.'],
  ['A recruiting profile', 'One link with stats, film, schedule and contact, to send to coaches.'],
];

const QA = [
  [
    'What happens when the season ends?',
    'Your athletes move to the Free plan and keep everything they added. Renew and every athlete on your team gets the new season automatically. Renew early and the new season starts when the current one ends.',
  ],
  ['Can an athlete who already pays join?', 'Yes. Joining never shortens an athlete’s own longer plan.'],
  ['What if an athlete leaves the team?', 'They can leave from their Team page, and their account stays theirs.'],
  ['We have more than 12 athletes.', 'Email info@recruitgrid.app before you pay and we’ll set it up for your whole club.'],
];

export default function TeamsPage() {
  return (
    <main className={styles.wrap}>
      <div className={styles.hero}>
        <div>
          <div className={styles.eyebrow}>For club and team coaches</div>
          <h1>Recruiting tools for your whole roster</h1>
          <p className={styles.lede}>
            Give every athlete on your team the full RecruitGrid plan: verified college coach emails, the camp
            calendar with prices and sign-up links, film and a recruiting profile. One payment from the club, and
            each family runs their own recruiting.
          </p>
          <div className={styles.btns}>
            <Link href={START} className={styles.btn}>Start as a club coach</Link>
            <Link href="/teams/demo" className={`${styles.btn} ${styles.ghost}`}>Try the live demo</Link>
            <a href="/team-guide.pdf" className={`${styles.btn} ${styles.ghost}`} target="_blank" rel="noopener noreferrer">
              Download the one-page guide
            </a>
          </div>
        </div>
        <div className={styles.pricecard}>
          <div className={styles.name}>Team / Club</div>
          <div className={styles.price}>
            {PRICE} <small>per season</small>
          </div>
          <ul>
            <li>Up to 12 athletes, about $30 each</li>
            <li>4 months of the full plan for every athlete</li>
            <li>One payment, and it doesn’t auto-renew</li>
            <li>One invite code for your whole team</li>
          </ul>
          <div className={styles.more}>
            <b>More than 12 athletes or several teams?</b> Email{' '}
            <a href="mailto:info@recruitgrid.app">info@recruitgrid.app</a> and we’ll set it up for your club before
            you pay.
          </div>
        </div>
      </div>

      <section className={styles.section}>
        <h2>How it works</h2>
        <p className={styles.sub}>
          Setup takes a few minutes. Athletes join with a code, and their accounts are upgraded the moment they do.
        </p>
        <div className={styles.steps}>
          <div className={styles.stepcol}>
            <div className={styles.who}>The coach or director</div>
            <h3>Set up your team</h3>
            <ol>
              <li>Sign up and choose <b>“I’m a club/team coach.”</b></li>
              <li>Get the Team plan on the <b>Team</b> tab.</li>
              <li>Name your team and share your <b>invite code</b>.</li>
            </ol>
            <div className={styles.shot} aria-label="Example of the coach's Team page">
              <div className={styles['shot-label']}>What you see</div>
              <div className={styles.hint}>
                <b style={{ color: 'var(--ink)' }}>Sample Elite 17U:</b> share this invite code with your athletes so
                they can join.
              </div>
              <div className={styles.row}>
                <span className={styles.input}>K7Q2XM</span>
                <span className={`${styles.mini} ${styles.ghost}`}>Copy</span>
              </div>
              <div style={{ fontSize: 13, fontWeight: 800, margin: '6px 0 2px' }}>Roster (3)</div>
              <div className={styles.member}><b>Jordan Smith</b><span className={styles.link}>View profile ↗</span></div>
              <div className={styles.member}><b>Avery Johnson</b><span className={styles.link}>View profile ↗</span></div>
              <div className={styles.member}><b>Taylor Brooks</b><span className={styles.muted}>Not published yet</span></div>
            </div>
          </div>
          <div className={styles.stepcol}>
            <div className={styles.who}>Each athlete</div>
            <h3>Join the team</h3>
            <ol>
              <li>Make a free account with their own email.</li>
              <li>Open the menu and tap <b>Team</b>.</li>
              <li>Enter the code and tap <b>Join</b>. That’s it.</li>
            </ol>
            <div className={styles.shot} aria-label="Example of an athlete joining a team">
              <div className={styles['shot-label']}>What they see</div>
              <div className={styles.hint}>Have an invite code from your coach? Enter it here.</div>
              <div className={styles.row}>
                <span className={styles.input}>K7Q2XM</span>
                <span className={styles.mini}>Join</span>
              </div>
              <div className={styles.ok}>Joined Sample Elite 17U. Full access is on until the end of your coach’s season.</div>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <h2>What every athlete gets</h2>
        <p className={styles.sub}>The same full plan a family would buy on their own.</p>
        <div className={styles.gets}>
          {GETS.map(([t, d]) => (
            <div key={t}>
              <b>{t}</b>
              {d}
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2>Each family’s recruiting stays their own</h2>
        <p className={styles.sub}>You see who has joined. Everything else belongs to the athlete.</p>
        <div className={styles.privacy}>
          <div className={styles.y}>
            <b>You see</b>Each athlete’s name, how many have joined and a link to their public profile once they publish
            it.
          </div>
          <div className={styles.n}>
            <b>Stays the athlete’s own</b>Their coach list, emails, replies, notes, film and questionnaires.
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.faq}`}>
        <h2>Questions coaches ask</h2>
        {QA.map(([q, a], i) => (
          <details key={q} open={i === 0}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>

      <div className={styles.end}>
        <div>
          <div className={styles.endTitle}>Ready for this season?</div>
          <p>{PRICE} for up to 12 athletes, about $30 each.</p>
        </div>
        <Link href={START} className={styles.btn}>Start as a club coach</Link>
      </div>
    </main>
  );
}
