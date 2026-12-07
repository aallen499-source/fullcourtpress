import Link from 'next/link';

// The sign-up line near the top of the questionnaire pages.
//
// Why it exists (2026-12-02): these pages are where almost every new family
// now arrives, from Google and Bing, mostly on football. In the week to Dec 2
// about 470 people visited and about 1 in 100 signed up. The only pitch sat
// in a box at the very bottom, under as many as 163 schools, and a visitor
// who clicks "Open form" leaves for the school's site before ever reaching
// it. This puts one slim line above the list, where it is seen first. The
// box at the bottom stays for anyone who reads to the end.
//
// Added to the single-school pages on 2026-12-04, which get more than half of
// the Google clicks; there it sits under the lead and any dated school note.
//
// Same look as the Coach Finder strip on the roster (gold left edge, one
// line, one button). Angela prefers a slim strip to a bigger panel.
//
// "I'm a parent" (2026-12-07) opens the same sign-up with the parent choice
// already picked on the first setup screen (SetupWizard). Counted as a
// Start free click with spot "parent" (app/StartFreeClicks.jsx).
export default function TrackStrip() {
  return (
    <div className="finder-strip" style={{ marginBottom: 22 }}>
      <div className="finder-strip-text">
        {/* {' '} on purpose: Next's compiler drops the space after </b> when
            the text that follows holds an entity (see the SWC note). */}
        <b>Filling out a lot of these?</b>{' '}
        RecruitGrid saves your answers so you can paste them into each form and checks off each school
        you&apos;ve sent.
      </div>
      <div className="finder-strip-actions">
        <Link
          href="/app?intent=parent"
          data-track="parent"
          style={{ fontSize: '0.8125rem', color: 'var(--ink)', textDecoration: 'underline', whiteSpace: 'nowrap' }}
        >
          I&apos;m a parent
        </Link>
        <Link className="btn gold small" href="/app" style={{ textDecoration: 'none', whiteSpace: 'nowrap' }}>
          Start free →
        </Link>
      </div>
    </div>
  );
}
