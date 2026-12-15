import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';
import { finishSignIn } from '@/lib/finish-sign-in';
import { cleanCode, isCodeShaped, safeNext } from '@/lib/sign-in-code';

// Where the code typed on the sign-in page goes (added 2026-12-04). The other
// way in is the link in the same email, handled by app/auth/callback. See
// lib/sign-in-code.js for why both exist.
//
// Verified here on the server, not in the browser, so the session cookies are
// set the same way the link sets them and finishSignIn runs with them.
//
// type 'email' accepts the code from either email Supabase sends: "Confirm
// signup" for a new address and "Magic Link" for one it already knows.
// Supabase limits how many codes one visitor can try, so this does not.
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }
  const email = String(body?.email ?? '').trim();
  const code = cleanCode(body?.code);
  if (!email || !isCodeShaped(code)) {
    return NextResponse.json({ error: 'code_invalid' }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ email, token: code, type: 'email' });
  if (error) {
    const tooMany = error.status === 429 || /rate limit|too many/i.test(error.message || '');
    return NextResponse.json({ error: tooMany ? 'too_many' : 'code_invalid' }, { status: tooMany ? 429 : 400 });
  }

  const next = safeNext(body?.next);
  await finishSignIn(supabase, { next });
  return NextResponse.json({ ok: true, next });
}
