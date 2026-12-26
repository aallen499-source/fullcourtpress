// Second choice since 2026-12-26: the main button opens the email in the
// athlete's own mail (lib/open-email.js). COACH_SEND_ON in lib/early-access.js
// says why, and sendBrake below pauses Send on its own.
//
// Send from RecruitGrid (added 2026-12-08): the Send button in Write to your
// coaches and in Compose sends the athlete's coach email from the site, so
// they don't have to open Gmail or Mail for every coach.
//
// How it goes out (Resend, plain text, exactly as written):
//   From:     the athlete's name <first.last@mail.recruitgrid.app>
//   Reply-To: the athlete's own email, so a coach's answer lands with them
//   To:       the coach's address on their roster, nothing else
//   Cc:       the athlete (their copy) and, if they tick it, a parent whose
//             address is confirmed for the weekly parent update
//
// mail.recruitgrid.app is its own sending domain, apart from recruitgrid.app,
// so athletes' emails can never hurt the sign-in links and Angela's notes.
// (send.recruitgrid.app is not free: Resend already uses it for bounces of
// recruitgrid.app mail.)
//
// Limits: their own roster only, SEND_DAILY a day, one send per coach per
// few minutes (a double press can't send twice).

export const SEND_DAILY = 20;
export const SEND_REPEAT_MINUTES = 5;
export const ATHLETE_MAIL_DOMAIN = 'mail.recruitgrid.app';

// The brake, for everyone at once. Resend wants bounces under 4% and spam
// complaints under 0.08%, and its account also sends the sign-in codes. One
// complaint, or three bounces that make 4%, in the last 30 days stops Send and
// the athlete is pointed to Gmail. It lets go once those emails are 30 days old.
export const BRAKE_DAYS = 30;
export const BRAKE_BOUNCES = 3;
export const BRAKE_BOUNCE_RATE = 0.04;
// A complaint is noted on the send in coach_sends.bounce_note.
export const SPAM_NOTE = 'spam complaint';

/**
 * @param total  emails sent in the last BRAKE_DAYS, all athletes
 * @param bad    the ones with a bounce or a note: { bounced_at, bounce_note }
 * @returns '' to send, or 'complaint' / 'bounces'
 */
export function sendBrake({ total = 0, bad = [] }) {
  if (bad.some((r) => r.bounce_note === SPAM_NOTE)) return 'complaint';
  const bounced = bad.filter((r) => r.bounced_at).length;
  return bounced >= BRAKE_BOUNCES && bounced / Math.max(total, 1) >= BRAKE_BOUNCE_RATE ? 'bounces' : '';
}

/** Reads the last BRAKE_DAYS of coach_sends for sendBrake. Throws if it can't. */
export async function readBrake(admin, now = Date.now()) {
  const since = new Date(now - BRAKE_DAYS * 86400000).toISOString();
  const [all, bad] = await Promise.all([
    admin.from('coach_sends').select('id', { count: 'exact', head: true }).gte('sent_at', since),
    admin.from('coach_sends').select('bounced_at, bounce_note').gte('sent_at', since).or('bounced_at.not.is.null,bounce_note.not.is.null'),
  ]);
  if (all.error || bad.error) throw new Error((all.error || bad.error).message);
  return sendBrake({ total: all.count || 0, bad: bad.data || [] });
}

const EMAIL = /^[^\s@,;<>"()]+@[^\s@,;<>"()]+\.[a-z]{2,}$/i;

/** The coach's address(es) from the roster field: up to three, valid only. */
export function coachAddresses(raw) {
  return [...new Set(String(raw || '').split(/[\s,;]+/).map((s) => s.trim().toLowerCase()).filter((s) => EMAIL.test(s)))].slice(0, 3);
}

export function validEmail(s) {
  return EMAIL.test(String(s || '').trim());
}

/** "Jordan Reyes" <jordan.reyes@mail.recruitgrid.app> */
export function senderFor(name, domain = ATHLETE_MAIL_DOMAIN) {
  const display = String(name || '').replace(/["<>\r\n\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);
  const local = display
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '')
    .slice(0, 40)
    .replace(/\.+$/, '') || 'athlete';
  const address = `${local}@${domain}`;
  return { display: display || 'RecruitGrid athlete', address, from: display ? `${display} <${address}>` : address };
}

/** What can go wrong before anything is sent, in the words the athlete sees. */
export function checkDraft({ subject, body }) {
  const s = String(subject || '').trim();
  const b = String(body || '').trim();
  if (!s) return 'Add a subject first.';
  if (s.length > 200) return 'That subject is too long. Keep it under 200 characters.';
  if (!b) return 'The email is empty.';
  if (b.length > 10000) return 'That email is too long to send from here. Use Gmail for this one.';
  return '';
}

/**
 * The Resend request for one email.
 * @param o.name       the athlete's name (display name on From)
 * @param o.replyTo    the athlete's own email
 * @param o.to         coachAddresses(...)
 * @param o.parent     a confirmed parent address, or ''
 */
export function sendPayload({ name, replyTo, to, parent = '', subject, body, domain = ATHLETE_MAIL_DOMAIN }) {
  const { from } = senderFor(name, domain);
  const cc = [...new Set([replyTo, parent].filter(validEmail).map((s) => s.trim().toLowerCase()))].filter((a) => !to.includes(a));
  return {
    from,
    to,
    ...(cc.length ? { cc } : {}),
    ...(validEmail(replyTo) ? { reply_to: replyTo.trim() } : {}),
    subject: String(subject).trim().replace(/[\r\n]+/g, ' '),
    text: String(body).replace(/\r\n/g, '\n').trim(),
  };
}

/** A Resend error, said plainly. Setup problems are Angela's, not the athlete's. */
export function sendErrorFor(status, message = '') {
  const m = String(message || '');
  if (status === 401 || status === 403 || /domain|verify|verified|api key/i.test(m)) {
    return { setup: true, text: 'Sending from RecruitGrid isn’t set up yet. Use Gmail or your mail app for now.' };
  }
  if (status === 429) return { setup: false, text: 'Too many emails at once. Wait a minute and try again, or use Gmail.' };
  if (status === 422) return { setup: false, text: 'That coach’s address didn’t work. Check it on your roster, or use Gmail.' };
  return { setup: false, text: 'It didn’t send. Try again, or use Gmail for this one.' };
}
