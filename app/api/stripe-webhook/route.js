import { planLabel } from '@/lib/plans';
import Stripe from 'stripe';
import { createAdminClient } from '@/lib/supabase-admin';
import { subscriptionConfirmationEmail } from '@/lib/emails/subscription-confirmation';
import { parentPaidEmail } from '@/lib/emails/parent-upgrade';
import { isAccountId } from '@/lib/parent-upgrade';
import { isGiftSession, recordGift, deliverGift, sendGiftEmail } from '@/lib/season-gift';
import { giftEmails } from '@/lib/emails/season-gift';
import { extendTeamMembers } from '@/lib/team-access';

// Stripe requires the raw request body for signature verification, so this
// route must not run through any body-parsing middleware.
export const runtime = 'nodejs';

// Constructed lazily inside the handler, not at module load — instantiating
// with an unset key throws immediately, which breaks `next build` since it
// evaluates route modules to collect page data even before any request
// actually arrives.
function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY);
}

// Newer Stripe API versions moved current_period_end off the subscription
// object itself and onto each subscription item (to support multi-item
// subscriptions with different billing cycles). Check both shapes so this
// doesn't crash — new Date(undefined).toISOString() throws "Invalid time
// value", which was failing every single webhook delivery.
function subscriptionPeriodEndISO(sub) {
  const periodEnd = sub?.current_period_end ?? sub?.items?.data?.[0]?.current_period_end;
  return periodEnd ? new Date(periodEnd * 1000).toISOString() : null;
}

// Season Pass and Team/Club are one-time charges, not Stripe subscriptions —
// "does not auto-renew" means there's no recurring billing object for Stripe
// to give us a period end from. Both are 4-month access windows by design,
// so compute the expiration ourselves from the moment checkout completed.
const FIXED_DURATION_PLANS = [
  { match: 'season', months: 4 },
  { match: 'team', months: 4 },
];

function fixedDurationEndISO(planName, checkoutCompletedAt) {
  const lower = (planName || '').toLowerCase();
  const plan = FIXED_DURATION_PLANS.find((p) => lower.includes(p.match));
  if (!plan) return null;
  const end = new Date(checkoutCompletedAt * 1000);
  end.setMonth(end.getMonth() + plan.months);
  return end.toISOString();
}

async function findUserByEmail(supabaseAdmin, email) {
  // Both failure modes here were silent before: a query error and a genuine
  // "nobody has this email" miss both just returned null, so the caller's
  // upsertSubscription would quietly no-op — the webhook reported success
  // to Stripe while writing nothing. Throwing surfaces the real reason
  // directly in Stripe's dashboard response instead.
  if (!email) throw new Error('Stripe event had no email attached to it');
  // Match on login_email, not the editable "email" field — that one is a
  // customizable outreach contact address on My Info and can differ from
  // the real account email Stripe checkout was completed with.
  const { data, error } = await supabaseAdmin
    .from('profiles')
    .select('id, name, login_email')
    .eq('login_email', email)
    .maybeSingle();
  if (error) throw new Error(`Looking up account for ${email} failed: ${error.message}`);
  if (!data) throw new Error(`No RecruitGrid account found with login_email = ${email}`);
  return data;
}

// The account a checkout belongs to. client_reference_id first: checkout
// links from the app and from the parent email (/upgrade) carry the account
// id, because a parent pays with their own email, which matches no login
// (added 2026-12-07). Older links and anything bought without one still match
// on the login email, exactly as before.
async function findCheckoutAccount(supabaseAdmin, session, email) {
  const ref = session.client_reference_id;
  if (isAccountId(ref)) {
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select('id, name, login_email')
      .eq('id', ref.toLowerCase())
      .maybeSingle();
    if (error) throw new Error(`Looking up account ${ref} failed: ${error.message}`);
    if (data) return data;
    console.error(`Stripe webhook: client_reference_id ${ref} matches no account, trying the email`);
  }
  return findUserByEmail(supabaseAdmin, email);
}

// Subscription events carry only the Stripe customer. checkout.session.completed
// stores that customer on the account's subscriptions row, so look there
// first; a parent's customer email matches no login. Falls back to the email.
// Returns null instead of throwing only when the caller says a miss is fine.
async function findSubscriptionAccount(supabaseAdmin, customerId, email, { allowMissing = false } = {}) {
  if (customerId) {
    const { data, error } = await supabaseAdmin
      .from('subscriptions')
      .select('user_id')
      .eq('stripe_customer_id', customerId)
      .limit(2);
    if (error) throw new Error(`Looking up customer ${customerId} failed: ${error.message}`);
    if (data?.length === 1) return { id: data[0].user_id };
  }
  try {
    return await findUserByEmail(supabaseAdmin, email);
  } catch (err) {
    if (allowMissing) return null;
    throw err;
  }
}

// To whoever paid, when that isn't the account holder. Never throws, for the
// same reason as sendConfirmationEmail below.
async function sendPayerNote({ to, profile, planName }) {
  if (!process.env.RESEND_API_KEY || !to) return;
  try {
    const { subject, html } = parentPaidEmail({
      firstName: (profile.name || '').trim().split(/\s+/)[0] || '',
      planName: planLabel(planName),
    });
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: 'RecruitGrid <notifications@recruitgrid.app>', reply_to: 'info@recruitgrid.app', to, subject, html }),
    });
    if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
  } catch (err) {
    console.error('Stripe webhook: payer note failed:', err);
  }
}

// Sent once, at the moment of purchase — not on renewals or status changes,
// which is why this is only called from checkout.session.completed.
//
// Never throws. A failed send must not fail the webhook: returning 500 makes
// Stripe redeliver the event, and a redelivery would re-run the upsert and
// send the email again. A missed confirmation is recoverable by hand; a retry
// loop that mails someone repeatedly is not. Duplicate sends are still
// possible in principle if Stripe redelivers a completed checkout, which is
// why this runs last, after everything that can throw.
async function sendConfirmationEmail({ profile, planName, currentPeriodEnd }) {
  if (!process.env.RESEND_API_KEY) {
    console.error('Stripe webhook: RESEND_API_KEY unset, skipping confirmation email');
    return;
  }
  try {
    const { subject, html } = subscriptionConfirmationEmail({
      firstName: (profile.name || '').trim().split(/\s+/)[0] || '',
      planName: planLabel(planName),
      currentPeriodEnd,
      loginEmail: profile.login_email,
    });
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'RecruitGrid <notifications@recruitgrid.app>',
        // Replies go to a mailbox that is actually read — the footer invites
        // one, and the first paying customer emailed support to ask whether
        // her payment had worked.
        reply_to: 'info@recruitgrid.app',
        to: profile.login_email,
        subject,
        html,
      }),
    });
    if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
  } catch (err) {
    console.error('Stripe webhook: confirmation email failed:', err);
  }
}

// Send a Playbook buyer their download link.
//
// Deliberately independent of profiles: someone can buy the book without ever
// having signed up, and the sale must not depend on them having done so.
async function deliverPlaybook({ email, name }) {
  if (!email) throw new Error('Playbook purchase had no email on the session');
  const { downloadUrl } = await import('@/lib/playbook.mjs');
  const link = downloadUrl(email);
  const first = (name || '').trim().split(/\s+/)[0];

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'RecruitGrid <info@recruitgrid.app>',
      reply_to: 'info@recruitgrid.app',
      to: email,
      subject: 'Your Recruiting Playbook',
      html: `<div style="font:15px/1.6 -apple-system,Arial,sans-serif;max-width:520px;color:#24252a;">
        <p>Hi${first ? ' ' + first : ''}, thanks for buying the Playbook.</p>
        <p><a href="${link}" style="display:inline-block;background:#16151a;color:#e8b23b;padding:12px 22px;border-radius:7px;text-decoration:none;font-weight:600;">Download the PDF</a></p>
        <p style="font-size:13.5px;color:#6b6e75;">The link works for 30 days. Save the file somewhere you will find it again. The worksheets at the back are meant to be printed.</p>
        <p style="font-size:13.5px;color:#6b6e75;">If the link ever stops working, reply to this email and I will send you another.</p>
        <p>Angela</p>
      </div>`,
    }),
  });
  if (!res.ok) throw new Error(`Playbook email failed: ${res.status} ${await res.text()}`);
}

async function upsertSubscription(supabaseAdmin, { userId, plan, status, currentPeriodEnd, stripeCustomerId }) {
  // reminder_sent_at marks "the heads-up before this end date went out". A new
  // end date (a renewal, or a purchase after a two-week gift whose reminder
  // already went) needs its own heads-up, so it is cleared when the date
  // moves. Read first rather than always clearing: Stripe sends several
  // updates inside one period, and each would otherwise re-send the reminder.
  const { data: before } = await supabaseAdmin
    .from('subscriptions').select('current_period_end').eq('user_id', userId).maybeSingle();
  const sameEnd = before && Date.parse(before.current_period_end) === Date.parse(currentPeriodEnd);
  const { error } = await supabaseAdmin.from('subscriptions').upsert(
    {
      user_id: userId,
      plan,
      status,
      current_period_end: currentPeriodEnd,
      stripe_customer_id: stripeCustomerId,
      updated_at: new Date().toISOString(),
      ...(sameEnd ? {} : { reminder_sent_at: null }),
    },
    { onConflict: 'user_id' }
  );
  if (error) throw new Error(`Saving subscription for user ${userId} failed: ${error.message}`);
}

export async function POST(request) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  let stripe;
  let event;
  try {
    stripe = getStripe();
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return new Response(`Webhook signature verification failed: ${err.message}`, { status: 400 });
  }

  try {
    // Inside the try/catch on purpose — if a required env var is missing,
    // this throws synchronously, and it was previously uncaught here,
    // crashing every single event uniformly before any handler logic ran.
    const supabaseAdmin = createAdminClient();

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        // Re-fetch with line_items expanded — the webhook payload alone
        // doesn't include them.
        const full = await stripe.checkout.sessions.retrieve(session.id, {
          expand: ['line_items.data.price.product'],
        });
        const email = full.customer_details?.email || full.customer_email;
        const boughtName = full.line_items?.data?.[0]?.price?.product?.name || '';

        // The Playbook is a one-off purchase, not a plan, and the buyer is
        // usually NOT a RecruitGrid user. findUserByEmail() throws when an
        // email has no account, which would turn every book sale into a failed
        // webhook and a customer who paid and received nothing. This branch
        // runs before any account lookup and never needs one.
        if (/playbook/i.test(boughtName)) {
          await deliverPlaybook({ email, name: full.customer_details?.name || '' });
          break;
        }

        // A Season Pass gift (lib/season-gift.js): bought by someone who
        // usually has no account, for an athlete who starts it later. Nothing
        // to put on an account yet. The thank-you page may have recorded it
        // already; recordGift is keyed on the session, so this is once.
        if (isGiftSession(full)) {
          const gift = await recordGift(supabaseAdmin, full);
          if (gift) await deliverGift(supabaseAdmin, gift, { send: sendGiftEmail, emails: giftEmails });
          break;
        }

        const profile = await findCheckoutAccount(supabaseAdmin, full, email);
        const userId = profile.id;
        const planName = full.line_items?.data?.[0]?.price?.product?.name || 'Paid';

        let currentPeriodEnd = null;
        if (full.mode === 'subscription' && full.subscription) {
          const sub = await stripe.subscriptions.retrieve(full.subscription);
          currentPeriodEnd = subscriptionPeriodEndISO(sub);
        } else {
          currentPeriodEnd = fixedDurationEndISO(planName, full.created);
          // A club renewing before its season ends keeps the days it has
          // left: the new season starts at the old end, not today.
          if (userId && /team.*club/i.test(planName)) {
            const { data: prior } = await supabaseAdmin
              .from('subscriptions')
              .select('plan, status, current_period_end')
              .eq('user_id', userId)
              .maybeSingle();
            const priorEnd = prior?.current_period_end ? new Date(prior.current_period_end) : null;
            if (prior?.status === 'active' && /team.*club/i.test(prior.plan || '') && priorEnd && priorEnd > new Date()) {
              priorEnd.setMonth(priorEnd.getMonth() + 4);
              currentPeriodEnd = priorEnd.toISOString();
            }
          }
        }

        await upsertSubscription(supabaseAdmin, {
          userId,
          plan: planName,
          status: 'active',
          currentPeriodEnd,
          stripeCustomerId: full.customer,
        });

        // Buying the Team/Club plan means you're the one running a roster
        // of athletes, not an athlete yourself — label the account
        // accordingly so My Info shows the coach view instead of asking.
        const lowerPlan = planName.toLowerCase();
        if (userId && (lowerPlan.includes('team') || lowerPlan.includes('club'))) {
          await supabaseAdmin.from('profiles').update({ role: 'coach' }).eq('id', userId);
          // A renewal moves every athlete already on the team to the new
          // season's end (lib/team-access.js). Nothing to do on a first buy.
          try {
            await extendTeamMembers(supabaseAdmin, userId);
          } catch (e) {
            console.error('Stripe webhook: team members not extended:', e?.message);
          }
        }

        // Starts the week before the "getting the most from your plan" email
        // (supabase/89). A failed mark only means that email doesn't go.
        if (userId) {
          const { error: markErr } = await supabaseAdmin
            .from('profiles')
            .update({ paid_started_at: new Date().toISOString(), plan_tips_sent_at: null })
            .eq('id', userId);
          if (markErr) console.error('Stripe webhook: paid_started_at not set:', markErr.message);
        }

        await sendConfirmationEmail({ profile, planName, currentPeriodEnd });
        // A parent who paid for the athlete's account gets a short note of
        // their own; the receipt above is written to the account holder.
        if (email && profile.login_email && email.toLowerCase() !== profile.login_email.toLowerCase()) {
          await sendPayerNote({ to: email, profile, planName });
        }
        break;
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const sub = event.data.object;
        const customer = await stripe.customers.retrieve(sub.customer);
        const email = customer.email;
        // 'created' can arrive before checkout.session.completed has stored
        // the customer. For a parent's payment nothing matches yet, and
        // checkout.session.completed writes the same row anyway, so a miss on
        // 'created' is skipped instead of failed and retried for days.
        const account = await findSubscriptionAccount(supabaseAdmin, sub.customer, email, {
          allowMissing: event.type === 'customer.subscription.created',
        });
        if (!account) {
          console.log(`Stripe webhook: ${event.type} for ${sub.customer} skipped, no account yet`);
          break;
        }
        const userId = account.id;
        const planName = sub.items?.data?.[0]?.price?.nickname || undefined;

        await upsertSubscription(supabaseAdmin, {
          userId,
          plan: planName,
          status: event.type === 'customer.subscription.deleted' ? 'canceled' : sub.status,
          currentPeriodEnd: subscriptionPeriodEndISO(sub),
          stripeCustomerId: sub.customer,
        });
        break;
      }

      default:
        // Ignore anything else — we only care about payment/subscription state.
        break;
    }
  } catch (err) {
    // Log-and-500 so Stripe retries, rather than silently losing the event.
    // The message is echoed in the response body too, since Stripe's own
    // dashboard shows that directly — faster to read than digging through
    // Vercel's function logs.
    console.error('Stripe webhook handler error:', err);
    return new Response(`Webhook handler error: ${err.message}`, { status: 500 });
  }

  return new Response(JSON.stringify({ received: true }), { status: 200 });
}
