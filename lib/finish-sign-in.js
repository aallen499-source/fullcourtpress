import { welcomeEmail } from '@/lib/emails/welcome';
import { trackSlugFrom } from '@/lib/landing-school';
import { getAllQuestionnaires, schoolIndex } from '@/lib/questionnaire-directory';

// What happens after someone proves they own the address, whichever way they
// proved it: the link in the email (app/auth/callback) or the code typed on the
// sign-in page (app/auth/code, added 2026-12-04). Moved here from the callback
// so both ways do exactly the same thing: create the profile row once, send the
// welcome email once, keep login_email in step with the auth email.
//
// `supabase` is a server client that already holds the new session.

// Sent once, the first time someone verifies — never on later sign-ins, since
// clicking a magic link *is* how you sign in here and this route runs every
// time. See the .select() below for how a first verification is detected.
//
// Never throws. Signing in must not fail because an email didn't send: this
// runs between a successful verification and the redirect into the app, so an
// uncaught error here would strand someone on the sign-in page holding a
// perfectly valid session.
async function sendWelcomeEmail(loginEmail, school) {
  if (!process.env.RESEND_API_KEY) {
    console.error('auth/callback: RESEND_API_KEY unset, skipping welcome email');
    return;
  }
  try {
    const { subject, html } = welcomeEmail({ loginEmail, school });
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'RecruitGrid <notifications@recruitgrid.app>',
        // The footer promises a reply reaches a person, so point it at the
        // mailbox that is actually read rather than the send-only address.
        reply_to: 'info@recruitgrid.app',
        to: loginEmail,
        subject,
        html,
      }),
    });
    if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
  } catch (err) {
    console.error('auth/callback: welcome email failed:', err);
  }
}

// The school someone tapped "Track" on, from the ?track= that rides along in
// `next` (app/signin/page.jsx nextPath). Only a school they picked themselves:
// the page someone merely landed on is never named in the welcome (Dec 14
// 2026, Angela: it must not feel like we watched them). Never throws; no
// school just means the welcome without the box.
async function trackedSchool(supabase, next) {
  try {
    const slug = trackSlugFrom(new URL(String(next || '/'), 'https://recruitgrid.app').searchParams.get('track'));
    if (!slug) return null;
    const entry = schoolIndex(await getAllQuestionnaires(supabase))[slug];
    return entry?.name ? { name: entry.name, slug: entry.slug } : null;
  } catch {
    return null;
  }
}

export async function finishSignIn(supabase, { next = '' } = {}) {
  // Make sure a profile row exists for this user — but only create it,
  // never overwrite it. Every sign-in re-runs this (clicking the magic
  // link *is* how you sign in), so a plain upsert here was silently
  // reverting any contact email someone had customized on My Info back
  // to their login email on every subsequent sign-in.
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    // login_email is separate from the editable "email" field above —
    // it always mirrors the real auth email so Stripe payments (checked
    // out with that same address) can be matched back to this account
    // even after someone customizes their contact email in My Info.
    //
    // The .select() is what makes the welcome email possible. ignoreDuplicates
    // compiles to ON CONFLICT DO NOTHING, and Postgres only returns rows it
    // actually inserted — so a brand-new account comes back with one row and
    // every subsequent sign-in comes back empty. That distinction is the only
    // reliable "this is their first time" signal available here; profiles has
    // a created_at, but comparing it to now() would be a race and a guess.
    const { data: inserted, error: profileErr } = await supabase
      .from('profiles')
      .upsert(
        { id: user.id, email: user.email, login_email: user.email },
        { onConflict: 'id', ignoreDuplicates: true }
      )
      .select('id');

    // A failed insert must not send a welcome — better no email than one
    // greeting someone whose account row doesn't exist.
    if (!profileErr && inserted?.length > 0) {
      await sendWelcomeEmail(user.email, await trackedSchool(supabase, next));
    } else if (!profileErr) {
      // An existing profile. login_email is documented above as always
      // mirroring the auth email, but ignoreDuplicates means it was only ever
      // written at insert — so changing the auth email left it stale, and
      // findUserByEmail in the Stripe webhook silently stopped matching that
      // account's payments. Exactly the failure that lost a month of them.
      //
      // Re-synced here because every sign-in passes through this route,
      // including the one that completes an email change. Only login_email:
      // the editable contact "email" on My Info is the athlete's to set and
      // must not be dragged back to their login address.
      await supabase
        .from('profiles')
        .update({ login_email: user.email })
        .eq('id', user.id);
    }
  }
}
