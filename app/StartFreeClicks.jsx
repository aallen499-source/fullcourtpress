'use client';

import { useEffect } from 'react';
import { track } from '@vercel/analytics';

// Counts clicks on the buttons that start a sign-up, as a Vercel Analytics
// custom event, so Angela can see which button actually brings families in.
//
// Added 2026-12-02, the day the questionnaire pages got a sign-up strip above
// the school list. Until then the only sign-up numbers were whole-site: about
// 470 visitors a week and about 1 in 100 signing up, with no way to tell the
// new strip from the box at the bottom or the button in the menu.
//
// One listener on the page rather than a wrapper on every button: there are
// "Start free" links on a dozen page types (questionnaires, camps, coaches,
// guides, pricing) and this catches all of them, including ones added later.
//
// What it sends: the event name, which spot was clicked and the page's path.
// Nothing about the person. Same cookieless analytics as the page views, so
// the privacy note in layout.js still holds. Two properties because that is
// what Vercel's Pro plan keeps per event.
//
// Where it shows: Vercel -> fullcourtpress -> Analytics -> Events.

const STARTS = /^\/(app|signin)(\/|$|\?)/;

function spotOf(a) {
  if (a.dataset.track) return a.dataset.track;
  if (a.closest('.finder-strip')) return 'strip';
  if (a.closest('header, nav')) return 'menu';
  return 'page';
}

export default function StartFreeClicks() {
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target?.closest?.('a[href]');
      if (!a) return;
      let url;
      try {
        url = new URL(a.getAttribute('href'), window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin || !STARTS.test(url.pathname)) return;
      const text = a.textContent || '';
      // Signed-in visitors see "My dashboard" in the same place, and "Sign in"
      // is for families who already have an account. Neither is a sign-up.
      if (/dashboard/i.test(text)) return;
      if (url.pathname.startsWith('/signin') && !/start|free|sign up|create|track/i.test(text)) return;
      try {
        track('Start free', { spot: spotOf(a), page: window.location.pathname });
      } catch {
        // Analytics must never break a click.
      }
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);
  return null;
}
