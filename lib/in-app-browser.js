// Links tapped inside Instagram, Facebook, TikTok and the like open in a
// browser built into that app, and Google refuses to sign anyone in from one
// ("disallowed_useragent"). The sign-in page hides its Google button there and
// keeps the email code, which works everywhere.
//
// Tests: scripts/test-sign-in-page.mjs

const APPS = /\b(Instagram|Barcelona|FBAN|FBAV|FB_IAB|musical_ly|BytedanceWebview|TikTok|Snapchat|Pinterest|LinkedInApp|Twitter for)\b/i;

/**
 * `standalone` is RecruitGrid added to an iPhone's home screen, which also
 * leaves "Safari" out of its name but isn't inside another app.
 */
export function isInAppBrowser(userAgent, standalone = false) {
  const ua = String(userAgent || '');
  if (APPS.test(ua)) return true;
  if (/Android/i.test(ua) && /;\s*wv\)/.test(ua)) return true;
  return /\b(iPhone|iPad|iPod)\b/.test(ua) && !/Safari\//.test(ua) && !standalone;
}
