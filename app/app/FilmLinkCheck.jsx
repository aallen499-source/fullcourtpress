'use client';

// Tells a family when a coach can't open a Google Drive clip, while they can
// still fix it: under the link as they add it, and at the top of the Film
// Locker for clips already saved. What counts as private is decided in
// lib/film-link-check.js. No answer means no message.

import { useEffect, useRef, useState } from 'react';
import { driveCheckUrl, lockerHeading } from '@/lib/film-link-check';

/** Asks the server about some links. {} when there's nothing to ask or no answer. */
export async function askAboutFilm(links) {
  const drive = links.filter((l) => driveCheckUrl(l));
  if (!drive.length) return {};
  try {
    const res = await fetch('/api/film-check', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ links: drive }) });
    return res.ok ? (await res.json()).results || {} : {};
  } catch {
    return {};
  }
}

// School and work accounts can switch off sharing outside the organization.
const STILL = 'Still private. If you just changed it, wait a minute and try again. If “Anyone with the link” isn’t a choice, the account may block it. Upload the clip to YouTube as Unlisted and use that link instead.';
const NO_ANSWER = 'We couldn’t check it just now. Try again in a minute.';

/** Adds new answers. "We couldn't tell" never replaces something we knew. */
export const mergeAnswers = (old, now) => ({ ...old, ...Object.fromEntries(Object.entries(now).filter(([l, a]) => a !== 'unknown' || !old[l])) });

/** Under a link box. Checks shortly after the typing stops. */
export function FilmLinkNote({ url, onAnswer }) {
  const link = String(url || '').trim();
  const wanted = !!driveCheckUrl(link);
  const [seen, setSeen] = useState({ link: '', answer: '' });
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const latest = useRef(link);
  const tell = useRef(onAnswer);
  useEffect(() => { latest.current = link; tell.current = onAnswer; });

  useEffect(() => {
    if (!wanted) return;
    let gone = false;
    const t = setTimeout(async () => {
      const answer = (await askAboutFilm([link]))[link];
      if (gone || !answer) return;
      setNote('');
      setSeen({ link, answer });
      tell.current?.({ [link]: answer });
    }, 500);
    return () => { gone = true; clearTimeout(t); };
  }, [link, wanted]);

  async function again() {
    setBusy(true);
    setNote('');
    const answer = (await askAboutFilm([link]))[link];
    setBusy(false);
    if (latest.current !== link) return;
    if (answer === 'open') setSeen({ link, answer });
    else setNote(answer === 'private' ? STILL : NO_ANSWER);
    if (answer) tell.current?.({ [link]: answer });
  }

  const answer = seen.link === link ? seen.answer : '';
  return (
    <div aria-live="polite">
      {answer === 'open' && <div className="film-ok">✓ Coaches can open this link.</div>}
      {answer === 'private' && (
        <div className="film-warn">
          <b className="film-warn-title">Coaches can&apos;t open this clip yet</b>
          <p>This Google Drive link is private, so a coach who taps it has to ask you for access.</p>
          <ol>
            <li>Open the clip in Google Drive and tap <b>Share</b>.</li>
            <li>Under General access, change <b>Restricted</b> to <b>Anyone with the link</b>.</li>
            <li>Come back here and tap Check again.</li>
          </ol>
          <div className="film-warn-row">
            <button type="button" className="btn ghost" disabled={busy} onClick={again}>{busy ? 'Checking…' : 'Check again'}</button>
            <a href={link} target="_blank" rel="noopener noreferrer">Open in Google Drive ↗</a>
          </div>
          {note && <p className="film-warn-note">{note}</p>}
          <p className="film-warn-later">You can save it now and fix it later.</p>
        </div>
      )}
    </div>
  );
}

/**
 * At the top of the Film Locker.
 *
 * @param {object[]} film     saved clips
 * @param {object} answers    { [link]: 'open' | 'private' | 'unknown' }
 * @param {Function} onAnswers merges new answers in
 */
export function FilmLockerNotice({ film, answers, onAnswers }) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  // Which clips were in the locker when they were fixed, so the "Fixed" line
  // goes away once anything is added or removed.
  const [fixedFor, setFixedFor] = useState(null);
  const clips = film.map((f) => f.id).join();
  const shut = film.filter((f) => answers[f.url] === 'private');
  const one = shut.length === 1;

  async function again() {
    setBusy(true);
    setNote('');
    const now = await askAboutFilm(shut.map((f) => f.url));
    setBusy(false);
    onAnswers(now);
    const left = shut.filter((f) => now[f.url] === 'private').length;
    if (left) setNote(left < shut.length ? `${shut.length - left} fixed, ${left} still private.` : STILL);
    else if (shut.some((f) => now[f.url] !== 'open')) setNote(NO_ANSWER);
    else setFixedFor(clips);
  }

  if (!shut.length) return fixedFor === clips ? <div className="film-ok film-ok-locker" role="status">✓ Fixed. Coaches can open {film.length === 1 ? 'your clip' : 'those clips'} now.</div> : null;
  return (
    <div className="film-warn film-warn-locker" role="status">
      <b className="film-warn-title">{lockerHeading(shut.length, film.length)}</b>
      {one ? (
        <p>It&apos;s private in Google Drive. Open the clip in Drive, tap <b>Share</b> and change General access to <b>Anyone with the link</b>.</p>
      ) : (
        <p>They&apos;re private in Google Drive. You can fix them all at once: select the clips in Drive, tap <b>Share</b> and change General access to <b>Anyone with the link</b>.</p>
      )}
      <div className="film-warn-row">
        <button type="button" className="btn gold" disabled={busy} onClick={again}>{busy ? 'Checking…' : 'Check again'}</button>
        <a href={one ? shut[0].url : 'https://drive.google.com/'} target="_blank" rel="noopener noreferrer">{one ? 'Open in Google Drive' : 'Open Google Drive'} ↗</a>
      </div>
      {note && <p className="film-warn-note">{note}</p>}
    </div>
  );
}
