'use client';

import { useState, useEffect, useSyncExternalStore } from 'react';
import { createClient } from '@/lib/supabase-browser';
import { touchForSignup } from '@/lib/first-touch';
import { cleanCode, isCodeShaped, SIGN_IN_CODE_LENGTH } from '@/lib/sign-in-code';
import { trackSlugFrom } from '@/lib/landing-school';
import { looksLikeSchoolEmail } from '@/lib/school-email';
import { isInAppBrowser } from '@/lib/in-app-browser';

// "Continue with Google" (added Dec 10 2026, two thirds of sign-ups use
// Gmail). Hidden until the Google provider is switched on in Supabase and
// NEXT_PUBLIC_GOOGLE_SIGNIN=1 is set in Vercel, so the button never shows
// before it can work.
const GOOGLE_ON = process.env.NEXT_PUBLIC_GOOGLE_SIGNIN === '1';

// Apple's mail puts a first email from a new sender in Junk more often than
// Gmail does. Dec 10 2026: 5 of 10 iCloud sign-ups in 30 days never finished
// (6 of 35 for Gmail), and Resend showed every one of those emails delivered.
const isAppleMail = (email) => /@(icloud|me|mac)\.com\s*$/i.test(email || '');

const isGmail = (email) => /@(gmail|googlemail)\.com\s*$/i.test(email || '');

const noSubscription = () => () => {};
const inAppNow = () => isInAppBrowser(navigator.userAgent, navigator.standalone === true);

// Above the email box since Jan 2027: below it, 9 of 17 Gmail sign-ups typed
// their address and waited for a code instead.
function GoogleButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{ background: '#fff', color: '#1f1f1f', border: '1px solid var(--line)', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, width: '100%' }}
    >
      <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/>
        <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
        <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/>
      </svg>
      Continue with Google
    </button>
  );
}

const SCHOOL_EMAIL_TIP =
  'That looks like a school email. Many school districts block email from outside the school, so the code may never arrive. A personal or parent email works best.';

// Supabase sends one email per address per minute.
const RESEND_WAIT = 60;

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
  // "Track" on a questionnaire page (Dec 10 2026): the school a visitor asked
  // to track, carried through sign-in so the app can put it on their list.
  const [track, setTrack] = useState(null);
  // Seconds until "Send a new code" works again.
  const [wait, setWait] = useState(0);
  const [resent, setResent] = useState(false);
  const inApp = useSyncExternalStore(noSubscription, inAppNow, () => false);
  const google = GOOGLE_ON && !inApp;
  // Not while they're correcting a typo: that screen is about the address.
  const googleFirst = google && !fixing;

  useEffect(() => {
    // "Get Started — Free" on the homepage sends brand-new visitors here
    // with ?intent=new (only when they have no local data yet), so this
    // page can read as sign-up rather than a login-only screen for them.
    const params = new URLSearchParams(window.location.search);
    if (params.get('intent') === 'new' || params.get('intent') === 'parent') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsNewIntent(true);
    }
    // The invite page (/join, Dec 2026) asks for the email first.
    const given = String(params.get('email') || '').trim();
    if (given.length <= 200 && /^[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}$/i.test(given)) setEmail(given);
    const tracked = trackSlugFrom(params.get('track'));
    if (tracked) {
      setIsNewIntent(true);
      setTrack({ slug: tracked, name: '' });
      fetch(`/api/landing-school?kind=questionnaires&slug=${tracked}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => { if (d?.school?.name) setTrack({ slug: tracked, name: d.school.name }); })
        .catch(() => {});
    }
    // "Start as a club coach" on /teams: the new account starts as a coach.
    if (params.get('intent') === 'coach') {
      setIsNewIntent(true);
      try { localStorage.setItem('rg-intent', 'coach'); } catch { /* no storage */ }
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
        "That sign-in link didn't work. It may have expired, already been used, or been opened in a different browser. Enter your email below and we'll send a new code."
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
    const next = nextPath();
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
    else { setSent(true); setWait(RESEND_WAIT); }
  }

  // Where to land after signing in. A tracked school rides along as ?track=
  // so the app can offer it, in whichever browser opens the email.
  function nextPath() {
    const params = new URLSearchParams(window.location.search);
    const base = params.get('next') || '/app';
    const tracked = trackSlugFrom(params.get('track'));
    if (!tracked || base.includes('track=')) return base;
    return `${base}${base.includes('?') ? '&' : '?'}track=${tracked}`;
  }

  useEffect(() => {
    if (wait <= 0) return undefined;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function resendCode() {
    if (wait > 0 || sending) return;
    setCodeError('');
    setResent(false);
    setSending(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath())}`,
        shouldCreateUser: true,
      },
    });
    setSending(false);
    if (error) setCodeError(error.message);
    else { setResent(true); setCode(''); setWait(RESEND_WAIT); }
  }

  // `address` is one already typed: it picks that account on Google's screen,
  // so a shared phone doesn't open someone else's.
  async function signInWithGoogle(address = '') {
    setError('');
    const supabase = createClient();
    // OAuth can't carry user metadata the way the email sign-up does, so the
    // first-touch source and parent choice stay in this browser's storage and
    // the app saves the source onto the new account (app/app/page.jsx).
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath())}`,
        ...(address ? { queryParams: { login_hint: address } } : {}),
      },
    });
    if (error) (address ? setCodeError : setError)(error.message);
  }

  async function signInWithCode(e) {
    e.preventDefault();
    setCodeError('');
    setChecking(true);
    const next = nextPath();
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
        {google && isGmail(email) && (
          <div className="auth-skip">
            <b>Using Gmail? You can skip the code.</b>
            <GoogleButton onClick={() => signInWithGoogle(email.trim())} />
          </div>
        )}
        {/* Two athletes lost accounts by 2026-11-03 to a typo in their own
            address: it silently created a second, empty account and sent the
            email to an inbox they could not open. Shortened on 2026-12-04 when
            the code box arrived, but kept, because a typo still sends the code
            to the wrong inbox and no automatic check can tell josh@ from joshua@. */}
        {looksLikeSchoolEmail(email) && (
          <p className="muted" style={{ fontWeight: 600 }}>
            {SCHOOL_EMAIL_TIP} Tap &ldquo;That&apos;s not right. Change it&rdquo; to switch.
          </p>
        )}
        {isAppleMail(email) && (
          <p className="muted" style={{ fontWeight: 600 }}>
            Using iCloud? Apple Mail often puts a first email from us in Junk. Look there for
            &ldquo;is your RecruitGrid code&rdquo; and tap &ldquo;Move to Inbox&rdquo;.
          </p>
        )}
        <p className="muted">
          Nothing yet? Check your spam or junk folder, then read the address above. One
          wrong character sends the code to an inbox you can&apos;t open.
        </p>
        {/* Resend without starting over (Dec 10 2026). Before this the only way
            to get a second email was to go back and send the form again. */}
        <button
          type="button"
          onClick={resendCode}
          disabled={wait > 0 || sending}
          style={{ background: 'transparent', border: '1px solid var(--line)', fontWeight: 600, marginBottom: 10 }}
        >
          {sending ? 'Sending…' : wait > 0 ? `Send a new code (${wait}s)` : 'Send a new code'}
        </button>
        {resent && <p className="muted" role="status">New code sent. Use the newest email.</p>}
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
        <p className="muted small">You can also tap the link in the same email. Both work for about an hour.</p>
      </main>
    );
  }

  const howTo = google
    ? "No password to remember. Use Google, or we'll email you a 6-digit code."
    : "No password to remember. We'll email you a 6-digit code.";

  return (
    <main className="auth-wrap">
      <h1>{track ? (track.name ? `Track ${track.name}` : 'Track this school') : isNewIntent ? 'Get Started Free' : 'Sign in to RecruitGrid'}</h1>
      <p className="muted">
        {fixing
          ? 'Check it character by character, especially the part before the @. If you have signed in before, it has to be the same address you used then, or you will land in a new empty account.'
          : track
          ? `${google ? "Use Google, or we'll email you a 6-digit code." : "Enter your email and we'll send a code."} Once you're in, the school is ready to add to your list in one tap, with its questionnaire link.`
          : isParent
          ? `Use your own email, not your athlete's. ${google ? 'Sign in with Google or a 6-digit code' : "We'll email you a 6-digit code"}, then set up your athlete's profile. No password to remember.`
          : isNewIntent
          ? howTo
          : prefilled
          ? "We found the email you started with below. Confirm it's still right, or use a different one."
          : `${howTo} Signed in before? Use the same email as last time.`}
      </p>

      {googleFirst && (
        <>
          <GoogleButton onClick={() => signInWithGoogle()} />
          <p className="auth-or">or use any email</p>
        </>
      )}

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
        {looksLikeSchoolEmail(email) && (
          <p className="muted" style={{ fontWeight: 600, marginTop: 0 }} role="note">{SCHOOL_EMAIL_TIP}</p>
        )}
        <button type="submit" disabled={sending}>
          {sending ? 'Sending…' : 'Email me a code'}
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
