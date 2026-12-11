'use client';

import { useState } from 'react';
import Link from 'next/link';
import styles from '../gift/gift.module.css';

const longDate = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

// Start a Season Pass gift (Dec 2026). Signed out, the button goes through
// sign-in (or sign-up) and comes back here with the code.
export default function RedeemBox({ initialCode, signedIn, used }) {
  const [code, setCode] = useState(initialCode);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(null);

  const back = `/redeem?c=${encodeURIComponent(code.trim().toUpperCase())}`;
  const signInHref = `/signin?intent=new&next=${encodeURIComponent(back)}`;

  async function start(e) {
    e.preventDefault();
    if (busy) return;
    if (!signedIn) { window.location.href = signInHref; return; }
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/gift/redeem', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error || 'Something went wrong. Try again in a minute.');
      setDone(out);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <>
        <p className={styles.cardText}>
          <b>🎉 It&apos;s on.</b>{' '}
          {done.as === 'credit'
            ? 'A $39 credit is on your account and comes off your next renewal.'
            : `You have everything in Athlete${done.end ? ` until ${longDate(done.end)}` : ''}.`}
        </p>
        <Link className={styles.gold} href="/app">Go to my list →</Link>
      </>
    );
  }

  return (
    <form onSubmit={start}>
      {used && <p className={styles.cardText}>This gift has been started. If that was you, sign in and you&apos;ll see it on your account.</p>}
      <div className={styles.field}>
        <label htmlFor="r-code">Gift code</label>
        <input id="r-code" className={styles.input} value={code} onChange={(e) => setCode(e.target.value)} placeholder="XXXX-XXXX" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={12} required style={{ fontFamily: 'var(--font-mono-fcp), monospace', letterSpacing: 2, textTransform: 'uppercase' }} />
      </div>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <button type="submit" className={styles.gold} disabled={busy}>
        {busy ? 'Starting…' : signedIn ? 'Start my Season Pass' : 'Sign in or sign up to start it'}
      </button>
      {!signedIn && <p className={styles.cardText} style={{ marginTop: 12, fontSize: 13.5, color: 'var(--sub)' }}>New to RecruitGrid? Setting up takes about two minutes. Your gift code comes along.</p>}
    </form>
  );
}
