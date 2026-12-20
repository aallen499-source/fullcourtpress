'use client';

import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase-browser';

// recruitgrid.app/t/<invite code> (Dec 19 2026): the link a club coach texts
// the team. It remembers the code in this browser, then goes to the
// dashboard (signed in) or sign-up (not yet), and the dashboard joins the
// team by itself once the athlete is in (app/app/page.jsx, rg-team-code).
export default function TeamInvite() {
  const params = useParams();
  useEffect(() => {
    const code = String(params?.code || '').trim().toUpperCase();
    if (/^[A-Z0-9]{4,12}$/.test(code)) {
      try { localStorage.setItem('rg-team-code', code); } catch { /* no storage */ }
    }
    createClient()
      .auth.getSession()
      .then(({ data }) => window.location.replace(data?.session ? '/app' : '/signin?intent=new'))
      .catch(() => window.location.replace('/signin?intent=new'));
  }, [params]);
  return (
    <main style={{ padding: '80px 24px', textAlign: 'center', fontFamily: 'var(--font-body), sans-serif' }}>
      <p>Taking you to your team…</p>
    </main>
  );
}
