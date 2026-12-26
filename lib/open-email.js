// Opening a coach email in the athlete's own mail, already filled in (added
// 2026-12-26, when Send from RecruitGrid was turned off for everyone: see
// lib/early-access.js for why).
//
// Which link opens it depends on the device:
//   computer  Gmail's web compose page, in a new tab
//   iphone    the Gmail app (googlegmail://co). Gmail's web compose link lands
//             on the inbox in mobile browsers, with nothing filled in.
//   android   the phone's own mail app, which is Gmail on most of them. There
//             is no Gmail-only link a web page can rely on there.
//
// None of these can tell the site whether the email was really sent, or even
// whether the app opened. The page marks the coach emailed and offers an Undo.

import { coachAddresses, validEmail } from './coach-send.js';

/** 'iphone' (iPads too), 'android' or 'computer'. */
export function mailDevice({ userAgent = '', platform = '', maxTouchPoints = 0 } = {}) {
  if (/iphone|ipad|ipod/i.test(userAgent)) return 'iphone';
  // iPadOS reports itself as a Mac; the touch points give it away.
  if (platform === 'MacIntel' && maxTouchPoints > 1) return 'iphone';
  if (/android/i.test(userAgent)) return 'android';
  return 'computer';
}

// Several coaches in one roster field go out as one comma-separated list. An
// address this can't read is passed on as typed, for the mail app to show.
const toList = (raw) => coachAddresses(raw).join(',') || String(raw || '').trim();

const query = (pairs) =>
  pairs.filter(([, v]) => v).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');

/** The Gmail link, or '' where there isn't one to rely on (Android). */
export function gmailLink({ to, cc = '', subject = '', body = '' }, device = 'computer') {
  const copy = validEmail(cc) ? cc.trim() : '';
  if (device === 'android') return '';
  if (device === 'iphone') {
    return `googlegmail://co?${query([['to', toList(to)], ['cc', copy], ['subject', subject], ['body', body]])}`;
  }
  return `https://mail.google.com/mail/?view=cm&fs=1&${query([['to', toList(to)], ['cc', copy], ['su', subject], ['body', body]])}`;
}

/** The link for whatever mail app the device opens by default. */
export function mailtoLink({ to, cc = '', subject = '', body = '' }) {
  const copy = validEmail(cc) ? cc.trim() : '';
  return `mailto:${encodeURIComponent(toList(to))}?${query([['cc', copy], ['subject', subject], ['body', body]])}`;
}
