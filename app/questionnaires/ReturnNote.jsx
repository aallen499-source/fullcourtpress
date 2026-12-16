'use client';

import { useEffect, useRef, useState } from 'react';
import { markQuestionnaireSent, shortSchoolName, trackSlugFrom } from '@/lib/landing-school';

// "Did you send Auburn's questionnaire?" (Dec 14 2026, Angela approved the
// mockup). Most visitors to the questionnaire pages open one school's form
// and never come back to sign up: in the week to Dec 14 about 620 real
// visitors, 50 Start free clicks. The moment they come back from a form is
// the moment RecruitGrid's promise (know which schools you've sent) is real
// to them, so that is when this asks.
//
// How it decides:
//   - an "Open form" link carries data-qform (slug) and data-qname (school)
//   - when this tab becomes visible again at least MIN_AWAY after that click,
//     the note slides up, once per school per browser
//   - a quick look and back (under MIN_AWAY) shows nothing
// "Yes" remembers the school as sent (lib/landing-school.js) and goes to
// /app?track=<slug>, the same path as "+ Track". Counted as a Start free
// click with spot "returned" (app/StartFreeClicks.jsx reads data-track).
// Nothing about the visitor leaves the browser.

const MIN_AWAY = 20000;
const SHOWN_KEY = 'rg-qnote-shown';

function shownBefore(slug) {
  try { return (JSON.parse(localStorage.getItem(SHOWN_KEY) || '[]') || []).includes(slug); } catch { return false; }
}

function rememberShown(slug) {
  try {
    const list = JSON.parse(localStorage.getItem(SHOWN_KEY) || '[]') || [];
    if (!list.includes(slug)) localStorage.setItem(SHOWN_KEY, JSON.stringify([...list, slug].slice(-200)));
  } catch { /* no storage */ }
}

export default function ReturnNote() {
  const [note, setNote] = useState(null);
  const pending = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      const a = e.target?.closest?.('a[data-qform]');
      if (!a) return;
      const slug = trackSlugFrom(a.dataset.qform);
      if (slug) pending.current = { slug, name: a.dataset.qname || '', at: Date.now() };
    };
    const onBack = () => {
      if (document.visibilityState !== 'visible') return;
      const p = pending.current;
      if (!p) return;
      if (Date.now() - p.at < MIN_AWAY) return; // keep waiting: they may go back to the form
      pending.current = null;
      if (shownBefore(p.slug)) return;
      rememberShown(p.slug);
      setNote(p);
    };
    const onKey = (e) => { if (e.key === 'Escape') setNote(null); };
    document.addEventListener('click', onClick, true);
    document.addEventListener('visibilitychange', onBack);
    window.addEventListener('focus', onBack);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('visibilitychange', onBack);
      window.removeEventListener('focus', onBack);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  if (!note) return null;
  const short = shortSchoolName(note.name) || 'this school';
  const possessive = /s$/i.test(short) ? `${short}’` : `${short}’s`;
  return (
    <div className="qnote" role="dialog" aria-labelledby="qnote-title">
      <button type="button" className="qnote-x" aria-label="Close" onClick={() => setNote(null)}>×</button>
      <h3 id="qnote-title">Did you send {possessive} questionnaire?</h3>
      <p>Save it to your list as sent. You&apos;ll always know which schools have your info and which still need it.</p>
      <div className="qnote-row">
        <a
          className="btn gold small"
          href={`/app?track=${note.slug}`}
          rel="nofollow"
          data-track="returned"
          style={{ textDecoration: 'none' }}
          onClick={() => markQuestionnaireSent(note.slug)}
        >
          Yes, save {short} →
        </a>
        <button type="button" className="qnote-later" onClick={() => setNote(null)}>Not yet</button>
        <span className="qnote-fine">Free plan. No card needed.</span>
      </div>
    </div>
  );
}
