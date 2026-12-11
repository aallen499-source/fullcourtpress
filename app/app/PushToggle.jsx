'use client';

import { useEffect, useState } from 'react';

// Phone/browser notifications: camp reminders, and when a coach opens the
// profile link.
//
// Two places use it. variant="today" is a single row inside the Today box on
// the Roster, and is only an invitation: once notifications are on (or
// blocked, or the family pressed Not now) it gets out of the way. It used to
// be a full card above the tabs on every visit from day one, before anyone
// had a reason to want it (Dec 2026 redesign). The dashboard now shows it
// only after the first coach email, when "a coach opened your profile" is
// something they're actually waiting for. variant="settings" lives in Email
// settings, where the on/off control belongs, and is never hidden.
//
// Not now is per device (localStorage), like the permission itself.
//
// The iOS rule shapes this whole component: web push is delivered only to a
// PWA that has been added to the Home Screen. An iPhone user in a Safari tab
// cannot subscribe at all, so they are shown nothing here — app/app/
// InstallPrompt.jsx is what talks to them, and this appears once they install.
//
// Permission is requested from a real click, never on load. A browser gives a
// site one chance: a denied permission is sticky, cannot be re-prompted, and
// can only be undone in browser settings, which nobody does. So the button is
// the ask, and the copy says what they get before they are asked.

// VAPID keys travel as base64url, and applicationServerKey wants raw bytes.
function urlBase64ToUint8Array(base64) {
  const padded = (base64 + '='.repeat((4 - (base64.length % 4)) % 4))
    .replace(/-/g, '+')
    .replace(/_/g, '/');
  const raw = window.atob(padded);
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

function isStandalone() {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

function isIos() {
  return (
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

const NOT_NOW_KEY = 'rg_push_not_now';

export default function PushToggle({ variant = 'today' }) {
  const [state, setState] = useState('hidden'); // hidden|off|on|denied|working|error
  const [message, setMessage] = useState('');

  useEffect(() => {
    let cancelled = false;

    (async () => {
      if (variant !== 'settings') {
        try {
          if (window.localStorage.getItem(NOT_NOW_KEY)) return;
        } catch {
          // Storage blocked (private mode): just ask, as before.
        }
      }
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
      // No VAPID key configured means no push is possible; showing a button
      // that always fails is worse than showing nothing.
      if (!process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY) return;
      // iOS in a browser tab cannot subscribe, whatever the button says.
      if (isIos() && !isStandalone()) return;

      if (Notification.permission === 'denied') {
        if (!cancelled) setState('denied');
        return;
      }

      // Registering here rather than behind the click means the worker is
      // already active by the time someone presses the button, which is one
      // less thing to go wrong inside a user gesture.
      const reg = await navigator.serviceWorker.register('/sw.js');
      const existing = await reg.pushManager.getSubscription();
      if (!cancelled) setState(existing ? 'on' : 'off');
    })().catch(() => {
      if (!cancelled) setState('hidden');
    });

    return () => {
      cancelled = true;
    };
  }, [variant]);

  function notNow() {
    try {
      window.localStorage.setItem(NOT_NOW_KEY, new Date().toISOString());
    } catch {
      // Storage blocked: it hides for this visit only.
    }
    setState('hidden');
  }

  async function enable() {
    setState('working');
    setMessage('');
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setState(permission === 'denied' ? 'denied' : 'off');
        return;
      }

      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({
        // Required to be true by every browser: a push that shows no
        // notification is not allowed, and Safari revokes permission for it.
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY),
      });

      const res = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sub),
      });
      if (!res.ok) throw new Error(await res.text());

      setState('on');
    } catch (err) {
      setState('error');
      setMessage(String(err?.message || err).slice(0, 160));
    }
  }

  async function disable() {
    setState('working');
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        // Server first: if the row survives a failed local unsubscribe we would
        // keep pushing to a browser that has stopped listening, and the send
        // would succeed silently forever.
        await fetch('/api/push/subscribe', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint: sub.endpoint }),
        });
        await sub.unsubscribe();
      }
      setState('off');
    } catch {
      setState('on');
    }
  }

  if (state === 'hidden') return null;

  if (variant === 'settings') {
    return (
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 14 }}>
        <span style={{ flex: 1, minWidth: 0 }}>
          <b style={{ fontSize: 14 }}>Notifications on this device</b>
          <div className="hint" style={{ marginTop: 2 }}>
            {state === 'on'
              ? 'On: camp reminders and when a coach opens your profile, on this phone or computer.'
              : state === 'denied'
                ? 'Blocked for this site. Turn them back on in your browser or phone settings. We can’t ask again from here.'
                : state === 'error'
                  ? `Couldn’t turn these on${message ? `: ${message}` : '.'}`
                  : 'Off: camp reminders and when a coach opens your profile, as notifications on this phone or computer.'}
          </div>
        </span>
        {(state === 'off' || state === 'error') && (
          <button type="button" className="btn gold small" onClick={enable}>Turn on</button>
        )}
        {state === 'on' && (
          <button type="button" className="btn ghost small" onClick={disable}>Turn off</button>
        )}
        {state === 'working' && <span className="muted small">Working…</span>}
      </div>
    );
  }

  // The Today row only asks. On, or blocked, it has nothing left to say here.
  if (state === 'on' || state === 'denied') return null;

  return (
    <div className="today-item today-push">
      <span className="today-icon" aria-hidden="true">🔔</span>
      <span className="today-text">
        {state === 'error' ? (
          <>Couldn&apos;t turn notifications on{message ? `: ${message}` : '.'}</>
        ) : (
          <>
            <b>Know when a coach opens your profile.</b>{' '}
            Get it as a notification on this device, plus camp reminders. You can
            turn them off in Email settings.
          </>
        )}
      </span>
      <span className="today-actions">
        {state === 'working' ? (
          <span className="muted small">Working…</span>
        ) : (
          <>
            <button type="button" className="today-done" onClick={notNow}>Not now</button>
            <button type="button" className="btn gold small" onClick={enable}>Turn on →</button>
          </>
        )}
      </span>
    </div>
  );
}
