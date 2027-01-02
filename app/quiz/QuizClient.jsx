'use client';

import { useState } from 'react';
import Link from 'next/link';
import { QUESTIONS, quizResult, quizToProfile, quizLanes, gradeLabel, phrase } from '@/lib/quiz';
import { STATE_NAMES } from '@/lib/questionnaire-directory';
import { gradYearOptions, YOUNGER_NOTE, YOUNGER_NOTE_PARENT } from '@/lib/grad-years';

// Nine taps, then a result. Nothing is sent anywhere: the answers live in this
// browser only (localStorage), which is also what lets the setup screens
// prefill from them after someone signs up. No account, no email, no server —
// a family can use it and leave, and that is fine.

const KEY = 'rg-quiz';

function optionsFor(q, now) {
  if (q.options === 'gradYears') {
    return gradYearOptions(now).map((y) => [y, y, gradeLabel(y, now)]);
  }
  if (q.options === 'states') {
    return Object.entries(STATE_NAMES).sort((a, b) => a[1].localeCompare(b[1])).map(([abbr, name]) => [abbr, name]);
  }
  return q.options;
}

// The site's slim black bar, with the question count where the links would be.
// Nothing else to tap: the quiz is one question at a time on purpose.
function TopBar({ count, progress }) {
  return (
    <>
      <div className="site-nav quiz-top">
        <Link href="/" className="site-nav-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/recruitgrid-mark.png" alt="" className="site-nav-mark" width="28" height="26" />
          <span className="site-nav-word">Recruit<span>Grid</span></span>
        </Link>
        <span className="quiz-count">{count}</span>
      </div>
      <div className="quiz-bar"><span style={{ width: `${progress}%` }} /></div>
    </>
  );
}

export default function QuizClient() {
  // Read once: the clock is not something to call while rendering.
  const [now] = useState(() => new Date());
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const done = step >= QUESTIONS.length;
  const q = QUESTIONS[step];

  // Every step starts at the top. The state list is long on a phone, and
  // without this a tap near the bottom opened the result halfway down.
  function go(to) {
    setStep(to);
    window.scrollTo(0, 0);
  }

  function choose(value) {
    const next = { ...answers, [q.id]: value };
    setAnswers(next);
    if (step + 1 >= QUESTIONS.length) {
      try {
        localStorage.setItem(KEY, JSON.stringify({ answers: next, profile: quizToProfile(next), lanes: quizLanes(next) }));
      } catch { /* private mode: the result still shows, it just won't prefill */ }
    }
    go(step + 1);
  }

  if (!done) {
    const opts = optionsFor(q, now);
    return (
      <main className="quiz-page">
        <TopBar count={`Question ${step + 1} of ${QUESTIONS.length}`} progress={(step / QUESTIONS.length) * 100} />
        <div className="quiz">
        {step === 0 && (
          <>
            <p className="quiz-kicker">9 questions · 60 seconds · no account</p>
            <h1 className="quiz-title">Where do you start?</h1>
            <p className="quiz-lead">
              An honest read of which college levels to look at first, and the next three things to do. It won&apos;t
              tell you whether an athlete can play in college. Only the coaches watching can do that.
            </p>
          </>
        )}
        <h2 className="quiz-q">{phrase(q.title, answers.who)}</h2>
        <div className={q.options === 'states' || q.options === 'gradYears' ? 'quiz-options grid' : 'quiz-options'}>
          {opts.map(([value, label, hint], i) => (
            <button key={value} type="button" className="quiz-option" onClick={() => choose(value)}>
              {q.options === 'states' || q.options === 'gradYears' ? null : <span className="quiz-num">{i + 1}</span>}
              {hint ? <span>{label}<small className="quiz-hint">{hint}</small></span> : label}
            </button>
          ))}
        </div>
        {q.options === 'gradYears' && <p className="quiz-note">{answers.who && answers.who !== 'athlete' ? YOUNGER_NOTE_PARENT : YOUNGER_NOTE}</p>}
        {step > 0 && (
          <button type="button" className="quiz-back" onClick={() => go(step - 1)}>← Back</button>
        )}
        </div>
      </main>
    );
  }

  const r = quizResult(answers);
  return (
    <main className="quiz-page">
      <TopBar count="Your result" progress={100} />
      <div className="quiz">
      <h1 className="quiz-title">{r.headline}</h1>
      <p className="quiz-lead">{r.lead}</p>

      <h2 className="quiz-h2">Where to start your list</h2>
      <div className="quiz-lanes">
        {r.lanes.map((l) => (
          <div key={l.tier} className={`quiz-lane tier-${l.tier}`}>
            <div className="quiz-lane-label">{l.label}</div>
            <div className="quiz-lane-text">{l.text}</div>
          </div>
        ))}
      </div>
      <p className="quiz-note">
        Keep all three. A list of only dream schools is a wish, not a plan, and most college athletes play outside
        Division I.
      </p>

      <h2 className="quiz-h2">Do these next</h2>
      <ol className="quiz-steps">
        {r.steps.map((s) => <li key={s.title}><b>{s.title}</b>{s.text}</li>)}
      </ol>

      {r.notes.length > 0 && (
        <ul className="quiz-notes">
          {r.notes.map((n) => <li key={n}>{n}</li>)}
        </ul>
      )}

      <div className="quiz-cta">
        <div>
          <div className="quiz-cta-title">Start the list for free</div>
          <p>
            {phrase(
              'RecruitGrid keeps {P} schools in these three lanes, links each one to its coaching staff, gives {S} the emails to send and says when a coach opens {P} profile. These answers carry over, so setup takes about three minutes.',
              answers.who
            )}
          </p>
        </div>
        <Link className="btn gold" href="/app">
          {answers.who === 'athlete' ? 'Create my free profile →' : 'Create a free profile →'}
        </Link>
      </div>

      <p className="quiz-note">
        Want to read first? <Link href="/resources">The guides</Link> cover emailing coaches, contact rules, camps and
        NCAA core courses. Nothing you entered here left this device.
      </p>
      <button type="button" className="quiz-back" onClick={() => { setAnswers({}); go(0); }}>← Start over</button>
      </div>
    </main>
  );
}
