// The code in the sign-in email, as an alternative to the link.
//
// Added 2026-12-04. Sign-in was link-only, and 7 of the 27 people who signed
// up between Nov 10 and Dec 4 never got in: the reminder a day later brought
// back 1 of 9, iCloud lost 3 of 5, and three families tried a second address
// within minutes (one athlete built the same account twice). The link opens in
// whatever browser the email app picks, often on a different device from the
// school computer the student signed up on. A code can be read on the phone and
// typed on the computer.
//
// The same email carries both, from the Supabase "Confirm signup" and "Magic
// Link" templates ({{ .Token }} and the token_hash link). The link still works.

// Supabase's Email OTP Length setting (Authentication > Providers > Email).
// The page says "6-digit code", so change this with that setting.
export const SIGN_IN_CODE_LENGTH = 6;

// People paste "482 913", "482-913" or the whole subject line
// ("482913 is your RecruitGrid code"). Keep the digits only.
export function cleanCode(raw) {
  return String(raw ?? '').replace(/\D/g, '').slice(0, 10);
}

export function isCodeShaped(code) {
  return /^\d{6,10}$/.test(code);
}

// Where to go after signing in. Same-site paths only, so a crafted
// ?next=//elsewhere.com cannot bounce someone off the site.
export function safeNext(next) {
  const n = String(next ?? '');
  if (!n.startsWith('/') || n.startsWith('//') || n.startsWith('/\\')) return '/app';
  return n;
}
