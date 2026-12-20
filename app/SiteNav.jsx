'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase-browser';

// A slim bar across the public pages with a way back into the app.
//
// Installed on a phone, RecruitGrid runs without browser chrome — no back
// button, no address bar. Anyone who tapped from the dashboard to Resources,
// a camp page or their own profile had no way home except closing the app.
//
// Where it shows:
// - Public pages (resources, camps, questionnaires, pricing, about…): the
//   RecruitGrid name, and "My dashboard" for a signed-in visitor or
//   "Start free" for everyone else.
// - Athlete profiles and film share pages: only a small "← My dashboard" link,
//   and only for a signed-in visitor. Those pages are mostly seen by college
//   coaches, and they should look like the athlete's page, not an ad.
// - Never on the dashboard, which has its own header with the account menu.
//   Nor on the landing page (static HTML with its own hero links) or the quiz.

// The quiz is a focused, one-question-at-a-time page opened from social links,
// so it keeps its own minimal header rather than the full bar.
const APP_PAGES = ['/app', '/auth', '/api', '/quiz', '/t'];
const PUBLIC_PREFIXES = ['/resources', '/camps', '/questionnaires', '/coaches', '/pricing', '/teams', '/about', '/privacy', '/terms', '/parent', '/unsubscribe', '/signin'];

export default function SiteNav() {
  const pathname = usePathname() || '/';
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    let cancelled = false;
    // getSession reads the stored session without a network call — enough to
    // choose a link. Nothing here grants access; /app checks for real.
    createClient()
      .auth.getSession()
      .then(({ data }) => {
        if (!cancelled) setSignedIn(!!data?.session);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (pathname === '/' || APP_PAGES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return null;

  const isPublic = PUBLIC_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  if (!isPublic) {
    // An athlete profile (/jamario-smith) or a film share (/f/…).
    if (!signedIn) return null;
    return (
      <div className="site-nav site-nav-min">
        <Link href="/app" className="site-nav-back">← My dashboard</Link>
      </div>
    );
  }

  return (
    <nav className="site-nav">
      <Link href="/" className="site-nav-brand">
        {/* The gold RG mark (same art as the favicon and app icon) beside the
            condensed wordmark, as on the dashboard's bar. Decorative: the
            wordmark is the link's text. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/recruitgrid-mark.png" alt="" className="site-nav-mark" width="28" height="26" />
        <span className="site-nav-word">Recruit<span>Grid</span></span>
      </Link>
      <div className="site-nav-links">
        <Link href="/resources">Resources</Link>
        <Link href="/camps">Camps</Link>
        <Link href="/questionnaires" className="site-nav-wide">Questionnaires</Link>
        <Link href="/quiz" className="site-nav-wide">Quiz</Link>
        <Link href="/pricing" className="site-nav-wide">Pricing</Link>
        <Link href="/about" className="site-nav-wide">About</Link>
        {!signedIn && pathname !== '/signin' && <Link href="/signin">Sign in</Link>}
        <Link href="/app" className="btn gold small">
          {signedIn ? 'My dashboard →' : 'Start free →'}
        </Link>
      </div>
    </nav>
  );
}
