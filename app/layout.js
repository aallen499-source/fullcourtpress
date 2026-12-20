import Link from "next/link";
import { preload } from "react-dom";
import { Analytics } from "@vercel/analytics/next";
import "../public/fonts/fonts.css";
import "./globals.css";
import SiteNav from "./SiteNav";
import FirstTouch from "./FirstTouch";
import StartFreeClicks from "./StartFreeClicks";

// Fonts are served from public/fonts since 2026-12-07 (see public/fonts/fonts.css):
// next/font/google fetched them from Google on every build and that fetch
// failed twice in one morning, stopping the deploy. Same files, same look.
// The three latin files are the ones next/font used to preload.
const PRELOAD_FONTS = [
  "/fonts/inter-latin.woff2",
  "/fonts/anton-latin.woff2",
  "/fonts/jetbrains-mono-latin.woff2",
];

// metadataBase makes the relative og image resolve to an absolute URL, which
// every scraper requires — a relative path silently yields no preview image.
export const metadata = {
  metadataBase: new URL("https://recruitgrid.app"),
  title: "RecruitGrid",
  description:
    "A recruiting workspace for high school athletes. Verified camps across six sports, college programs at every division, coach outreach, film and follow-ups in one place.",
  openGraph: {
    title: "RecruitGrid",
    description:
      "Verified camps, college programs at every division, coach outreach and film, one place to run your recruiting.",
    url: "https://recruitgrid.app",
    siteName: "RecruitGrid",
    images: [{ url: "/og-2027.png", width: 1200, height: 630, alt: "RecruitGrid: college recruiting, organized for your family" }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "RecruitGrid",
    description:
      "Verified camps, college programs at every division, coach outreach and film, one place to run your recruiting.",
    images: ["/og-2027.png"],
  },
  // iOS does not read the web manifest for Add to Home Screen; it takes the
  // name and status bar treatment from these. app/manifest.js covers Android.
  appleWebApp: {
    capable: true,
    title: "RecruitGrid",
    statusBarStyle: "black-translucent",
  },
};

// themeColor lives on the viewport export in Next 14+, not on metadata —
// putting it on metadata builds fine but silently emits nothing.
export const viewport = {
  themeColor: "#17181A",
};

export default function RootLayout({ children }) {
  for (const href of PRELOAD_FONTS) {
    preload(href, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  }
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <SiteNav />
        {children}
        <footer className="site-footer">
          <Link href="/resources">Resources</Link>
          <span aria-hidden="true">·</span>
          {/* The free community, in the footer rather than the nav on purpose.
              The nav's job is "Start free" and a first-time visitor should not
              be offered a third-party site as an alternative to signing up.
              Somebody who has scrolled this far has already decided they are
              interested, so the cost here is close to zero. */}
          <a href="https://www.skool.com/recruitgrid-families-7705/about" target="_blank" rel="noopener noreferrer">Community</a>
          <span aria-hidden="true">·</span>
          <Link href="/teams">For clubs</Link>
          <span aria-hidden="true">·</span>
          <Link href="/about">About</Link>
          <span aria-hidden="true">·</span>
          <Link href="/privacy">Privacy Policy</Link>
          <span aria-hidden="true">·</span>
          <Link href="/terms">Terms of Service</Link>
          <span aria-hidden="true">·</span>
          <a href="mailto:info@recruitgrid.app">info@recruitgrid.app</a>
        </footer>
        {/* Cookieless page-view counting. Deliberately not Google Analytics:
            this site collects names, GPAs and film from minors, and a
            cookie-based profiler would mean rewriting the privacy policy and
            probably adding a consent banner. This stores nothing that
            identifies a person. */}
        <Analytics />
        {/* Which Start free button gets clicked, as an Analytics event. */}
        <StartFreeClicks />
        {/* Where a visit came from (a tagged link, the site that linked here),
            kept in this browser's local storage and sent only if the visitor
            asks for a sign-in link. Still no cookie and still nothing that
            identifies a person: see lib/first-touch.js. */}
        <FirstTouch />
      </body>
    </html>
  );
}
