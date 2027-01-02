'use client';

import { useEffect, useRef, useState } from 'react';
import { staffDirectoryFor, staffSearchFor } from '@/lib/staff-directory';
import { STATE_NAMES } from '@/lib/questionnaire-directory';
import { genderOfText } from '@/lib/list-matches';
import { landingLinkFor } from '@/lib/landing-school';
import { track } from '@vercel/analytics';
import { gradYearOptions, YOUNGER_NOTE, YOUNGER_NOTE_PARENT } from '@/lib/grad-years';
import { FilmLinkNote } from './FilmLinkCheck';

// Three minutes from sign-in to coach-ready.
//
// As of 2026-09-09, 2 of 22 accounts had published a profile. Everything else
// in RecruitGrid — the profile link in every email, open alerts, "On your
// list", the parent update — depends on a published profile and a few schools,
// and the long My Info form was where people stopped. This asks only for what
// a coach needs to see, one short screen at a time, shows the profile the way
// a coach will, publishes it, and starts the list.
//
// Every step saves as it goes, so closing halfway loses nothing, and every
// step past the first can be skipped. The full My Info form is still there
// for everything else.
//
// Parents (2026-12-07). Every account had been set up as an athlete, and 1 of
// about 65 had ever added a parent, though the parent is usually who pays.
// So the first screen asks who is setting it up. A parent gets the same
// account worded about their athlete, saved with role 'parent' (it behaves
// exactly like 'athlete'; every check in the app is for 'coach'), which also
// lets the signup counts tell parents apart. A sixth screen after the schools
// offers the Sunday parent update: an athlete adds a parent's address, a
// parent gets it at their own, already confirmed because they signed in with
// it (app/api/parent-updates).

const SPORTS = ['Basketball', 'Baseball', 'Football', 'Soccer', 'Softball', 'Tennis', 'Track & Field', 'Volleyball'];
const LEVELS = ['D1', 'D2', 'D3', 'NAIA', 'JUCO'];
const LANES = [['dream', 'Dream'], ['target', 'Target'], ['safety', 'Safety']];

const slugify = (s) =>
  String(s || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

// The schools step (2026-12-03). It used to be "Your first three schools",
// three boxes and a staff-page link under each, and the data showed what that
// taught: of 13 families who built their list here, 10 never added a fourth
// school, 8 of the 9 sitting at three had no coach address for any of them,
// and the last screen's "open a staff page, add the coach's name and email"
// was where they left. Families who skipped this and built on the Roster
// reached 6 to 10 schools with addresses. So: no "three" finish line (rows
// can be added up to the free plan's ten), and each school shows the coach
// the free roster card would suggest (/api/coach-suggest), with its source
// and date and a tick box, so the list can be written to the moment setup
// ends. The last screen then offers the first email, to a realistic school.
const fmtDate = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
};
const hostOf = (url) => { try { return new URL(url).host.replace(/^www\./, ''); } catch { return ''; } };
const MAX_SETUP_SCHOOLS = 10;
// The first email is practice, so it goes to a realistic fit before the dream.
const FIRST_EMAIL_ORDER = { target: 0, safety: 1, dream: 2 };

export default function SetupWizard({ supabase, user, infoForm, film, alreadyPublished = false, publishedSlug = '', athleteGender = '', freeLimit = null, coachCount = 0, role = '', parentEmail = '', landing = null, onParentAdded, onProfileSaved, onFilmAdded, onCoachesAdded, onChooseCoach, onClose, onFinish, onGoRoster, onWriteFirst }) {
  const thisYear = new Date().getFullYear();
  const gradYears = gradYearOptions(new Date(), infoForm.gradYear);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  // Anything the 60-second quiz already asked (app/quiz) is carried over, so a
  // family that came in that way types less. Their own saved profile always
  // wins; the quiz only fills blanks.
  const [quiz] = useState(() => {
    try { return JSON.parse(localStorage.getItem('rg-quiz') || '{}') || {}; } catch { return {}; }
  });
  const quizProfile = quiz.profile || {};
  // Who is setting this up. Known ahead when they said so already: the
  // questionnaire pages' "I'm a parent" link (?intent=parent, kept through
  // sign-up in localStorage and on the new account), the quiz's first
  // question, or an earlier pass through this setup.
  const [who, setWho] = useState(() => {
    let intent = '';
    try { intent = new URLSearchParams(window.location.search).get('intent') || localStorage.getItem('rg-intent') || ''; } catch { /* no storage */ }
    if (role === 'parent' || intent === 'parent' || user?.user_metadata?.rg_intent === 'parent' || quiz.answers?.who === 'parent') return 'parent';
    if (role === 'athlete' || quiz.answers?.who === 'athlete') return 'athlete';
    return '';
  });
  const isParent = who === 'parent';
  // null until typed in, so the box can start from the right address for
  // whichever choice was made on the first screen.
  const [parentAddr, setParentAddr] = useState(null);
  const [parentResult, setParentResult] = useState(null);
  const quizLanes = Array.isArray(quiz.lanes) ? quiz.lanes : [];
  const [f, setF] = useState({
    name: infoForm.name || '',
    gradYear: infoForm.gradYear || (gradYears.includes(quizProfile.gradYear) ? quizProfile.gradYear : ''),
    sport: infoForm.sport || quizProfile.sport || '',
    position: infoForm.position || '',
    height: infoForm.height || '',
    school: infoForm.school || '',
    schoolCity: infoForm.schoolCity || '',
    schoolState: infoForm.schoolState || quizProfile.schoolState || '',
    gpa: infoForm.gpa || quizProfile.gpa || '',
  });
  const [filmUrl, setFilmUrl] = useState('');
  const [filmSaved, setFilmSaved] = useState(false);
  const [publishedHere, setPublishedHere] = useState(false);
  const [slug, setSlug] = useState(slugify(infoForm.name));
  const [slugTouched, setSlugTouched] = useState(false);
  const [schools, setSchools] = useState([
    { school: '', level: 'D2', tier: 'target' },
    { school: '', level: 'D2', tier: 'target' },
    { school: '', level: 'NAIA', tier: 'safety' },
  ]);
  // The school they were looking at when they found RecruitGrid
  // (lib/landing-school.js), put in the first box once, and only while that
  // box is still empty. It is a filled-in row like any other: they can change
  // it, and nothing is added until they finish this step.
  const landingUsed = useRef(false);
  useEffect(() => {
    if (!landing || landingUsed.current) return;
    landingUsed.current = true;
    setSchools((all) => (all[0].school.trim()
      ? all
      : [{ school: landing.name, level: LEVELS.includes(landing.level) ? landing.level : 'D1', tier: 'target', landing: true }, ...all.slice(1)]));
  }, [landing]);
  // Coach lookups for the schools step, keyed by "school|level" so editing a
  // row asks again and an unchanged row is never asked twice. `declined`
  // holds the rows whose suggestion was unticked.
  const [lookups, setLookups] = useState({});
  const asked = useRef(new Set());
  const [declined, setDeclined] = useState({});
  const [added, setAdded] = useState([]);
  const gender = genderOfText(f.sport) || athleteGender || '';
  const rowKey = (r) => `${r.school.trim()}|${r.level}`;
  // Free accounts can hold ten schools; count the ones already on the roster.
  const maxRows = freeLimit == null ? MAX_SETUP_SCHOOLS : Math.min(MAX_SETUP_SCHOOLS, Math.max(3, freeLimit - coachCount));

  useEffect(() => {
    if (step !== 5 || !f.sport) return undefined;
    // Debounced: the school box is typed into, and a request per keystroke
    // would be a request per letter of "Massachusetts".
    const t = setTimeout(() => {
      for (const r of schools) {
        const name = r.school.trim();
        const k = rowKey(r);
        if (name.length < 3 || asked.current.has(k)) continue;
        asked.current.add(k);
        setLookups((m) => ({ ...m, [k]: { status: 'loading' } }));
        const qs = new URLSearchParams({ school: name, level: r.level, sport: f.sport, gender });
        fetch(`/api/coach-suggest?${qs}`)
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => setLookups((m) => ({ ...m, [k]: { status: data ? 'done' : 'error', data } })))
          .catch(() => setLookups((m) => ({ ...m, [k]: { status: 'error' } })));
      }
    }, 450);
    return () => clearTimeout(t);
  }, [step, schools, f.sport, gender]);

  // Schools to tap and names to type against (lib/school-picks.js, Dec 18
  // 2026). This step used to be blank boxes, and 11 of the 23 people who never
  // added a school in 30 days left right here, one step after publishing.
  const [picks, setPicks] = useState({ key: '', picks: [], names: [] });
  const picksKey = `${f.sport}|${gender}|${f.schoolState}`;
  useEffect(() => {
    if (step !== 5 || !f.sport || picks.key === picksKey) return undefined;
    let live = true;
    const qs = new URLSearchParams({ sport: f.sport, gender, state: f.schoolState || '' });
    fetch(`/api/school-picks?${qs}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => { if (live && data) setPicks({ key: picksKey, picks: data.picks || [], names: data.names || [] }); })
      .catch(() => {});
    return () => { live = false; };
  }, [step, f.sport, gender, f.schoolState, picksKey, picks.key]);
  const levelOfName = (name) => {
    const n = name.trim().toLowerCase();
    const hit = n && picks.names.find((x) => x[0].toLowerCase() === n);
    return hit && LEVELS.includes(hit[1]) ? hit[1] : '';
  };
  const onList = (name) => schools.some((r) => r.school.trim().toLowerCase() === name.toLowerCase());
  // A tapped school goes in the first empty box, or a new row if none is empty.
  const addPick = (p) => {
    if (onList(p.name)) return;
    setSchools((all) => {
      const level = LEVELS.includes(p.level) ? p.level : 'D2';
      const i = all.findIndex((r) => !r.school.trim());
      if (i >= 0) return all.map((r, j) => (j === i ? { ...r, school: p.name, level, landing: false } : r));
      if (all.length >= maxRows) return all;
      return [...all, { school: p.name, level, tier: 'target' }];
    });
  };

  // Which screens people reach, as a Vercel Analytics event, so the next time
  // setup leaks it shows where without guessing from saved data.
  useEffect(() => {
    try { track('Setup step', { step: String(step) }); } catch { /* analytics is never worth an error */ }
  }, [step]);

  const suggestionFor = (r) => {
    const l = lookups[rowKey(r)];
    return l?.status === 'done' && l.data?.best?.email ? l.data : null;
  };
  // Retyping the landing school's box makes it an ordinary row.
  const setRow = (i, patch) => setSchools((all) => all.map((x, j) => (j === i ? { ...x, ...patch, ...(patch.school !== undefined ? { landing: false } : {}) } : x)));

  const set = (patch) => {
    setF((prev) => ({ ...prev, ...patch }));
    if (patch.name !== undefined && !slugTouched) setSlug(slugify(patch.name));
  };
  const hasFilm = film.length > 0 || filmSaved;
  const STEPS = 6;
  // The athlete, as a parent's screens name them.
  const first = f.name.trim().split(/\s+/)[0] || '';
  const athletes = first ? `${first}'s` : "your athlete's";
  const Athletes = first ? `${first}'s` : "Your athlete's";
  const parentValue = parentAddr ?? (parentEmail || (isParent ? user?.email || '' : ''));

  async function saveProfile(extra = {}) {
    const row = {
      id: user.id,
      role: isParent ? 'parent' : 'athlete',
      name: f.name.trim(),
      grad_year: f.gradYear,
      sport: f.sport,
      position: f.position.trim(),
      height: f.height.trim(),
      school: f.school.trim(),
      school_city: f.schoolCity.trim(),
      school_state: f.schoolState,
      gpa: f.gpa.trim(),
      ...extra,
    };
    const { error: err } = await supabase.from('profiles').upsert(row, { onConflict: 'id' });
    if (err) return err;
    onProfileSaved(row);
    return null;
  }

  async function next(action) {
    setError('');
    setBusy(true);
    try {
      if (step === 1) {
        if (!f.name.trim() || !f.gradYear || !f.sport) {
          setError(isParent ? "Add your athlete's name, graduation year and sport to keep going." : 'Add your name, graduation year and sport to keep going.');
          return;
        }
        const err = await saveProfile();
        if (err) return setError("Couldn't save: " + err.message);
      }
      if (step === 2) {
        const err = await saveProfile();
        if (err) return setError("Couldn't save: " + err.message);
      }
      if (step === 3 && action !== 'skip' && filmUrl.trim()) {
        const url = filmUrl.trim();
        if (!/^https?:\/\/\S+\.\S+/.test(url)) return setError('Paste the full link, starting with https://');
        const { data, error: err } = await supabase
          .from('film')
          .insert({ user_id: user.id, title: 'Highlights', url, sport: f.sport, description: '' })
          .select()
          .single();
        if (err) return setError("Couldn't save the film link: " + err.message);
        onFilmAdded(data);
        setFilmSaved(true);
        setFilmUrl('');
      }
      if (step === 4 && action !== 'skip') {
        const s = slugify(slug);
        if (!s) return setError('Pick a web address for your profile (letters, numbers and dashes).');
        const err = await saveProfile({ public_slug: s, public_published: true });
        if (err) {
          if (err.code === '23505') {
            const suggestion = slugify(`${s}-${f.gradYear || thisYear}`);
            setSlug(suggestion);
            setSlugTouched(true);
            return setError(`recruitgrid.app/${s} is taken. How about recruitgrid.app/${suggestion}?`);
          }
          return setError("Couldn't publish: " + err.message);
        }
        setPublishedHere(true);
      }
      if (step === 5 && action !== 'skip') {
        const picked = schools.filter((r) => r.school.trim().length >= 2);
        const landingForm = landing?.sent ? landingLinkFor(landing, f.sport, gender) : null;
        const landingFormUrl = landingForm?.external ? landingForm.href : '';
        const rows = picked.map((r) => {
          const s = !declined[rowKey(r)] && suggestionFor(r);
          return {
            user_id: user.id,
            name: s ? s.best.name : 'Coaching Staff',
            email: s ? s.best.email : null,
            school: r.school.trim(),
            level: r.level,
            tier: r.tier,
            sport: f.sport,
            status: 'not_contacted',
            // Saved from a questionnaire page's return note as sent (Dec 14 2026).
            ...(r.landing && landing?.sent ? { questionnaire_submitted_at: new Date().toISOString(), ...(landingFormUrl ? { questionnaire_url: landingFormUrl } : {}) } : {}),
          };
        });
        if (rows.length) {
          const { data, error: err } = await supabase.from('coaches').insert(rows).select();
          if (err) {
            // 42501 is the free plan's ten-school cap, in the insert policy.
            if (err.code === '42501') return setError('The free plan holds ten schools. Remove a few here, or add the rest from your Roster after.');
            return setError("Couldn't add those schools: " + err.message);
          }
          // Titles aren't stored on coaches, so carry them over for the last screen.
          const titleOf = new Map(picked.map((r) => { const s = suggestionFor(r); return [`${r.school.trim()}|${s?.best?.email || ''}`, s?.best?.title || '']; }));
          setAdded((data || []).map((c) => ({ ...c, title: titleOf.get(`${c.school}|${c.email || ''}`) || '' })));
          onCoachesAdded(data || []);
        }
      }
      if (step === 6 && action !== 'skip') {
        const email = parentValue.trim().toLowerCase();
        if (email && email !== String(parentEmail || '').toLowerCase()) {
          const res = await fetch('/api/parent-updates', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
          }).catch(() => null);
          const body = res ? await res.json().catch(() => ({})) : {};
          if (!res?.ok) return setError(body.error || "Couldn't save that address. Try again, or skip and add it later under Account.");
          const confirmed = body.status === 'confirmed';
          onParentAdded?.(email, confirmed);
          setParentResult({ email, confirmed });
        }
      }
      setStep((n) => n + 1);
    } finally {
      setBusy(false);
    }
  }

  const back = () => {
    setError('');
    setStep((n) => Math.max(0, n - 1));
  };

  const progress = step >= 1 && step <= STEPS && (
    <div className="setup-progress" aria-label={`Step ${step} of ${STEPS}`}>
      {Array.from({ length: STEPS }, (_, i) => (
        <span key={i} className={i < step ? 'on' : ''} />
      ))}
    </div>
  );

  const actions = (primary, { skip = false, skipLabel = 'Skip for now', primaryDisabled = false } = {}) => (
    <>
      {error && <p className="setup-error">{error}</p>}
      <div className="modal-actions" style={{ flexWrap: 'wrap' }}>
        <button type="button" className="btn ghost" onClick={back} disabled={busy}>Back</button>
        {skip && (
          <button type="button" className="btn ghost" onClick={() => next('skip')} disabled={busy}>
            {skipLabel}
          </button>
        )}
        <button type="button" className="btn gold" onClick={() => next()} disabled={busy || primaryDisabled}>
          {busy ? 'Saving…' : primary}
        </button>
      </div>
    </>
  );

  const vitals = [f.gradYear && `Class of ${f.gradYear}`, f.position, f.height].filter(Boolean).join(' · ');
  const schoolLine = [f.school, [f.schoolCity, f.schoolState].filter(Boolean).join(', ')].filter(Boolean).join(' · ');

  return (
    <div className="modal-overlay">
      <div className="modal setup-modal" onClick={(e) => e.stopPropagation()}>
        {progress}

        {step === 0 && (
          <>
            <h3>Get coach-ready in 3 minutes</h3>
            <p className="setup-lead"><b>Who&apos;s setting this up?</b></p>
            <button type="button" className={`setup-choice${who === 'athlete' ? ' on' : ''}`} aria-pressed={who === 'athlete'} onClick={() => { setWho('athlete'); setError(''); }}>
              <b>I&apos;m the athlete</b>
              <span>Your profile, your schools, your emails to coaches</span>
            </button>
            <button type="button" className={`setup-choice${isParent ? ' on' : ''}`} aria-pressed={isParent} onClick={() => { setWho('parent'); setError(''); }}>
              <b>I&apos;m a parent, setting this up for my athlete</b>
              <span>Same account, worded for you. Your athlete can still send the emails.</span>
            </button>
            <p className="hint" style={{ marginTop: 10 }}>Everything saves as you go. After the next screen, you can skip any step.</p>
            {error && <p className="setup-error">{error}</p>}
            <div className="modal-actions" style={{ flexWrap: 'wrap' }}>
              <button type="button" className="btn ghost" onClick={onClose}>Look around first</button>
              {/* Not disabled until a choice is made: a disabled gold button
                  looks the same as a live one here, so it just seems broken. */}
              <button
                type="button"
                className="btn gold"
                onClick={() => { if (who) { setError(''); setStep(1); } else setError('Pick one first: the athlete or a parent.'); }}
              >
                Let&apos;s go →
              </button>
            </div>
            <button type="button" className="setup-link" onClick={onChooseCoach}>
              I&apos;m a club or team coach, not an athlete
            </button>
          </>
        )}

        {step === 1 && (
          <>
            <h3>{isParent ? 'About your athlete' : 'Who you are'}</h3>
            <div className="field">
              <label>{isParent ? "Your athlete's full name" : 'Your full name'}</label>
              <input autoFocus value={f.name} onChange={(e) => set({ name: e.target.value })} placeholder="First and last name" />
            </div>
            <div className="field-row">
              <div className="field">
                <label>Graduation year</label>
                <select value={f.gradYear} onChange={(e) => set({ gradYear: e.target.value })}>
                  <option value="">Choose…</option>
                  {gradYears.map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Sport</label>
                <select value={SPORTS.includes(f.sport) ? f.sport : f.sport ? '__other' : ''} onChange={(e) => set({ sport: e.target.value === '__other' ? f.sport : e.target.value })}>
                  <option value="">Choose…</option>
                  {SPORTS.map((s) => <option key={s} value={s}>{s}</option>)}
                  {f.sport && !SPORTS.includes(f.sport) && <option value="__other">{f.sport}</option>}
                </select>
              </div>
            </div>
            <p className="hint">{isParent ? YOUNGER_NOTE_PARENT : YOUNGER_NOTE}</p>
            {isParent && (
              <p className="hint">
                {`Coaches like hearing from the athlete. You can set everything up here and have ${first || 'your athlete'} send the emails, or send them yourself.`}
              </p>
            )}
            {actions('Next →')}
          </>
        )}

        {step === 2 && (
          <>
            <h3>What a coach looks for first</h3>
            <div className="field-row">
              <div className="field">
                <label>Position</label>
                <input autoFocus value={f.position} onChange={(e) => set({ position: e.target.value })} placeholder="e.g. PG, Shortstop, Setter" />
              </div>
              <div className="field">
                <label>Height</label>
                <input value={f.height} onChange={(e) => set({ height: e.target.value })} placeholder={`e.g. 6'2"`} />
              </div>
            </div>
            <div className="field">
              <label>High school</label>
              <input value={f.school} onChange={(e) => set({ school: e.target.value })} placeholder="e.g. Durango High School" />
            </div>
            <div className="field-row" style={{ gridTemplateColumns: 'minmax(0, 1fr) 96px 96px' }}>
              <div className="field">
                <label>City</label>
                <input value={f.schoolCity} onChange={(e) => set({ schoolCity: e.target.value })} placeholder="e.g. Las Vegas" />
              </div>
              <div className="field">
                <label>State</label>
                <select value={f.schoolState} onChange={(e) => set({ schoolState: e.target.value })}>
                  <option value="">–</option>
                  {Object.keys(STATE_NAMES).sort().map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
              </div>
              <div className="field">
                <label>GPA</label>
                <input value={f.gpa} onChange={(e) => set({ gpa: e.target.value })} placeholder="3.5" />
              </div>
            </div>
            {actions('Next →')}
          </>
        )}

        {step === 3 && (
          <>
            <h3>{isParent ? `${Athletes} film` : 'Your film'}</h3>
            {film.length > 0 ? (
              <p className="setup-lead">You already have film saved. Nice. Add another link, or keep going.</p>
            ) : (
              <p className="setup-lead">One link is enough to start. Coaches open film before anything else.</p>
            )}
            <div className="field">
              <label>Hudl or YouTube link</label>
              <input autoFocus type="url" value={filmUrl} onChange={(e) => setFilmUrl(e.target.value)} placeholder="https://www.hudl.com/video/…" />
              <FilmLinkNote url={filmUrl} />
            </div>
            <p className="hint">No highlight video yet? A link to a full game works too, or skip this and add film later from the Film tab.</p>
            {actions(filmUrl.trim() ? 'Save & next →' : 'Next →', { skip: !film.length })}
          </>
        )}

        {step === 4 && (
          <>
            <h3>{isParent ? `${Athletes} profile` : 'Your profile'}</h3>
            <p className="setup-lead">{isParent ? `This is roughly what a coach sees when they open ${athletes} link.` : 'This is roughly what a coach sees when they open your link.'}</p>
            <div className="setup-preview">
              <div className="setup-preview-name">{f.name || (isParent ? "Your athlete's name" : 'Your name')}</div>
              <div className="setup-preview-vitals">{[f.sport, vitals].filter(Boolean).join(' · ') || 'Sport · Class · Position · Height'}</div>
              {schoolLine && <div className="setup-preview-line">{schoolLine}</div>}
              {f.gpa && <div className="setup-preview-line">{f.gpa} GPA</div>}
              <div className="setup-preview-line">{hasFilm ? '▶ Film' : 'No film yet. You can add it later'}</div>
            </div>
            <div className="field" style={{ marginTop: 14 }}>
              <label>{isParent ? `${Athletes} profile web address` : "Your profile's web address"}</label>
              <div className="setup-slug">
                <span>recruitgrid.app/</span>
                <input value={slug} onChange={(e) => { setSlug(e.target.value); setSlugTouched(true); }} />
              </div>
            </div>
            {/* Dec 19 2026: 49 of 64 published profiles had never been sent to a
                coach, all published here on day one. "Publish" and "live" read
                like being listed where coaches search, which is how the big
                recruiting databases are sold. Say plainly that it only works
                when it is sent. */}
            <p className="setup-sendnote">Coaches won&apos;t come across this on their own. It&apos;s hidden from Google, and a coach sees it when {isParent ? 'you or your athlete send' : 'you send'} them the link.</p>
            <p className="hint">You can take it down any time.</p>
            {actions(isParent ? `Create ${athletes} profile link →` : 'Create my profile link →', { skip: true })}
          </>
        )}

        {step === 5 && (
          <>
            <h3>{isParent ? `Start ${athletes} list of schools` : 'Start your list of schools'}</h3>
            <p className="setup-lead">Most families end up with 8 to 10: a couple of dream schools, several targets and a few sure things. Not sure yet? Tap a few to start. You can change them any time.</p>
            {picks.picks.length > 0 && (
              <div className="setup-picks">
                <div className="setup-picks-k">
                  {`${STATE_NAMES[f.schoolState] || 'Nearby'} schools with ${f.sport.toLowerCase()} questionnaires`}
                </div>
                <div className="setup-picks-list">
                  {picks.picks.map((p) => {
                    const on = onList(p.name);
                    const full = !on && schools.every((r) => r.school.trim()) && schools.length >= maxRows;
                    return (
                      <button
                        type="button"
                        key={p.name}
                        className={on ? 'setup-pick on' : 'setup-pick'}
                        disabled={on || full}
                        onClick={() => addPick(p)}
                      >
                        {on ? '\u2713 ' : '+ '}{p.name}{p.level ? <span>{p.level}</span> : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {quizLanes.length > 0 && (
              <div className="setup-quiz-lanes">
                <b>From your quiz:</b>{' '}
                {quizLanes.map((l, i) => (
                  <span key={l.tier}>
                    {i > 0 && ' · '}
                    {LANES.find(([v]) => v === l.tier)?.[1]}: {l.text}
                  </span>
                ))}
              </div>
            )}
            {schools.map((r, i) => {
              const name = r.school.trim();
              const dir = name.length >= 3 ? staffDirectoryFor(r.school, { level: r.level }) : '';
              const k = rowKey(r);
              const l = lookups[k];
              const s = suggestionFor(r);
              const staffLink = (
                <a className="staff-link" href={dir || staffSearchFor(r.school, f.sport)} target="_blank" rel="noopener noreferrer">
                  {dir ? 'Coaching staff ↗' : 'Search for the coaching staff ↗'}
                </a>
              );
              const landingLink = r.landing && !landing?.sent ? landingLinkFor(landing, f.sport, gender) : null;
              return (
                <div key={i} className={r.landing ? 'setup-school setup-school-landing' : 'setup-school'}>
                  {r.landing && <div className="setup-landing-tag">{landing?.sent ? 'Questionnaire sent \u2713' : 'You were looking at this one'}</div>}
                  <input
                    autoFocus={i === 0 && !picks.picks.length}
                    value={r.school}
                    list="setup-school-names"
                    onChange={(e) => {
                      const level = levelOfName(e.target.value);
                      setRow(i, level ? { school: e.target.value, level } : { school: e.target.value });
                    }}
                    placeholder={['e.g. Western Oregon University', 'Another school', 'A sure thing'][i] || 'Another school'}
                  />
                  <select value={r.level} onChange={(e) => setRow(i, { level: e.target.value })}>
                    {LEVELS.map((lv) => <option key={lv} value={lv}>{lv}</option>)}
                  </select>
                  <select value={r.tier} onChange={(e) => setRow(i, { tier: e.target.value })}>
                    {LANES.map(([v, lb]) => <option key={v} value={v}>{lb}</option>)}
                  </select>
                  {name.length >= 3 && (
                    s ? (
                      <label className="setup-coach">
                        <input type="checkbox" aria-label={`Use ${s.best.name}'s address`} checked={!declined[k]} onChange={(e) => setDeclined((d) => ({ ...d, [k]: !e.target.checked }))} />
                        <span>
                          {s.best.kind === 'staff' && <span className="setup-coach-src">Program contact: </span>}
                          <b>{s.best.name}</b>{s.best.title ? `, ${s.best.title}` : ''}{' '}
                          <span className="setup-coach-addr">{s.best.email}</span>
                          <span className="setup-coach-src">
                            {' '}· from <a className="staff-link" href={s.url} target="_blank" rel="noopener noreferrer">{hostOf(s.url)} ↗</a>
                            {s.checkedAt ? `, checked ${fmtDate(s.checkedAt)}` : ''}
                          </span>
                        </span>
                      </label>
                    ) : l?.status === 'loading' ? (
                      <div className="setup-coach-none">Looking up {name}&apos;s staff…</div>
                    ) : l ? (
                      <div className="setup-coach-none">No coach address on file yet. {staffLink}</div>
                    ) : (
                      <div className="setup-coach-none">{staffLink}</div>
                    )
                  )}
                  {landingLink && (
                    <div className="setup-coach-none">
                      {'Questionnaire: '}
                      <a className="staff-link" href={landingLink.href} target="_blank" rel="noopener noreferrer">{`${landingLink.label} \u2197`}</a>
                    </div>
                  )}
                </div>
              );
            })}
            {schools.length < maxRows && (
              <button
                type="button"
                className="setup-add-school"
                onClick={() => setSchools((all) => [...all, { school: '', level: 'D2', tier: 'target' }])}
              >
                <b>+ Add another school</b>
                {freeLimit != null && <span>{coachCount + schools.length} of {freeLimit} on the Free plan</span>}
              </button>
            )}
            {picks.names.length > 0 && (
              <datalist id="setup-school-names">
                {picks.names.map(([n]) => <option key={n} value={n} />)}
              </datalist>
            )}
            <p className="hint">We fill in a coach&apos;s address when the school&apos;s own staff page lists one, so you can write to them as soon as you finish. Untick any you&apos;d rather not use.</p>
            {(() => {
              const n = schools.filter((r) => r.school.trim().length >= 2).length;
              return actions(n ? `Add ${n} school${n === 1 ? '' : 's'} & finish →` : 'Add schools & finish →', { skip: true });
            })()}
          </>
        )}

        {step === 6 && (
          isParent ? (
            <>
              <h3>Your Sunday update</h3>
              <p className="setup-lead">
                {`Every Sunday we'll email you how ${first ? `${first}'s` : 'the'} week went: coaches written to, who opened ${athletes} profile and what's next.`}
              </p>
              <div className="field">
                <label htmlFor="setup-parent-email">Send it to</label>
                <input id="setup-parent-email" type="email" autoComplete="email" value={parentValue} onChange={(e) => setParentAddr(e.target.value)} />
              </div>
              <p className="hint">Already filled in with the address you signed up with. Change it if you like.</p>
              {actions('Finish →', { skip: true, skipLabel: 'No thanks' })}
            </>
          ) : (
            <>
              <h3>Who helps with your recruiting?</h3>
              <p className="setup-lead">
                Add a parent and they&apos;ll get a short email every Sunday about how it&apos;s going. They confirm once
                and can stop any time.
              </p>
              <div className="setup-sunday">
                <div className="setup-first-email-k">What they get on Sunday (an example)</div>
                <div>
                  <b>{first ? `${first}'s` : 'Your'} week:</b> wrote to 3 coaches · 1 opened {first ? `${first}'s` : 'your'} profile · 2 questionnaires sent
                </div>
                <div>
                  <b>Next:</b> follow up with {added.find((c) => c.tier === 'target')?.school || added[0]?.school || 'a target school'} on Thursday
                </div>
              </div>
              <div className="field">
                <label htmlFor="setup-parent-email">Parent&apos;s email</label>
                <input id="setup-parent-email" type="email" autoComplete="off" placeholder="parent@email.com" value={parentValue} onChange={(e) => setParentAddr(e.target.value)} />
              </div>
              {actions(parentValue.trim() ? 'Add and finish →' : 'Finish →', { skip: true })}
            </>
          )
        )}

        {step === 7 && (() => {
          const live = publishedHere || alreadyPublished;
          const withAddr = added.filter((c) => (c.email || '').trim());
          const missing = added.filter((c) => !(c.email || '').trim());
          // Only offer the first email once the profile is live: until then
          // the {{profile_link}} in every template is blank.
          const firstSchool = live && onWriteFirst
            ? [...withAddr].sort((a, b) => (FIRST_EMAIL_ORDER[a.tier] ?? 3) - (FIRST_EMAIL_ORDER[b.tier] ?? 3))[0]
            : null;
          return (
            <>
              <h3>{isParent ? `${Athletes} profile is ready to send` : 'Your profile is ready to send'}</h3>
              <ul className="setup-list">
                <li>
                  {live
                    ? <>{isParent ? `${Athletes} profile link` : 'Your profile link'}: <b>recruitgrid.app/{publishedHere ? slugify(slug) : publishedSlug}</b>. Coaches see it when it&apos;s sent to them</>
                    : isParent
                      ? <>The details are saved. Publish the profile from <b>My Info</b> when you&apos;re ready</>
                      : <>Your details are saved. Publish your profile from <b>My Info</b> when you&apos;re ready</>}
                </li>
                {added.length ? (
                  <li>
                    <b>{added.length} school{added.length === 1 ? '' : 's'}</b> on {isParent ? 'the' : 'your'} Roster
                    {withAddr.length ? <>, <b>{withAddr.length === added.length ? (added.length === 1 ? 'with' : 'all with') : `${withAddr.length} with`} a coach&apos;s address</b></> : null}
                  </li>
                ) : (
                  <li>{isParent ? 'The schools are on the' : 'Your schools are on your'} <b>Roster</b></li>
                )}
                <li>When a coach opens the profile link you send, you&apos;ll get an email</li>
                {parentResult && (
                  <li>
                    {parentResult.confirmed
                      ? <>The Sunday update goes to <b>{parentResult.email}</b></>
                      : <><b>{parentResult.email}</b> gets one email to confirm the Sunday update</>}
                  </li>
                )}
              </ul>
              {firstSchool ? (
                <>
                  <div className="setup-first-email">
                    <div className="setup-first-email-k">{isParent ? 'The first email is ready' : 'Your first email is ready'}</div>
                    <div className="setup-first-email-to">
                      To {firstSchool.name}{firstSchool.title ? `, ${firstSchool.title}` : ''} at {firstSchool.school}
                    </div>
                    <p>
                      {isParent
                        ? `It's already written from ${athletes} profile. Read it, change anything you like and press send, or hand it to ${first || 'your athlete'} to send.`
                        : "It's already written from your profile. Read it, change anything you like and press send. It takes about two minutes."}
                    </p>
                  </div>
                  {missing.length > 0 && (
                    <p className="hint">
                      {missing.length === 1
                        ? <>{missing[0].school} has no coach address on file yet. Its staff page is linked on your Roster.</>
                        : <>{missing.length} schools have no coach address on file yet. Their staff pages are linked on your Roster.</>}
                    </p>
                  )}
                  <div className="modal-actions" style={{ flexWrap: 'wrap' }}>
                    <button type="button" className="btn ghost" onClick={onGoRoster || onFinish}>Go to my roster</button>
                    <button type="button" className="btn gold" onClick={() => onWriteFirst(firstSchool.id)}>{isParent ? 'Write the first email →' : 'Write my first email →'}</button>
                  </div>
                </>
              ) : (
                <>
                  <p className="setup-lead" style={{ marginTop: 12 }}>
                    <b>Next:</b> {withAddr.length
                      ? <>publish your profile from <b>My Info</b>, then use <b>✉ Write to coaches</b> to send your first emails.</>
                      : <>open a school&apos;s staff page, add the coach&apos;s name and email, then use <b>✉ Write to coaches</b> to send your first emails.</>}
                  </p>
                  <div className="modal-actions">
                    <button type="button" className="btn gold" onClick={onFinish}>Go to my roster →</button>
                  </div>
                </>
              )}
            </>
          );
        })()}
      </div>
    </div>
  );
}
