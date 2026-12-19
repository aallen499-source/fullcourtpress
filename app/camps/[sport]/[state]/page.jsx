import Link from 'next/link';
import ReadNext from '@/app/ReadNext';
import CampAlertBox from '../../CampAlertBox';
import CampFilters from '../../CampFilters';
import { permanentRedirect } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import {
  STATE_NAMES, SPORT_LABELS, sportLabel, slugify, stateSlugToCode,
  getCamps, campIndex, genderOf, teamLabel, formatDate, levelKey, WINDOW_DAYS, LATER_LIST_MAX,
} from '@/lib/camp-directory';
import { isShowcase, namedPrograms } from '@/lib/showcases';

// Dates roll forward daily, so a short revalidate keeps "next 45 days" honest
// without rebuilding.
export const revalidate = 3600;

function publicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { auth: { persistSession: false } }
  );
}

async function load(sportSlug, stateSlug) {
  const code = stateSlugToCode(stateSlug);
  // Validity comes from the data, not a label map: if this sport+state has
  // camps, the page is real. A hardcoded allowlist silently 404s any sport
  // added later by SQL alone, which is the whole point of the data-driven
  // directory.
  if (!code || !/^[a-z][a-z0-9-]{1,24}$/.test(sportSlug)) return null;
  const supabase = publicClient();
  const { upcoming, later, laterCount, total } = await getCamps(supabase, sportSlug, code);
  if (!upcoming.length && !laterCount) return null;
  return { code, upcoming, later, laterCount, total, index: await campIndex(supabase) };
}

export async function generateMetadata({ params }) {
  const { sport: sportSlug, state: stateSlug } = await params;
  const data = await load(sportSlug, stateSlug);
  if (!data) return { title: 'Camps not found | RecruitGrid' };
  const stateName = STATE_NAMES[data.code];
  const sport = sportLabel(sportSlug);
  const title = `${stateName} College ${sport} Camps & Prospect Days`;
  return {
    title: `${title} | RecruitGrid`,
    description: `Verified college ${sport.toLowerCase()} camps and prospect days in ${stateName}, dates, cost, eligibility and registration links. Updated each season.`,
    alternates: { canonical: `https://recruitgrid.app/camps/${sportSlug}/${stateSlug}` },
    openGraph: { title: `${title} | RecruitGrid`, url: `https://recruitgrid.app/camps/${sportSlug}/${stateSlug}` },
  };
}

export default async function StateSportCamps({ params }) {
  const { sport: sportSlug, state: stateSlug } = await params;
  const data = await load(sportSlug, stateSlug);
  // A state can empty out when rows are removed or dates pass. That is not an
  // error for the visitor, and a 404 on a page Google already knows about is a
  // dead end — send them up to the camp directory instead.
  if (!data) permanentRedirect('/camps');
  const { code, upcoming: upcomingAll, later, laterCount, total, index } = data;
  // A school's own camp and an events company's showcase are listed apart, so
  // nobody pays for one believing it is the other. See lib/showcases.js.
  const upcoming = upcomingAll.filter((c) => !isShowcase(c));
  const showcases = upcomingAll.filter(isShowcase);
  // Counted over everything in the window, not just what is rendered above,
  // so the opening line matches the two sections underneath it.
  const showcaseTotal = showcases.length + later.filter(isShowcase).length;
  const collegeTotal = total - showcaseTotal;
  const laterShown = later.slice(0, LATER_LIST_MAX);
  const laterHidden = laterCount - laterShown.length;
  const stateName = STATE_NAMES[code];
  const sport = sportLabel(sportSlug);
  const others = (index[sportSlug] || []).filter((s) => s.state !== code);

  // schema.org SportsEvent for each camp shown. This is what lets Google
  // render dates/price/location as a rich result, and it's how ChatGPT,
  // Perplexity and AI Overviews read a page reliably rather than guessing at
  // the markup.
  //
  // Only the fully-published camps are described. The later ones now appear on
  // the page by name and date, so describing them wouldn't be dishonest — but a
  // SportsEvent with no price and no registration URL makes a threadbare rich
  // result, and diluting good entries with bare ones is a poor trade.
  const pageUrl = `https://recruitgrid.app/camps/${sportSlug}/${stateSlug}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'College camps', item: 'https://recruitgrid.app/camps' },
          { '@type': 'ListItem', position: 2, name: `${stateName} ${sport}`, item: pageUrl },
        ],
      },
      ...upcomingAll.map((c) => {
        const ev = {
          '@type': 'SportsEvent',
          name: `${c.school} · ${c.camp_name}`,
          startDate: c.date,
          // Each row is one day; multi-day camps are stored as separate rows,
          // so endDate equals startDate rather than being invented.
          endDate: c.date,
          eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
          eventStatus: 'https://schema.org/EventScheduled',
          sport,
          // The camp's own registration page is the organizer's page. Falling
          // back to our page would name them the organizer of something on a
          // site they don't run.
          organizer: {
            '@type': 'Organization',
            name: c.school,
            ...(c.source_url ? { url: c.source_url } : {}),
          },
          location: {
            '@type': 'Place',
            name: c.school,
            address: {
              '@type': 'PostalAddress',
              addressLocality: c.city || undefined,
              addressRegion: code,
              addressCountry: 'US',
            },
          },
          // No per-camp photo exists, so this is the site card rather than a
          // picture of the camp. Honest, and it gives the rich result an image.
          image: 'https://recruitgrid.app/og-2027.png',
          url: c.source_url || pageUrl,
        };
        if (c.eligibility) ev.description = c.eligibility;
        // Every camp gets an offer so registration is discoverable, but a price
        // is only claimed when one is published. Inventing "0" for a camp whose
        // cost we don't know would read as free, which is worse than silent.
        ev.offers = {
          '@type': 'Offer',
          availability: 'https://schema.org/InStock',
          url: c.source_url || pageUrl,
          ...(c.cost != null ? { price: String(c.cost), priceCurrency: 'USD' } : {}),
        };
        return ev;
      }),
    ],
  };

  return (
    <main className="app-shell" style={{ maxWidth: '48rem' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <nav style={{ fontSize: 13, color: 'var(--sub)', marginBottom: 18 }}>
        <Link href="/camps">College camps</Link> · {stateName}
      </nav>

      <h1 style={{ fontFamily: 'var(--font-display)', textTransform: 'uppercase', fontSize: '1.9rem', lineHeight: 1.1, marginBottom: 10 }}>
        {stateName} College {sport} Camps
      </h1>

      {/* Two kinds of event, counted and described separately.
          This paragraph used to read "{total} verified college camps ... checked
          by hand against each school's own page" over a total that INCLUDED
          showcases. On a showcase-only page that produced a flat
          contradiction: "1 verified college softball camp" directly above "No
          college camps in the next 45 days". A showcase is run by an events
          company, so there is no school page to have checked it against, and
          calling it a college camp is the one thing a parent most needs it not
          to be called. */}
      <p style={{ color: 'var(--sub)', lineHeight: 1.6, marginBottom: 20 }}>
        {collegeTotal > 0 && (
          <>
            {collegeTotal} college {sport.toLowerCase()} camp{collegeTotal === 1 ? '' : 's'} and prospect
            day{collegeTotal === 1 ? '' : 's'} coming up in {stateName}, each one checked by hand against
            the school&apos;s own page.{' '}
          </>
        )}
        {showcaseTotal > 0 && (
          <>
            {collegeTotal > 0 ? 'Plus ' : ''}{showcaseTotal} showcase{showcaseTotal === 1 ? '' : 's'} run by
            {showcaseTotal === 1 ? ' an events company' : ' events companies'}, listed only where the event
            names the programs attending.{' '}
          </>
        )}
        The next {WINDOW_DAYS} days are below in full, dates, cost, eligibility and a direct
        registration link for each.
      </p>

      {/* Camp alerts for visitors not ready to sign up (Dec 10 2026). */}
      <CampAlertBox sport={sportSlug} state={code} what={`${stateName} ${sport.toLowerCase()} camps`} />

      {/* Level and season chips (app/camps/CampFilters.jsx). Rows below
          carry data-level; the chips hide the rest in the browser only. */}
      <CampFilters
        levels={[...new Set([...upcoming, ...laterShown].map((c) => levelKey(c.division)).filter(Boolean))]}
        hasSoon={upcoming.length > 0}
        hasLater={laterShown.length > 0}
        windowDays={WINDOW_DAYS}
      />

      <div id="camp-lists" data-level-filter="all" data-season="all">
      {upcoming.length === 0 ? (
        <div className="empty" style={{ marginBottom: 24 }}>
          <b>No college camps in the next {WINDOW_DAYS} days</b>
          {laterCount > 0 ? `${laterCount} more ${stateName} ${laterCount === 1 ? 'camp is' : 'camps are'} on the calendar later this season.` : ''}
        </div>
      ) : (
        <div className="camp-soon" style={{ borderTop: '1px solid var(--line)', marginBottom: 24 }}>
          {upcoming.map((c) => {
            const team = teamLabel(genderOf(c.sport));
            const meta = [c.division, team, c.eligibility].filter(Boolean).join(' · ');
            return (
              <div key={`${c.school}-${c.camp_name}-${c.date}`} data-level={levelKey(c.division) || undefined} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, padding: '13px 0', borderBottom: '1px solid var(--line)' }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-mono-fcp), monospace', fontSize: 11.5, letterSpacing: '.5px', textTransform: 'uppercase', color: 'var(--gold-dim, var(--sub))' }}>
                    {formatDate(c.date)}{c.city ? ` · ${c.city}` : ''}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 15, margin: '2px 0 1px' }}>
                    {c.school} · {c.camp_name}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--sub)' }}>
                    {meta}{c.cost != null ? `${meta ? ' · ' : ''}$${c.cost}` : ''}
                  </div>
                </div>
                {c.source_url && (
                  <a className="btn ghost small" style={{ whiteSpace: 'nowrap', textDecoration: 'none' }}
                     href={c.source_url} target="_blank" rel="noopener noreferrer nofollow">
                    Register ↗
                  </a>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showcases.length > 0 && (
        <>
          <h2 style={{ fontFamily: 'var(--font-display)', textTransform: 'uppercase', fontSize: '1.05rem', marginBottom: 6 }}>
            {stateName} showcases
          </h2>
          <p style={{ color: 'var(--sub)', lineHeight: 1.6, marginBottom: 12, fontSize: 14 }}>
            Run by an events company rather than one college, with several programs sending a coach. Listed only
            when the event names the programs attending. Check them against your own list before paying.
          </p>
          <div style={{ borderTop: '1px solid var(--line)', marginBottom: 24 }}>
            {showcases.map((c) => {
              const programs = namedPrograms(c);
              return (
                <div key={`${c.school}-${c.camp_name}-${c.date}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, padding: '13px 0', borderBottom: '1px solid var(--line)' }}>
                  <div>
                    <div style={{ fontFamily: 'var(--font-mono-fcp), monospace', fontSize: 11.5, letterSpacing: '.5px', textTransform: 'uppercase', color: 'var(--gold-dim, var(--sub))' }}>
                      {formatDate(c.date)}{c.city ? ` · ${c.city}` : ''}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 15, margin: '2px 0 1px' }}>
                      {c.school} · {c.camp_name}
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--sub)' }}>
                      {programs.length} program{programs.length === 1 ? '' : 's'} attending: {programs.join(', ')}{c.cost != null ? ` · $${c.cost}` : ''}
                    </div>
                  </div>
                  {c.source_url && (
                    <a className="btn ghost small" style={{ whiteSpace: 'nowrap', textDecoration: 'none' }}
                       href={c.source_url} target="_blank" rel="noopener noreferrer nofollow">
                      Event page ↗
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* The rest of the season, named. School and date only — cost, eligibility
          and registration links stay behind the plan. These rows used to render
          nothing, which left the page too thin to rank and made a gated
          catalogue look like an empty one. */}
      {laterShown.length > 0 && (
        <div className="camp-later">
          <h2 style={{ fontFamily: 'var(--font-display)', textTransform: 'uppercase', fontSize: '1.05rem', marginBottom: 6 }}>
            Further out in {stateName}
          </h2>
          <p style={{ color: 'var(--sub)', lineHeight: 1.6, marginBottom: 12, fontSize: 14 }}>
            {laterCount} more verified camp{laterCount === 1 ? '' : 's'} on the calendar after the next {WINDOW_DAYS} days.
            Dates and schools are listed here. Prices, eligibility and sign-up links for these are in the app with
            Season Pass, $39 for 4 months.
          </p>
          <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 26px', borderTop: '1px solid var(--line)' }}>
            {laterShown.map((c) => (
              <li key={`later-${c.school}-${c.camp_name}-${c.date}`} data-level={levelKey(c.division) || undefined}
                  style={{ padding: '9px 0', borderBottom: '1px solid var(--line)', fontSize: 14 }}>
                <span style={{ fontFamily: 'var(--font-mono-fcp), monospace', fontSize: 11.5, letterSpacing: '.5px', textTransform: 'uppercase', color: 'var(--sub)', marginRight: 10, whiteSpace: 'nowrap' }}>
                  {formatDate(c.date)}
                </span>
                {c.school} · {c.camp_name}
                <span className="camp-later-lock">🔒 Price + sign-up</span>
              </li>
            ))}
            {laterHidden > 0 && (
              <li style={{ padding: '9px 0', fontSize: 14, color: 'var(--sub)' }}>
                + {laterHidden} more later in the season
              </li>
            )}
          </ul>
        </div>
      )}
      </div>

      <div style={{ background: 'var(--paper)', border: '1px solid var(--line)', borderRadius: 8, padding: '18px 20px', marginBottom: 26 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', textTransform: 'uppercase', fontSize: '1.05rem', marginBottom: 6 }}>
          {laterCount > 0 ? 'Get the details for all of them' : 'See every camp, all season'}
        </h2>
        <p style={{ color: 'var(--sub)', lineHeight: 1.6, marginBottom: 12, fontSize: 14 }}>
          RecruitGrid tracks the full verified calendar across every sport and division, reminds you a week
          before a camp you registered for, and keeps your coach outreach in one place. Free to start.
        </p>
        <Link className="btn gold" href="/app" style={{ textDecoration: 'none' }}>Start free →</Link>
      </div>

      {/* Cross-link to the matching questionnaire page. Genuinely the next step
          for someone reading a camp list, and it connects the two directory
          clusters so authority flows between them instead of pooling. */}
      <p style={{ margin: '0 0 26px', lineHeight: 1.6 }}>
        Also for {stateName}:{' '}
        <Link href={`/questionnaires/${sportSlug}/${stateSlug}`}>
          {stateName} {sport.toLowerCase()} recruiting questionnaires →
        </Link>
      </p>

      {others.length > 0 && (
        <>
          <h2 style={{ fontFamily: 'var(--font-display)', textTransform: 'uppercase', fontSize: '1.05rem', marginBottom: 8 }}>
            {sport} camps in other states
          </h2>
          <p style={{ lineHeight: 2 }}>
            {others.map((s, i) => (
              <span key={s.state}>
                {i > 0 && ' · '}
                <Link href={`/camps/${sportSlug}/${slugify(STATE_NAMES[s.state])}`}>{STATE_NAMES[s.state]}</Link>
              </span>
            ))}
          </p>
        </>
      )}

      <ReadNext slugs={['are-prospect-camps-worth-it', 'how-to-email-a-college-coach', sportSlug === 'basketball' ? 'when-to-follow-up-with-college-basketball-coaches' : 'recruiting-timeline-by-grade']} />

      <p style={{ marginTop: 30, fontSize: 12.5, color: 'var(--sub)', lineHeight: 1.6 }}>
        Dates and prices are verified against whoever runs the camp, the school&apos;s own page, or the
        organiser&apos;s for a showcase, but details change, so always confirm
        on the registration page before you travel or pay. Found something wrong?{' '}
        <a href="mailto:info@recruitgrid.app">info@recruitgrid.app</a>.
      </p>
    </main>
  );
}
