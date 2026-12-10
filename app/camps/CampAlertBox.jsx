'use client';

import { useEffect, useState } from 'react';

// "Email me when new camps are posted" (Dec 10 2026).
//
// For visitors not ready to make an account: one email box, for this page's
// sport and state. Same slim strip as the questionnaire pages' sign-up line
// (Angela prefers a strip to a panel). The confirmation email links back here
// with ?alerts=confirm&t=, and the Confirm button is what turns alerts on; a
// bare link visit doesn't, because school mail scanners open every link.
//
// The page is cached and shared, so everything that depends on the address bar
// happens after load, in the browser.
export default function CampAlertBox({ sport, state, what }) {
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [mode, setMode] = useState('form'); // form | sent | confirm | on | off
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const a = params.get('alerts');
    const t = params.get('t') || '';
    /* eslint-disable react-hooks/set-state-in-effect */
    if (a === 'confirm' && t) { setToken(t); setMode('confirm'); }
    else if (a === 'off') setMode('off');
    /* eslint-enable react-hooks/set-state-in-effect */
    if (a) {
      params.delete('alerts');
      params.delete('t');
      const q = params.toString();
      window.history.replaceState(null, '', `${window.location.pathname}${q ? `?${q}` : ''}`);
    }
  }, []);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/camp-alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, sport, state, company, page: window.location.pathname }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok && d.ok) setMode('sent');
      else setError(d.error === 'email' ? 'That email address doesn’t look right. Check it and try again.' : 'Something went wrong. Try again in a minute.');
    } catch {
      setError('We couldn’t reach the server. Check your connection and try again.');
    }
    setBusy(false);
  }

  async function confirm() {
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/camp-alerts/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ t: token }),
      });
      if (res.ok) setMode('on');
      else setError('That confirmation link has expired or was already used. Enter your email below to get a new one.');
    } catch {
      setError('We couldn’t reach the server. Check your connection and try again.');
    }
    setBusy(false);
  }

  const text = {
    form: <><b>Get new camps by email.</b>{' '}We&apos;ll write when a new {what.replace(/ camps$/, '')} camp is posted. At most once a week.</>,
    sent: <><b>Check your email.</b>{' '}Tap the button in it to confirm and you&apos;re set. Nothing yet? Look in spam or junk.</>,
    confirm: <><b>One more tap.</b>{' '}Confirm and we&apos;ll email you when new {what} are posted.</>,
    on: <><b>You&apos;re set.</b>{' '}We&apos;ll email you when new {what} are posted. Every email has an unsubscribe link.</>,
    off: <><b>You&apos;re unsubscribed.</b>{' '}No more emails about {what}.</>,
  }[mode];

  return (
    <div className="finder-strip camp-alert" style={{ marginBottom: 22 }}>
      <div className="finder-strip-text">
        {text}
        {error && <div role="alert" style={{ color: 'var(--red, #b42318)', marginTop: 6, fontSize: 13 }}>{error}</div>}
      </div>
      {mode === 'form' && (
        <form className="camp-alert-form" onSubmit={submit}>
          <label htmlFor="camp-alert-email" className="sr-only">Email address</label>
          <input
            id="camp-alert-email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {/* Honeypot: hidden from people, filled in by bots. */}
          <input
            type="text"
            name="company"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
          />
          <button type="submit" className="btn gold small" disabled={busy}>{busy ? 'Sending…' : 'Email me'}</button>
        </form>
      )}
      {mode === 'confirm' && (
        <div className="finder-strip-actions">
          <button type="button" className="btn gold small" onClick={confirm} disabled={busy}>
            {busy ? 'Confirming…' : 'Confirm my alerts'}
          </button>
        </div>
      )}
    </div>
  );
}
