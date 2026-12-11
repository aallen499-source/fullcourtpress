'use client';

import { useEffect } from 'react';

// Keeps the invite code in this browser for a week, in case sign-up goes a
// way that drops ?ref= (the app reads it back for new accounts only).
export default function SaveInvite({ code }) {
  useEffect(() => {
    try { localStorage.setItem('rg-ref', JSON.stringify({ code, at: Date.now() })); } catch { /* no storage */ }
  }, [code]);
  return null;
}
