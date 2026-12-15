import { createClient } from '@/lib/supabase-server';
import { NextResponse } from 'next/server';
import { safeNext } from '@/lib/sign-in-code';
import { finishSignIn } from '@/lib/finish-sign-in';

// Where the emailed link lands.
//
// Two paths on purpose:
//   token_hash + type -> verifyOtp()             (preferred)
//   code              -> exchangeCodeForSession  (PKCE, legacy)
//
// PKCE stores a one-time verifier in the browser that *requested* the link.
// That breaks on phones: someone types their email in Safari, then taps the
// link from the Mail or Gmail app, which opens in a separate in-app browser
// with its own storage. The verifier isn't there, the exchange fails, and they
// land back on sign-in with no session — repeatedly, which reads as a loop
// rather than an error.
//
// verifyOtp needs nothing stored locally, so it works regardless of which
// browser opens the link. The PKCE branch stays for links already in inboxes.
export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type');
  const code = searchParams.get('code');
  // safeNext since Dec 10 2026: a raw value let ?next=@evil.com turn into
  // https://recruitgrid.app@evil.com, a redirect off the site after sign-in.
  const next = safeNext(searchParams.get('next'));

  const supabase = await createClient();
  let verified = false;

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    verified = !error;
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    verified = !error;
  }

  if (verified) {
    // Profile row, welcome email and login_email sync: shared with the
    // typed-code sign-in in app/auth/code, so both ways behave the same.
    await finishSignIn(supabase, { next });
    return NextResponse.redirect(`${origin}${next}`);
  }

  // Expired, already used, or opened somewhere PKCE can't complete.
  return NextResponse.redirect(`${origin}/signin?error=link_invalid`);
}
