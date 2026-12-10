// Camp alerts for visitors without an account (Dec 10 2026). See
// lib/emails/camp-alert.js for what they get, supabase/84-camp-alerts.sql for
// the table. No Next imports: the routes and the cron share this.

import { STATE_NAMES, slugify, sportLabel } from './camp-directory';

export const SITE = 'https://recruitgrid.app';

// At most one alert a week per address, sport and state.
export const MIN_DAYS_BETWEEN = 6;

const EMAIL = /^[^\s@<>"(),;:]+@[^\s@<>"(),;:]+\.[a-z]{2,}$/i;

export function cleanEmail(v) {
  const e = String(v || '').trim().toLowerCase();
  return e.length <= 200 && EMAIL.test(e) ? e : null;
}

export function cleanSport(v) {
  const s = String(v || '').trim().toLowerCase();
  return /^[a-z]{2,20}$/.test(s) ? s : null;
}

export function cleanState(v) {
  const s = String(v || '').trim().toUpperCase();
  return STATE_NAMES[s] ? s : null;
}

/** "Texas softball camps" */
export function alertWhat(sport, state) {
  return `${STATE_NAMES[state]} ${sportLabel(sport).toLowerCase()} camps`;
}

export function campPageUrl(sport, state) {
  return `${SITE}/camps/${sport}/${slugify(STATE_NAMES[state])}`;
}

export const confirmUrl = (token) => `${SITE}/api/camp-alerts/confirm?t=${token}`;
export const unsubscribeUrl = (token) => `${SITE}/api/camp-alerts/unsubscribe?t=${token}`;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const cleanToken = (t) => (UUID.test(String(t || '')) ? String(t).toLowerCase() : null);

export async function sendEmail({ to, subject, html, unsubscribe }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'RecruitGrid <notifications@recruitgrid.app>',
      to,
      subject,
      html,
      headers: {
        'List-Unsubscribe': `<${unsubscribe}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}
