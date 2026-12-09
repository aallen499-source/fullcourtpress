// Who sees "Help me write it" (the coach-email helper, lib/coach-line.js).
// Kept apart from lib/coach-line.js so the app page can import it without
// pulling the school data and the Anthropic SDK into the browser.
//
// Dec 8 2026: on for Angela's account only, so she can try it on a test
// school before families see it. Her decision: then every plan gets it.
// Flip this to true to turn it on for everyone.
export const COACH_LINE_FOR_ALL = false;

export function canUseCoachLine(profile) {
  return COACH_LINE_FOR_ALL || !!profile?.is_owner;
}
