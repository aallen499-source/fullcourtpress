'use client';

import { useState } from 'react';
import styles from './gift.module.css';

// The Season Pass gift form (Dec 2026). Checked again on the server
// (lib/season-gift.js cleanGiftForm); this only keeps the obvious mistakes
// off the round trip.
export default function GiftForm({ today, suggested, price }) {
  const [f, setF] = useState({ recipientName: '', delivery: 'email', recipientEmail: '', sendOn: suggested, buyerName: '', note: '', company: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/gift/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(f),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || !out.url) throw new Error(out.error || 'Checkout could not start. Please try again.');
      window.location.href = out.url;
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  const email = f.delivery === 'email';
  return (
    <form className={styles.card} onSubmit={submit} noValidate={false}>
      <div className={styles.field}>
        <label htmlFor="g-to">Who is it for?</label>
        <input id="g-to" className={styles.input} value={f.recipientName} onChange={set('recipientName')} maxLength={40} required autoComplete="off" placeholder="Their first name" />
      </div>

      <div className={styles.field} role="radiogroup" aria-label="How should it get to them?">
        <span className={styles.legend}>How should it get to them?</span>
        <div className={styles.choices}>
          <button type="button" role="radio" aria-checked={email} className={`${styles.choice} ${email ? styles.choiceOn : ''}`} onClick={() => setF((x) => ({ ...x, delivery: 'email' }))}>
            <b>Email it to them</b>On a day you pick
          </button>
          <button type="button" role="radio" aria-checked={!email} className={`${styles.choice} ${!email ? styles.choiceOn : ''}`} onClick={() => setF((x) => ({ ...x, delivery: 'print' }))}>
            <b>I&apos;ll give it myself</b>Get a card to print
          </button>
        </div>
      </div>

      {email && (
        <>
          <div className={styles.field}>
            <label htmlFor="g-email">Their email <span className={styles.hint}>(the athlete&apos;s or a parent&apos;s)</span></label>
            <input id="g-email" type="email" className={styles.input} value={f.recipientEmail} onChange={set('recipientEmail')} maxLength={200} required autoComplete="off" />
          </div>
          <div className={styles.field}>
            <label htmlFor="g-day">Send it on <span className={styles.hint}>(early that morning, Pacific time)</span></label>
            <input id="g-day" type="date" className={styles.input} value={f.sendOn} min={today} onChange={set('sendOn')} required />
          </div>
        </>
      )}

      <div className={styles.field}>
        <label htmlFor="g-from">From</label>
        <input id="g-from" className={styles.input} value={f.buyerName} onChange={set('buyerName')} maxLength={40} required placeholder="Grandma Lou" />
      </div>
      <div className={styles.field}>
        <label htmlFor="g-note">A short note <span className={styles.hint}>(optional)</span></label>
        <textarea id="g-note" className={styles.textarea} value={f.note} onChange={set('note')} maxLength={300} />
      </div>
      <div className={styles.hp} aria-hidden="true">
        <label htmlFor="g-company">Company</label>
        <input id="g-company" tabIndex={-1} autoComplete="off" value={f.company} onChange={set('company')} />
      </div>

      {error && <p className={styles.error} role="alert">{error}</p>}
      <div className={styles.total}>
        <span>One payment. No account needed.</span>
        <button type="submit" className={styles.gold} disabled={busy}>{busy ? 'Opening checkout…' : `Pay ${price}`}</button>
      </div>
    </form>
  );
}
