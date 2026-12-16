import { cache } from 'react';
import Link from 'next/link';
import TrackLink from '../../TrackLink';
import ReturnNote from '../../ReturnNote';
import ReadNext from '@/app/ReadNext';
import { permanentRedirect } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import {
  REGION_NAMES, slugify, getAllQuestionnaires, schoolIndex, teamLabel, schoolSlug,
} from '@/lib/questionnaire-directory';
import { staffDirectoryBySlug } from '@/lib/staff-directory';
import { coachSlugForQuestionnairePage } from '@/lib/school-aliases';
import TrackStrip from '../../TrackStrip';
import { noPublicFormsFor, absenceOnlySchool } from '@/lib/no-public-form';
import { formatDate } from '@/lib/camp-directory';
import { schoolNoteFor } from '@/lib/school-notes';

// One page per school.
//
// Built because Search Console said the directory was organised the wrong way
// round. Parents don't search "Iowa questionnaires by sport" — they search
// "iowa state football recruiting questionnaire". Those searches already reach
// page one (positions 8 and 9) by landing on a sport/state page that merely
// mentions the school; a page that is genuinely about the school should do
// better, and there are 242 of them in data we already hold.
//
// Rendered on demand rather than prerendered: 242 pages would slow every build
// for content that changes a few times a season, and the first crawler to ask
// for one generates it.
export const revalidate = 3600;

function publicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { auth: { persistSession: false } }
  );
}

async function loadUncached(slug) {
  if (!/^[a-z0-9][a-z0-9-]{1,80}$/.test(slug)) return null;
  const supabase = publicClient();
  const rows = await getAllQuestionnaires(supabase);
  const index = schoolIndex(rows);
  // A school with no questionnaire rows can still have something to say. The
  // index is built from the catalogue, so until 2026-10-29 a school whose only
  // record was a confirmed absence resolved to nothing and this page redirected
  // away — meaning three carefully evidenced "stop looking, here is what to do
  // instead" entries rendered nowhere. Fall back to the absences file, which
  // carries its own state and level for exactly this.
  const school = index[slug] || absenceOnlySchool(slug);
  if (!school) return null;

  // Camps are matched on the slug, not the raw name: the camps table and the
  // questionnaire list spell some schools differently, and an exact-string
  // join would silently drop a school's own camps from its own page.
  let camps = [];
  try {
    const today = new Date().toISOString().slice(0, 10);
    const { data } = await supabase
      .from('camps')
      .select('school, camp_name, date, city, state, division, cost, source_url, sport')
      .gte('date', today)
      .order('date');
    camps = (data || []).filter((c) => schoolSlug(c.school) === school.slug);
  } catch {
    camps = [];
  }

  // Same state, for the "other schools" links. Capped — a list of 40 links is
  // navigation nobody uses and dilutes the ones that matter.
  const siblings = Object.values(index)
    .filter((s) => s.state === school.state && s.slug !== school.slug)
    .sort((a, b) => a.name.localeCompare(b.name))
    .slice(0, 24);

  return { school, camps, siblings };
}

// Wrapped in React's cache() so generateMetadata and the page share ONE load
// per request. Without it both called this, and every render did the
// catalogue query and the 2,300-row dedupe twice — half of this page's CPU
// for nothing. Found 2026-11-10 while working out why Vercel paused the
// account for Fluid Active CPU.
const load = cache(loadUncached);

// Rough order of how often families search each sport's questionnaire. The
// school page title leads with the first of these the school has.
const SPORT_ORDER = ['Football', 'Basketball', 'Baseball', 'Softball', 'Volleyball', 'Soccer', 'Track & Field', 'Tennis', 'Hockey', 'Wrestling'];
const sportRank = (s) => {
  const i = SPORT_ORDER.indexOf(s);
  return i === -1 ? SPORT_ORDER.length : i;
};

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await load(slug);
  if (!data) return { title: 'School not found | RecruitGrid' };
  const { school } = data;
  const stateName = REGION_NAMES[school.state];
  const sports = [...new Set(school.rows.map((r) => r[4]))];
  // A school with no rows has only confirmed absences, and the honest title
  // and description say so. Promising "official questionnaire links for " and
  // then naming no sport is both a lie and an empty string in the snippet.
  const absent = noPublicFormsFor(school.name);
  const absentList = [...new Set(absent.map((a) => a.sport))]
    .slice(0, 3).join(', ').toLowerCase();

  if (!sports.length) {
    return {
      title: `${school.name} Recruiting Questionnaire | RecruitGrid`,
      description:
        `${school.name} publishes no working ${absentList || 'recruiting'} questionnaire. ` +
        `What we checked, when we checked it, and how to reach the staff instead. ` +
        `${school.level ? school.level + ' · ' : ''}${stateName}.`,
      alternates: { canonical: `https://recruitgrid.app/questionnaires/school/${slug}` },
      openGraph: {
        title: `${school.name} Recruiting Questionnaire`,
        url: `https://recruitgrid.app/questionnaires/school/${slug}`,
      },
    };
  }

  // Searchers name the sport: "villanova football recruiting questionnaire",
  // not "villanova recruiting questionnaires". Search Console, 28 days to
  // 2026-12-08: about 88% of the visible queries for these pages named one,
  // and the old sport-less title drew 2.1% CTR at position 7.4. So the title
  // leads with the sport families search for most that this school has.
  const ordered = [...sports].sort((a, b) => sportRank(a) - sportRank(b));
  const lead = ordered[0];
  const leadForms = school.rows.filter((r) => r[4] === lead).length;
  const more = ordered.length - 1;
  // Two sports read better named than counted: "Football and Basketball
  // Recruiting Questionnaires", not "Football ... and 1 More Sport".
  const title =
    more === 1
      ? `${school.name} ${lead} and ${ordered[1]} Recruiting Questionnaires`
      : `${school.name} ${lead} Recruiting Questionnaire${leadForms > 1 ? 's' : ''}` +
        (more ? ` and ${more} More Sports` : '');
  const named = ordered.map((s) => s.toLowerCase());
  const listed =
    named.length === 1 ? named[0]
      : named.length <= 5 ? `${named.slice(0, -1).join(', ')} and ${named[named.length - 1]}`
      : `${named.slice(0, 4).join(', ')} and ${named.length - 4} more sports`;
  return {
    title,
    description:
      `Fill out the official ${school.name} recruiting questionnaire${school.rows.length > 1 ? 's' : ''} for ${listed}. ` +
      `Every link goes straight to the athletics department's own form. ` +
      `${school.level ? school.level + ' · ' : ''}${stateName}.`,
    alternates: { canonical: `https://recruitgrid.app/questionnaires/school/${slug}` },
    openGraph: {
      title: `${school.name} Recruiting Questionnaires`,
      url: `https://recruitgrid.app/questionnaires/school/${slug}`,
    },
  };
}

export default async function SchoolQuestionnaires({ params }) {
  const { slug } = await params;
  const coachSlug = coachSlugForQuestionnairePage(slug);
  const hasCoachPage = Boolean(staffDirectoryBySlug()[coachSlug]);
  const data = await load(slug);
  // A school page can disappear — every FieldLevel row was removed on
  // 2026-09-11, and Southern Maine Community College's page 404'd in Search
  // Console because of it. A school we no longer list is not an error for the
  // visitor: send them to the directory, which is what they wanted, and tell
  // Google the page moved rather than leaving a dead end.
  if (!data) permanentRedirect('/questionnaires');
  // A second spelling of a school that now lives on one page (Dec 16 2026).
  if (data.school.slug && data.school.slug !== slug) permanentRedirect(`/questionnaires/school/${data.school.slug}`);
  const { school, camps, siblings } = data;
  // Sports this school has been checked for and confirmed not to publish a
  // form. A gap and a deliberate absence look identical in a list and mean
  // opposite things to a family: one says "not collected yet", the other says
  // "stop looking, here is what to do instead".
  const absent = noPublicFormsFor(school.name);
  // A dated note the family needs before using the forms, e.g. a league change (lib/school-notes.js).
  const note = schoolNoteFor(school.name);
  const stateName = REGION_NAMES[school.state];
  const pageUrl = `https://recruitgrid.app/questionnaires/school/${slug}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Recruiting questionnaires', item: 'https://recruitgrid.app/questionnaires' },
          { '@type': 'ListItem', position: 2, name: school.name, item: pageUrl },
        ],
      },
      // An empty ItemList is worse than no ItemList: it tells a crawler this
      // page is a list of nothing. Absence-only pages carry the breadcrumb and
      // their prose, which is what they actually are.
      ...(school.rows.length
        ? [{
          '@type': 'ItemList',
          name: `${school.name} recruiting questionnaires`,
          numberOfItems: school.rows.length,
          itemListElement: school.rows.map(([, , , gender, sport, url], i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: `${school.name} ${teamLabel(gender)} ${sport} recruiting questionnaire`.replace(/\s+/g, ' '),
            url,
          })),
        }]
        : []),
    ],
  };

  return (
    <main className="app-shell" style={{ maxWidth: '48rem' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav style={{ fontSize: 13, color: 'var(--sub)', marginBottom: 18 }}>
        <Link href="/questionnaires">Recruiting questionnaires</Link> · {stateName}
      </nav>

      <h1 style={{ fontFamily: 'var(--font-display)', textTransform: 'uppercase', fontSize: '1.9rem', lineHeight: 1.1, marginBottom: 10 }}>
        {school.name} Recruiting {school.rows.length ? 'Questionnaires' : 'Questionnaire'}
      </h1>

      {/* The lead has to match what is below it. On a page with no links,
          "Direct links to X's own recruiting questionnaires" is simply false,
          and it was what a school with nothing but a confirmed absence would
          have said. */}
      <p style={{ color: 'var(--sub)', lineHeight: 1.6, marginBottom: 22 }}>
        {school.rows.length ? (
          <>
            Direct links to {school.name}&apos;s own recruiting questionnaires
            {school.level ? `, ${school.level}` : ''}, {stateName}. Each one goes to the athletics
            department&apos;s form, not to a third-party service.
          </>
        ) : (
          <>
            {/* One string through to "looking.", not `{stateName} — and`: the
                JSX transform drops the space between an expression and a
                following literal, which shipped "D3, Illinois, and there". The
                same trap is recorded on the "Checked <date> against" line
                below. */}
            {`We went looking for ${school.name}’s recruiting questionnaire` +
              `${school.level ? `, ${school.level}` : ''}, ${stateName}, and there ` +
              `isn’t a working one to link. Here is what we checked and what to do instead, ` +
              `so you can stop looking.`}
          </>
        )}
      </p>

      {note && (
        <div role="note" style={{ borderLeft: '3px solid var(--gold)', paddingLeft: 12, margin: '-6px 0 22px', lineHeight: 1.55 }}>
          <div style={{ fontSize: 14 }}>
            <b>{note.headline}</b> {note.text}
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--sub)', marginTop: 4 }}>
            {/* One string for "Checked … against", for the same dropped-space reason as the absences below. */}
            {`Checked ${note.checked} against the `}
            {note.sources.map((src, i) => (
              <span key={src.url}>
                {i > 0 && ' and the '}
                <a href={src.url} target="_blank" rel="noopener noreferrer nofollow" style={{ color: 'inherit', textDecoration: 'underline' }}>{src.label}</a>
              </span>
            ))}.
          </div>
        </div>
      )}

      {/* The sign-up line, as on the state and division pages (2026-12-04).
          Single-school pages get more than half of the clicks from Google
          (273 of 502 in the 28 days to Dec 3) and had no sign-up prompt at
          all. After the dated note, which belongs with the lead. Not on a
          page with no forms: "Filling out a lot of these?" would be false. */}
      {school.rows.length > 0 && <TrackStrip />}
      {school.rows.length > 0 && <ReturnNote />}

      <div style={{ borderTop: '1px solid var(--line)', marginBottom: 26 }}>
        {school.rows.map(([, , level, gender, sport, url]) => (
          <div key={url} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, padding: '13px 0', borderBottom: '1px solid var(--line)' }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{sport}</div>
              <div style={{ fontSize: 12.5, color: 'var(--sub)' }}>
                {[teamLabel(gender), level].filter(Boolean).join(' · ')}
              </div>
            </div>
            <a className="btn ghost small" style={{ whiteSpace: 'nowrap', textDecoration: 'none' }}
               href={url} target="_blank" rel="noopener noreferrer nofollow"
               data-qform={slug} data-qname={school.name}>
              Open form ↗
            </a>
          </div>
        ))}
        {absent.map((a) => (
          <div key={`${a.gender || ''}${a.sport}`} style={{ padding: '13px 0', borderBottom: '1px solid var(--line)' }}>
            {/* Say the gender when only one squad is affected. Penn State
                publishes a real women's basketball questionnaire and an alumni
                form for the men, so a bare "Basketball" here would contradict
                the working link sitting directly above it. */}
            <div style={{ fontWeight: 700, fontSize: 15 }}>
              {a.gender ? `${a.gender}\u2019s ${a.sport}` : a.sport}
            </div>
            <div style={{ fontSize: 13, color: 'var(--sub)', lineHeight: 1.55, marginTop: 3 }}>
              {/* The lead follows the evidence. An entry resting on "we found
                  no link" must not assert there is none: Auburn and Nebraska
                  have working forms linked from nowhere findable. */}
              <b>
                {a.headline ||
                  (a.evidence === 'no link found'
                    ? 'No questionnaire we could find.'
                    : 'No public questionnaire.')}
              </b>{' '}
              {a.instead}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--sub)', marginTop: 4 }}>
              {/* One string, not `Checked {a.checked} against…`: the JSX
                  transform drops the space after the expression and ships
                  "2026-10-26against the program's own pages". */}
              {`Checked ${a.checked} against the program\u2019s own pages.`}
            </div>
          </div>
        ))}
      </div>
      {/* One Track button for the school (Dec 10 2026), right under its forms,
          where a family who just opened one decides what to do next. */}
      {school.rows.length > 0 && (
        <p style={{ margin: '-14px 0 26px' }}>
          <TrackLink slug={slug} label={`+ Track ${school.name} on your list`} />
        </p>
      )}

      {camps.length > 0 && (
        <>
          <h2 style={{ fontFamily: 'var(--font-display)', textTransform: 'uppercase', fontSize: '1.05rem', marginBottom: 8 }}>
            Upcoming camps at {school.name}
          </h2>
          <div style={{ borderTop: '1px solid var(--line)', marginBottom: 26 }}>
            {camps.map((c) => (
              <div key={`${c.camp_name}-${c.date}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--line)' }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-mono-fcp), monospace', fontSize: 11.5, letterSpacing: '.5px', textTransform: 'uppercase', color: 'var(--gold-dim, var(--sub))' }}>
                    {formatDate(c.date)}{c.city ? ` · ${c.city}` : ''}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{c.camp_name}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--sub)' }}>
                    {[c.division, c.cost != null ? `$${c.cost}` : null].filter(Boolean).join(' · ')}
                  </div>
                </div>
                {c.source_url && (
                  <a className="btn ghost small" style={{ whiteSpace: 'nowrap', textDecoration: 'none' }}
                     href={c.source_url} target="_blank" rel="noopener noreferrer nofollow">
                    Register ↗
                  </a>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* Genuinely useful and true of every school, which is the point: a page
          carrying one questionnaire link and nothing else is thin, and thin
          pages generated 242 at a time are what search engines penalise. This
          is the answer to what the searcher actually wants to know. */}
      <div style={{ background: 'var(--paper)', border: '1px solid var(--line)', borderRadius: 8, padding: '18px 20px', marginBottom: 26 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', textTransform: 'uppercase', fontSize: '1.05rem', marginBottom: 8 }}>
          What the questionnaire actually does
        </h2>
        <p style={{ color: 'var(--sub)', lineHeight: 1.65, fontSize: 14, marginBottom: 10 }}>
          A recruiting questionnaire is how a program opens a file on an athlete. Most coaching
          staffs won&apos;t track someone who hasn&apos;t submitted one, so it comes before the
          email, before the film link, and before a camp, not after.
        </p>
        <p style={{ color: 'var(--sub)', lineHeight: 1.65, fontSize: 14, marginBottom: 10 }}>
          Filling one in is not contact from a coach and it isn&apos;t a scholarship offer. It puts
          your name, position, grad year and film in front of the staff in the format they already
          work from. Submit it, then email the assistant who recruits your position or your region, 
          the staff page will say who that is.
        </p>
        <p style={{ color: 'var(--sub)', lineHeight: 1.65, fontSize: 14, margin: 0 }}>
          Eligibility rules and recruiting calendars differ by division and change from year to
          year. Confirm what applies to you with the NCAA, NAIA or NJCAA directly, and with the
          compliance office at any school you get serious about.
        </p>
      </div>

      {/* Sports from the rows, or from the absences when there are no rows —
          otherwise this renders a bare "More for Illinois:" with nothing after
          the colon. The sport is the same either way: someone who came here for
          a football questionnaire still wants the other football programmes in
          the state, and on an absence page that is the most useful link
          on the page. */}
      {(() => {
        const sports = school.rows.length
          ? [...new Set(school.rows.map((r) => r[4]))]
          : [...new Set(absent.map((a) => a.sport))];
        if (!sports.length) return null;
        return (
          <p style={{ margin: '0 0 26px', lineHeight: 1.6 }}>
            More for {stateName}:{' '}
            {sports.map((sport, i) => (
              <span key={sport}>
                {i > 0 && ' · '}
                <Link href={`/questionnaires/${slugify(sport)}/${slugify(stateName)}`}>
                  {stateName} {sport.toLowerCase()} questionnaires
                </Link>
              </span>
            ))}
          </p>
        );
      })()}

      {siblings.length > 0 && (
        <>
          <h2 style={{ fontFamily: 'var(--font-display)', textTransform: 'uppercase', fontSize: '1.05rem', marginBottom: 8 }}>
            Other {stateName} schools
          </h2>
          <p style={{ lineHeight: 2 }}>
            {siblings.map((s, i) => (
              <span key={s.slug}>
                {i > 0 && ' · '}
                <Link href={`/questionnaires/school/${s.slug}`}>{s.name}</Link>
              </span>
            ))}
          </p>
        </>
      )}
      {/* The same school's coaching staff page — but only when there is one.
          The two files name schools differently ("Cal Poly" here against
          "California Polytechnic State University" in the directory), so 103
          of 451 school pages linked to a 404 before this check. */}
      {hasCoachPage && (
        <p style={{ margin: '0 0 26px', lineHeight: 1.6 }}>
          <Link href={`/coaches/${coachSlug}`}>Find the coaching staff at this school →</Link>
        </p>
      )}


      <ReadNext slugs={['recruiting-questionnaires', 'how-to-email-a-college-coach', 'when-can-college-coaches-contact-you']} />

      <p style={{ marginTop: 30, fontSize: 12.5, color: 'var(--sub)', lineHeight: 1.6 }}>
        Links are checked by hand against each school&apos;s athletics site, but programs move their
        forms, if one is broken,{' '}
        <a href="mailto:info@recruitgrid.app">tell me</a> and I&apos;ll fix it.
      </p>
    </main>
  );
}
