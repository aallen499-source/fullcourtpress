// New athlete features that are on for Angela first, so she can try them
// before families see them: her own account and the family accounts she is
// the confirmed parent on (Jamario's). Her decisions, Dec 8 2026: both go to
// every plan once she has tried them. Both opened to everyone the same evening
// ("open them up"), after a delivered test send. Set a flag back to false to
// limit a feature to her accounts again.
//
// No server-only imports here, so the routes and the tests can share it. The
// app page never gets anyone's email from this: it asks /api/early-access,
// which answers yes or no for each feature.

// "Help me write it" for the personal line (lib/coach-line.js).
export const COACH_LINE_FOR_ALL = true;

// Send from RecruitGrid (lib/coach-send.js). Also needs mail.recruitgrid.app
// verified in Resend. Since Dec 26 2026 it is the second choice: the main
// button opens the email in the athlete's own Gmail (lib/open-email.js),
// because Resend's rules say every recipient must have opted in, coaches
// haven't, and the same Resend account sends the sign-in codes. Angela kept
// both to compare in mid-January 2027. Set COACH_SEND_ON to false to turn
// Send off for everyone; lib/coach-send.js also pauses it by itself.
export const COACH_SEND_ON = true;
export const COACH_SEND_FOR_ALL = true;

const norm = (e) => String(e || '').trim().toLowerCase();

/** Angela's account, or a family account whose confirmed parent is her. */
export function isEarlyTester(profile, ownerEmails = []) {
  if (profile?.is_owner) return true;
  const parent = norm(profile?.parent_confirmed_email);
  return !!parent && parent === norm(profile?.parent_email) && ownerEmails.map(norm).includes(parent);
}

export function earlyAccess(profile, ownerEmails = []) {
  const tester = isEarlyTester(profile, ownerEmails);
  return { coachLine: COACH_LINE_FOR_ALL || tester, coachSend: COACH_SEND_ON && (COACH_SEND_FOR_ALL || tester) };
}

/** The owner accounts' sign-in emails, for isEarlyTester (server only). */
export async function ownerEmails(admin) {
  const { data } = await admin.from('profiles').select('login_email').eq('is_owner', true);
  return (data || []).map((o) => o.login_email).filter(Boolean);
}
