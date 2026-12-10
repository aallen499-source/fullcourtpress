// "Track" beside "Open form" on the questionnaire pages (Dec 10 2026).
//
// Most search visitors land here, open one school's form and leave: 92 of
// every 100 never click Start free. This catches them at the moment they've
// shown which school they care about. It goes to /app with the school, so a
// signed-in family gets it offered on their list right away, and a new one
// signs in first (proxy.js keeps ?track=) and finds it in setup.
//
// A plain <a>, not next/link: prefetching /app would run the sign-in check
// for every row on a 160-school page. nofollow keeps crawlers off /app.
export default function TrackLink({ slug, label = '+ Track', title }) {
  if (!slug) return null;
  return (
    <a
      href={`/app?track=${slug}`}
      rel="nofollow"
      data-track="track"
      className="track-link"
      title={title}
    >
      {label}
    </a>
  );
}
