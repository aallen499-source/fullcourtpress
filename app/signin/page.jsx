'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase-browser';
import { touchForSignup } from '@/lib/first-touch';
import { cleanCode, isCodeShaped, SIGN_IN_CODE_LENGTH } from '@/lib/sign-in-code';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [prefilled, setPrefilled] = useState(false);
  const [isNewIntent, setIsNewIntent] = useState(false);
  // "I'm a parent" on the questionnaire pages (added 2026-12-07). Kept in
  // localStorage for the setup screens in this browser, and sent with the
  // sign-up so the new account carries it to whichever browser opens the link.
  const [isParent, setIsParent] = useState(false);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  // Came back from the 'check your email' screen to correct the address, as
  // opposed to arriving fresh. Only used to put the cursor in the box, but
  // that is the difference between fixing a typo in one keystroke and
  // hunting for the field again.
  const [fixing, setFixing] = useState(false);
  // The code from the same email, typed here instead of tapping the link.
  // See lib/sign-in-code.js for why (added 2026-12-04).
  const [code, setCode] = useState('');
  const [checking, setChecking] = useState(false);
  const [codeError, setCodeError] = useState('');

  useEffect(() => {
    // "Get Started — Free" on the homepage sends brand-new visitors here
    // with ?intent=new (only when they have no local data yet), so this
    // page can read as sign-up rather than a login-only screen for them.
    const params = new URLSearchParams(window.location.search);
    if (params.get('intent') === 'new' || params.get('intent') === 'parent') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsNewIntent(true);
    }
    if (params.get('intent') === 'parent') {
      setIsParent(true);
      try { localStorage.setItem('rg-intent', 'parent'); } catch { /* no storage */ }
    }
    // The callback redirects here with ?error=link_invalid when a link can't
    // be verified. Without surfacing it, someone lands on a blank form with
    // no idea what happened, requests another link, and hits the same wall —
    // which is indistinguishable from the page looping.
    if (params.get('error') === 'link_invalid') {
      setError(
        "That sign-in link didn't work. It may have expired, already been used, or been opened in a different browser. Enter your email below and we'll send a fresh one."
      );
    }
    try {
      const raw = localStorage.getItem('recruiting-hq-data');
      const savedEmail = raw && JSON.parse(raw)?.settings?.email;
      if (savedEmail) {
        // One-time read of the locally-saved onboarding email so returning
        // users don't have to retype it; no equivalent outside an effect.
        setEmail(savedEmail);
        setPrefilled(true);
      }
    } catch {}
  }, []);

  async function sendLink(e) {
    e.preventDefault();
    setError('');
    setSending(true);

    const supabase = createClient();
    const next = new URLSearchParams(window.location.search).get('next') || '/app';
    // Where this visitor came from, sent WITH the request so it is saved on the
    // account before the email goes out. The link is often opened in another
    // browser, where nothing stored here would exist. Supabase applies it only
    // while the account is new or unconfirmed, so signing in again later never
    // overwrites it. Null when storage is blocked; the sign-in still works.
    const touch = touchForSignup();

    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        // First-time email creates the account — signup and signin are one flow,
        // so there's no separate "register" step to explain.
        shouldCreateUser: true,
        ...(touch || isParent
          ? { data: { ...(touch ? { rg_touch: touch } : {}), ...(isParent ? { rg_intent: 'parent' } : {}) } }
          : {}),
      }
    });

    setSending(false);
    if (error) setError(error.message);
    else setSent(true);
  }

  async function signInWithCode(e) {
    e.preventDefault();
    setCodeError('');
    setChecking(true);
    const next = new URLSearchParams(window.location.search).get('next') || '/app';
    try {
      const res = await fetch('/auth/code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), code, next }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        // A full page load, not a client-side route change, so the app is
        // rendered with the new session cookies the server just set.
        window.location.assign(data.next || '/app');
        return;
      }
      setCodeError(
        data.error === 'too_many'
          ? 'Too many tries. Wait a few minutes, or use the link in the email.'
          : "That code didn't work. Check it against the newest email from us, or use the link in that email. A code works for about an hour."
      );
    } catch {
      setCodeError("We couldn't check the code. Check your connection and try again, or use the link in the email.");
    }
    setChecking(false);
  }

  if (sent) {
    return (
      <main className="auth-wrap">
        <h1>Check your email</h1>
        <p>We sent a {SIGN_IN_CODE_LENGTH}-digit code to:</p>
        {/* On its own line and big enough to actually read. It used to sit
            inline in the sentence above, where a wrong character is easy to
            slide past, and sliding past it is the whole failure, because
            there is no "wrong password" to catch you. */}
        <p style={{
          fontSize: '1.15rem', fontWeight: 700, wordBreak: 'break-all',
          margin: '0 0 14px', padding: '12px 14px',
          border: '1px solid var(--line)', borderRadius: 8, background: 'var(--paper)',
        }}>
          {email}
        </p>
        <form onSubmit={signInWithCode}>
          <label htmlFor="code">Code from the email</label>
          <input
            id="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            value={code}
            onChange={(e) => { setCode(cleanCode(e.target.value)); setCodeError(''); }}
            style={{ letterSpacing: '0.35em', textAlign: 'center', fontSize: '1.35rem' }}
          />
          <button type="submit" disabled={checking || !isCodeShaped(code)}>
            {checking ? 'Checking…' : 'Sign in'}
          </button>
        </form>
        {codeError && <p role="alert" className="error">{codeError}</p>}
        <p className="muted">
          Reading your email on your phone? Type the code here. Or tap the link in
          the same email. Either one works for about an hour.
        </p>
        {/* Two athletes lost accounts by 2026-11-03 to a typo in their own
            address: it silently created a second, empty account and sent the
            email to an inbox they could not open. Shortened on 2026-12-04 when
            the code box arrived, but kept, because a typo still sends the code
            to the wrong inbox and no automatic check can tell josh@ from joshua@. */}
        <p className="muted">
          Read the address back. One wrong character and the code goes to an inbox
          you can&apos;t open. Nothing yet? Check your spam folder. School email
          accounts sometimes block outside mail, a personal address usually works
          better.
        </p>
        {/* Keeps the address instead of wiping it. Correcting one character is
            the common case here; clearing the box forces a full retype, which
            is how you make the same typo twice. Plain, not gold, since
            2026-12-04: Sign in is the button this screen is for now. */}
        <button
          type="button"
          onClick={() => { setSent(false); setFixing(true); setCode(''); setCodeError(''); }}
          style={{ background: 'transparent', border: '1px solid var(--line)', fontWeight: 600 }}
        >
          That&apos;s not right. Change it
        </button>
      </main>
    );
  }

  return (
    <main className="auth-wrap">
      <h1>{isNewIntent ? 'Get Started Free' : 'Sign in to RecruitGrid'}</h1>
      <p className="muted">
        {fixing
          ? 'Check it character by character, especially the part before the @. If you have signed in before, it has to be the same address you used then, or you will land in a new empty account.'
          : isParent
          ? "Use your own email. No password: we'll send you a link that creates the account, then you'll set up your athlete's profile."
          : isNewIntent
          ? "One email, no password. We'll send you a link that creates your account and takes you straight into the app."
          : prefilled
          ? "We found the email you started with below. Confirm it's still right, or use a different one."
          : "No password. Enter your email and we'll send you a link that signs you in."}
      </p>

      <form onSubmit={sendLink}>
        <label htmlFor="email">Email address</label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          // The input remounts when the sent screen is dismissed, so autoFocus
          // fires again here — it only applies on mount.
          autoFocus={fixing}
        />
        <button type="submit" disabled={sending}>
          {sending ? 'Sending…' : isNewIntent ? 'Send my sign-up link' : 'Email me a sign-in link'}
        </button>
      </form>

      {error && <p role="alert" className="error">{error}</p>}

      <p className="muted small">
        {isParent
          ? 'The setup screens are worded for you, and your athlete can still send the emails to coaches.'
          : isNewIntent
          ? "If you're under 18, let a parent or guardian know you're signing up."
          : "First time here? Entering your email creates your account. If you're under 18, let a parent or guardian know you're signing up."}
      </p>
    </main>
  );
}
