import Link from 'next/link';
import { fieldsForSport, sportKey, TRACK_PAIRS } from '@/lib/stat-fields';
import { getEmbedUrl, isUploadedVideoUrl } from '@/lib/video-embed';
import styles from './profile.module.css';
import OpenBeacon from './OpenBeacon';
import CopyEmail from './CopyEmail';
import CopyText from './CopyText';

// The public profile, drawn from data the page has already fetched. Split out
// of page.jsx (Dec 19 2026) so it renders the same whether the data comes
// from the database or from an example, and so every section hides itself
// cleanly when its fields are empty.

const KIND_LABELS = {
  game: 'Game',
  tournament: 'Tournament',
  showcase: 'Showcase',
  camp: 'Camp',
  visit: 'Visit',
};

const PHONE_LABELS = { athlete: 'Athlete', parent: 'Parent', coach: 'Coach' };

const REF_ROLES = { hs: 'High school coach', club: 'Club / AAU coach', other: 'Coach' };

/** "Fri Oct 10" or "Oct 10-11", short enough to read at a glance. */
function eventDates(e) {
  // Dates are stored as plain YYYY-MM-DD. Parsing them with new Date(str)
  // would read them as UTC midnight and show the day before west of Greenwich.
  const at = (ymd) => {
    const [y, m, d] = String(ymd).split('-').map(Number);
    return new Date(y, m - 1, d);
  };
  const start = at(e.date);
  const fmtDay = (dt) => dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  if (e.end_date && e.end_date !== e.date) {
    const end = at(e.end_date);
    const sameMonth = start.getMonth() === end.getMonth();
    // A hyphen, not an en dash: her rule for anything a reader sees.
    return `${fmtDay(start)}-${sameMonth ? end.getDate() : fmtDay(end)}`;
  }
  return `${start.toLocaleDateString('en-US', { weekday: 'short' })} ${fmtDay(start)}`;
}

const norm = (s) => String(s || '').trim().toLowerCase();
const telHref = (p) => `tel:${String(p).replace(/[^\d+]/g, '')}`;

function FilmCard({ film, showSport, pinned = false }) {
  const embed = getEmbedUrl(film.url);
  const meta = [
    film.season,
    film.jersey_number ? `#${String(film.jersey_number).replace(/^#/, '')}` : '',
    showSport ? film.sport : '',
  ].filter((x) => String(x || '').trim());
  return (
    <div className={`${styles.filmCard} ${pinned ? styles.filmPinned : ''}`}>
      {embed ? (
        <div className={styles.filmEmbed}>
          <iframe
            src={embed}
            loading={pinned ? 'eager' : 'lazy'}
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : isUploadedVideoUrl(film.url) ? (
        <div className={styles.filmEmbed}>
          {/* #t=0.1 makes browsers (Safari above all) paint the first frame
              instead of an empty black box at 0:00. */}
          <video controls preload="metadata" playsInline src={film.url.includes('#') ? film.url : `${film.url}#t=0.1`} />
        </div>
      ) : (
        <div className={styles.filmThumb}>▶</div>
      )}
      <div className={styles.filmBody}>
        {pinned && <div className={styles.filmPinLabel}>Start here</div>}
        <div className={styles.filmTitle}>{film.title || 'Game film'}</div>
        {meta.length > 0 && <div className={styles.filmMeta}>{meta.join(' · ')}</div>}
        {film.description && <div className={styles.filmDesc}>{film.description}</div>}
        {/* The link is optional in the Film Locker, so a published entry can
            legitimately have no URL. Don't render a dead anchor for it. */}
        {film.url && (
          <a className={styles.filmLink} href={film.url} target="_blank" rel="noopener noreferrer">
            Open original ↗
          </a>
        )}
      </div>
    </div>
  );
}

function FilmGrid({ items, showSport }) {
  return (
    <div className={styles.filmGrid}>
      {items.map((f) => <FilmCard film={f} key={f.id} showSport={showSport} />)}
    </div>
  );
}

export default function ProfileView({ slug, profile, film = [], events = [], camps = [], isOwner = false }) {
  const stats = [];
  if (profile.position) stats.push(['Position', profile.position]);
  if (profile.height) stats.push(['Height', profile.height]);
  if (profile.weight) stats.push(['Weight', profile.weight]);
  if (profile.gpa) stats.push(['GPA', profile.gpa]);
  if (profile.show_ncaa_publicly && profile.ncaa_id) stats.push(['NCAA ID', profile.ncaa_id]);

  // Season stats, shown as their own strip. A coach arriving from an email
  // that said "Film and stats" is here for these, not for the height.
  const sv = profile.stats && typeof profile.stats === 'object' ? profile.stats : {};
  const val = (k) => String(sv[k] ?? '').trim();
  const season = [];
  if (sportKey(profile.sport) === 'track') {
    for (const [ek, mk] of TRACK_PAIRS) {
      if (val(ek) && val(mk)) season.push([val(ek), val(mk)]);
    }
  } else {
    for (const f of fieldsForSport(profile.sport) || []) {
      if (val(f.key)) season.push([f.pct ? `${f.label} %` : f.label, val(f.key)]);
    }
  }
  const statsContext = String(profile.stats_context || '').trim();

  const first = (profile.name || 'Athlete').split(' ')[0];
  const mailLink = profile.email
    ? `mailto:${encodeURIComponent(profile.email)}?subject=${encodeURIComponent('Following up on your recruiting profile')}`
    : null;
  const phoneLabel = PHONE_LABELS[profile.phone_label] || '';

  // "Dates and cities" (the default) keeps times and courts off the page and
  // offers this instead. A plain email, never a form: a coach will not fill
  // one in to learn a tip-off time.
  const showTimesAsk = profile.schedule_detail !== 'full' && Boolean(profile.email);
  const timesMailLink = showTimesAsk
    ? `mailto:${encodeURIComponent(profile.email)}?subject=${encodeURIComponent('Game times')}`
    : null;

  // Camps the athlete chose to list, merged into the same dated list as their
  // own games and tournaments.
  const schedule = [
    ...events,
    ...camps.map((c) => ({ id: `camp-${c.id}`, date: c.camp_date, end_date: null, kind: 'camp', title: c.name, location: c.location })),
  ]
    .filter((e) => e.date)
    .sort((a, b) => String(a.date).localeCompare(String(b.date)))
    .slice(0, 8);

  const cleanHandle = (h) => (h || '').trim().replace(/^@/, '');
  const socialLinks = [
    profile.instagram && { label: 'Instagram', url: `https://instagram.com/${cleanHandle(profile.instagram)}` },
    profile.twitter && { label: 'X / Twitter', url: `https://x.com/${cleanHandle(profile.twitter)}` },
    profile.facebook && { label: 'Facebook', url: `https://facebook.com/${cleanHandle(profile.facebook)}` },
  ].filter(Boolean);

  const schoolLocation = [profile.school_city, profile.school_state].filter(Boolean).join(', ');

  // Film: one pinned reel first, then highlights and full games apart when
  // there are both, so unedited game tape isn't lost among short clips. The
  // sport tag only earns its space when the clips cover more than one.
  const pinned = film.find((f) => f.is_pinned) || null;
  const rest = film.filter((f) => f !== pinned);
  const fullGames = rest.filter((f) => f.category === 'full_game');
  const highlights = rest.filter((f) => f.category !== 'full_game');
  const split = fullGames.length > 0 && highlights.length > 0;
  const showSport = new Set(film.map((f) => norm(f.sport)).filter(Boolean)).size > 1;

  // References: only present when the athlete turned them on (the public view
  // returns [] otherwise). Rows without a name are skipped.
  const refs = (Array.isArray(profile.coach_refs) ? profile.coach_refs : [])
    .filter((r) => r && String(r.name || '').trim());

  return (
    <>
      {!isOwner && slug && <OpenBeacon slug={slug} />}
      <div className={styles.cvHero}>
        <div className={styles.cvHeroInner}>
          <div className={styles.cvTop}>
            {profile.avatar_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.avatar_url} alt="" className={styles.cvAvatar} />
            )}
            <div>
              <div className={styles.cvName}>{profile.name || 'Athlete'}</div>
              <div className={styles.cvMeta}>
                {profile.sport || ''}
                {profile.grad_year ? ` · CLASS OF ${profile.grad_year}` : ''}
                {profile.school ? ` · ${profile.school}` : ''}
                {schoolLocation ? ` (${schoolLocation})` : ''}
              </div>
              {/* Only when the athlete ticked "show my club team" (supabase/87). */}
              {profile.club_team && <div className={styles.cvMeta}>Club: {profile.club_team}</div>}
            </div>
          </div>
          {stats.length > 0 && (
            <div className={styles.cvStats}>
              {stats.map(([k, v]) => (
                <div className={styles.cvStat} key={k}>
                  <div className={styles.cvStatK}>{k}</div>
                  <div className={styles.cvStatV}>{v}</div>
                </div>
              ))}
            </div>
          )}
          {season.length > 0 && (
            <>
              <div className={styles.cvSectionLabel}>
                Season stats{statsContext ? <span className={styles.cvContext}> · {statsContext}</span> : null}
              </div>
              <div className={styles.cvStats}>
                {season.map(([k, v]) => (
                  <div className={styles.cvStat} key={k}>
                    <div className={styles.cvStatK}>{k}</div>
                    <div className={styles.cvStatV}>{v}</div>
                  </div>
                ))}
              </div>
            </>
          )}
          {profile.key_stats && <div className={styles.cvStatNote}>{profile.key_stats}</div>}
          {profile.bio && <div className={styles.cvBio}>{profile.bio}</div>}
          <div className={styles.cvContact}>
            {mailLink && (
              <a className={styles.btnGold} href={mailLink}>
                Email {first}
              </a>
            )}
            {profile.phone && (
              <a className={styles.btnGold} href={telHref(profile.phone)}>
                Call {profile.phone}{phoneLabel ? ` · ${phoneLabel}` : ''}
              </a>
            )}
            {socialLinks.length > 0 && (
              <div className={styles.cvSocial}>
                {socialLinks.map((s) => (
                  <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.label}
                  </a>
                ))}
              </div>
            )}
            {profile.email && <CopyEmail email={profile.email} />}
          </div>
        </div>
      </div>

      <div className={styles.coachView}>
        {schedule.length > 0 && (
          <>
            {/* Above the film on purpose. A coach who has already watched the
                film comes back for this, and one who hasn't should see that
                there is somewhere to go and watch in person. */}
            <div className={styles.cvSectionTitle}>Where to watch</div>
            <div className={styles.schedule}>
              {schedule.map((e) => (
                <div className={styles.scheduleRow} key={e.id}>
                  <div className={styles.scheduleDate}>{eventDates(e)}</div>
                  <div>
                    <div className={styles.scheduleTitle}>{e.title}</div>
                    <div className={styles.scheduleMeta}>
                      {[KIND_LABELS[e.kind] || null, e.location, e.time_note].filter(Boolean).join(' · ')}
                    </div>
                    {e.note && <div className={styles.scheduleNote}>{e.note}</div>}
                  </div>
                </div>
              ))}
            </div>
            {showTimesAsk && events.length > 0 && (
              <div className={styles.scheduleAsk}>
                <span>Game times and courts are shared by email.</span>
                <a href={timesMailLink}>Email for game times →</a>
              </div>
            )}
          </>
        )}

        <div className={styles.cvSectionTitle}>Film</div>
        {film.length === 0 ? (
          <div className={styles.filmGrid}>
            <div className={styles.empty}>
              <b>No film linked yet</b>
              Ask the athlete directly for game or highlight film.
            </div>
          </div>
        ) : (
          <>
            {pinned && (
              <div className={styles.filmGrid}>
                <FilmCard film={pinned} showSport={showSport} pinned />
              </div>
            )}
            {split ? (
              <>
                <div className={styles.filmGroupLabel}>Highlights</div>
                <FilmGrid items={highlights} showSport={showSport} />
                <div className={styles.filmGroupLabel}>Full game film</div>
                <FilmGrid items={fullGames} showSport={showSport} />
              </>
            ) : (
              rest.length > 0 && (
                <>
                  {pinned && <div className={styles.filmGroupLabel}>More film</div>}
                  <FilmGrid items={rest} showSport={showSport} />
                </>
              )
            )}
          </>
        )}

        {refs.length > 0 && (
          <>
            {/* Coaches usually reach underclassmen through their high school
                or club coach, so these sit right after the film. */}
            <div className={`${styles.cvSectionTitle} ${styles.refsTitle}`}>Coaches</div>
            <div className={styles.refs}>
              {refs.map((r, i) => {
                const email = String(r.email || '').trim();
                const phone = String(r.phone || '').trim();
                const role = REF_ROLES[r.role] || REF_ROLES.other;
                return (
                  <div className={styles.ref} key={`${r.name}-${i}`}>
                    <div className={styles.refRole}>{role}</div>
                    <div className={styles.refName}>{r.name}</div>
                    {r.program && <div className={styles.refProgram}>{r.program}</div>}
                    {(email || phone) && (
                      <div className={styles.refActions}>
                        {email && (
                          <a className={styles.refBtn} href={`mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(`About ${profile.name || 'your athlete'}`)}`}>
                            Email
                          </a>
                        )}
                        {phone && <a className={styles.refBtn} href={telHref(phone)}>Call {phone}</a>}
                        {email && <CopyText text={email} label="Copy email" />}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}

        <div className={styles.cvFooter}>
          Shared via <Link href="/">RecruitGrid</Link>, a self-managed recruiting profile, not an agency or verified database.{' '}
          <Link href="/" className={styles.cvFooterGrow}>Build a free profile →</Link>
        </div>
      </div>
    </>
  );
}
