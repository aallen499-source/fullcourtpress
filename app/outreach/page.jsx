import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase-server';
import { createAdminClient } from '@/lib/supabase-admin';
import { wallDraft, stalledDraft, unsentDraft, formsDraft, newYearDraft, FREE_COACH_LIMIT } from '@/lib/outreach';
import { pickNotes } from '@/lib/outreach-picks';
import OutreachClient from './OutreachClient';
import { hasPaidPlan, hasPaidAccess, isGiftPlan } from '@/lib/plan-access';
import { describeFacts } from '@/lib/list-check';
import { describeGiftFacts, giftCheckInHold } from '@/lib/gift-notes';
import { numbersForPage, describeDetails } from '@/lib/weekly-read';
import { followUpNote, FOLLOW_UP_DAYS, WEEKLY_LIMIT, STATE_NAMES, PARTNER_KINDS } from '@/lib/partner-finder';
import { stripeOrNull, codeUsage, KNOWN_PARTNERS } from '@/lib/partner-codes';

export const metadata = { title: 'Outreach', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

// Who counts as "worth writing to by hand".
//
// 8 rather than 10 on purpose: catching somebody two coaches short means the
// email is a heads-up instead of an apology for a wall they already hit.
const WALL_MIN = 8;

/** ISO time n days ago. Kept out of the component: the lint rule bans Date.now() during render. */
function daysAgo(n) {
  return new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString();
}

// Outside the component so the render stays pure (react-hooks/purity).
function nowMsFn() {
  return Date.now();
}

/** user id -> last sign-in, ms. profiles has no such column, so it comes from the auth list. */
async function signInTimes(admin) {
  const at = new Map();
  for (let page = 1; page < 50; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) break;
    for (const u of data?.users || []) at.set(u.id, Date.parse(u.last_sign_in_at || '') || 0);
    if ((data?.users || []).length < 1000) break;
  }
  return at;
}

export default async function OutreachPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) notFound();

  const admin = createAdminClient();
  const { data: me } = await admin
    .from('profiles').select('id, is_owner').eq('id', user.id).maybeSingle();

  // Signed out is still a flat 404 above: no reason to confirm this page
  // exists to the open internet.
  //
  // Signed in but not the owner is different. The only person who will ever
  // see this is somebody with a working account, and the first time it fired
  // it was the owner herself staring at an unexplained 404 with no way to
  // tell whether the flag was unset, the update had matched no rows or her
  // profile id differed from her auth id. A blank 404 hid all three. It now
  // prints the ids and the exact statement that fixes it.
  if (!me?.is_owner) {
    return (
      <main style={{ minHeight: '100vh', padding: '48px 16px', fontFamily: 'system-ui, sans-serif' }}>
        <div style={{ maxWidth: 640, margin: '0 auto', lineHeight: 1.65 }}>
          <h1 style={{ fontSize: 22, marginBottom: 12 }}>Not the owner</h1>
          <p style={{ fontSize: 14.5, opacity: 0.8 }}>
            You&apos;re signed in as <b>{user.email}</b>, but this account isn&apos;t flagged as
            the owner, so the outreach lists stay hidden.
          </p>
          <p style={{ fontSize: 14.5, opacity: 0.8 }}>
            Auth id <code>{user.id}</code>
            <br />
            Profile row {me ? <>found, <code>is_owner = {String(me.is_owner)}</code></> : <b>not found for that id</b>}
          </p>
          <p style={{ fontSize: 14.5, opacity: 0.8 }}>Run this in the SQL editor, then reload:</p>
          <pre style={{ fontSize: 13, padding: 14, borderRadius: 8, overflowX: 'auto', background: 'rgba(127,127,127,0.12)' }}>
{`update profiles set is_owner = true
where id = '${user.id}';`}
          </pre>
        </div>
      </main>
    );
  }

  const recent = daysAgo(3);
  const [{ data: profiles }, { data: coaches }, { data: subs }, { data: sent }, { data: listNotes }, { data: reads }, { data: coachSends }, { data: films }, signedInAt] =
    await Promise.all([
      admin.from('profiles').select('id, name, login_email, public_published, published_at, created_at, is_owner, role, free_limit_email_at, grad_year, email_reminders, parent_email, parent_confirmed_email, challenge_started_at, challenge_day, email_challenge, challenge_day_sent_at, setup_nudge1_at, setup_nudge2_at, first_email_nudge1_at, first_email_nudge2_at, email_product_updates, sport, position, school_state'),
      admin.from('coaches').select('user_id, status, school, tier, last_emailed_at, created_at, updated_at, status_changed_at, questionnaire_submitted_at'),
      admin.from('subscriptions').select('user_id, plan, status, current_period_end, updated_at, reminder_sent_at'),
      admin.from('outreach_sends').select('user_id, kind, sent_at, to_email'),
      // Drafts from the morning list check (lib/list-notes.js), plus the ones
      // sent in the last few days so a sent card doesn't just vanish. Null,
      // not an error, until supabase/78-list-notes.sql has been run.
      admin.from('list_notes')
        .select('id, user_id, created_at, status, decided_at, subject, body, facts, warnings')
        .or(`status.eq.draft,and(status.eq.sent,decided_at.gte."${recent}")`)
        .order('created_at', { ascending: false }),
      // The latest Monday business read (lib/weekly-read.js). Null, not an
      // error, until supabase/79-weekly-reads.sql has been run.
      admin.from('weekly_reads')
        .select('label, created_at, read, facts, details, warnings')
        .order('created_at', { ascending: false }).limit(1),
      admin.from('coach_sends').select('user_id'),
      admin.from('film').select('user_id, created_at'),
      signInTimes(admin),
    ]);

  const coachCount = new Map();
  // Anything past 'not_contacted' means they wrote to that coach, the same
  // rule the app's own checklist uses.
  const contactedCount = new Map();
  for (const c of coaches || []) {
    coachCount.set(c.user_id, (coachCount.get(c.user_id) || 0) + 1);
    if (c.status && c.status !== 'not_contacted') {
      contactedCount.set(c.user_id, (contactedCount.get(c.user_id) || 0) + 1);
    }
  }
  const activeSub = new Map();
  // Paying now: an ended Season Pass or a gift is not a paying customer.
  for (const s of subs || []) if (hasPaidPlan(s)) activeSub.set(s.user_id, s);
  // On a two-week gift right now: not at the wall while it lasts.
  const giftSubs = (subs || []).filter((s) => isGiftPlan(s.plan) && hasPaidAccess(s));
  const onGift = new Set(giftSubs.map((s) => s.user_id));

  const lastSent = new Map();
  for (const s of sent || []) {
    const key = `${s.user_id}|${s.kind}`;
    const prev = lastSent.get(key);
    if (!prev || new Date(s.sent_at) > new Date(prev)) lastSent.set(key, s.sent_at);
  }

  const base = (p, kind) => ({
    id: p.id,
    name: p.name || '',
    email: p.login_email || '',
    coaches: coachCount.get(p.id) || 0,
    published: !!p.public_published,
    signedUp: p.created_at,
    sentAt: lastSent.get(`${p.id}|${kind}`) || null,
  });

  // Free, and has done real work. These are the only people in the product
  // who are actively blocked by the thing they'd be paying to remove.
  const wall = (profiles || [])
    .filter((p) => !p.is_owner)
    // Already got the automatic 10-coach email (supabase/90, 2026-12-11).
    .filter((p) => !p.free_limit_email_at)
    .filter((p) => (coachCount.get(p.id) || 0) >= WALL_MIN)
    .filter((p) => !activeSub.has(p.id) && !onGift.has(p.id))
    .map((p) => {
      const row = base(p, 'wall');
      const { subject, body } = wallDraft({
        firstName: p.name,
        coaches: row.coaches,
        contacted: contactedCount.get(p.id) || 0,
        published: row.published,
        role: p.role || '',
      });
      return { ...row, kind: 'wall', subject, body, blocked: row.coaches >= FREE_COACH_LIMIT };
    })
    .sort((a, b) => b.coaches - a.coaches);

  // Paid, and never started. Every one of these is a refund waiting to happen.
  const stalled = (profiles || [])
    .filter((p) => !p.is_owner)
    .filter((p) => activeSub.has(p.id))
    .filter((p) => (coachCount.get(p.id) || 0) === 0)
    .map((p) => {
      const sub = activeSub.get(p.id);
      const row = base(p, 'stalled');
      const { subject, body } = stalledDraft({
        firstName: p.name,
        plan: sub?.plan,
        boughtOn: p.created_at,
      });
      return { ...row, kind: 'stalled', subject, body, plan: sub?.plan || '', renews: sub?.current_period_end || null };
    })
    .sort((a, b) => new Date(a.renews || 0) - new Date(b.renews || 0));

  // Has a two-week gift of the full plan (scripts/grant-gift.mjs). The note
  // Angela wrote for each family is saved on the account when the gift is
  // given, so it is here ready to send. A gift given without one gets a short
  // plain draft instead.
  const giftMeta = new Map(
    await Promise.all(
      giftSubs.map(async (s) => {
        const { data } = await admin.auth.admin.getUserById(s.user_id);
        return [s.user_id, data?.user?.app_metadata?.rg_gift || null];
      })
    )
  );
  const byId = new Map((profiles || []).map((p) => [p.id, p]));
  const gift = giftSubs
    .map((s) => {
      const p = byId.get(s.user_id);
      if (!p) return null;
      const row = base(p, 'gift');
      const saved = giftMeta.get(s.user_id)?.note;
      const first = String(p.name || '').trim().split(/\s+/)[0];
      const ends = new Date(s.current_period_end).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'America/Los_Angeles' });
      return {
        ...row,
        kind: 'gift',
        subject: saved?.subject || 'Two weeks of the full plan, on me',
        body:
          saved?.body ||
          `Hi${first ? ` ${first}` : ''},\n\nI'm Angela, and I built RecruitGrid. As a thank-you for using it, I've turned on the full Athlete plan for you for the next two weeks. There's no card and nothing to cancel. After two weeks it switches back to the free plan on its own, and you keep everything you've added.\n\nThanks for giving it a go. It means a lot.\n\nAngela\nRecruitGrid\n`,
        plan: `Gift, ends ${ends}`,
        renews: null,
      };
    })
    .filter(Boolean)
    .sort((a, b) => (a.sentAt ? 1 : 0) - (b.sentAt ? 1 : 0) || b.coaches - a.coaches);

  // Drafted each morning: the list check (lib/list-notes.js) and, a week
  // before a gift ends, the gift check-ins (lib/gift-notes.js, facts.gift).
  // Her edits happen on the card; what she actually sends is logged in
  // outreach_sends like every other note.
  const byIdAll = new Map((profiles || []).map((p) => [p.id, p]));
  const drafts = (listNotes || [])
    .map((n) => {
      const p = byIdAll.get(n.user_id);
      if (!p) return null;
      const kind = n.facts?.gift ? 'gift_end' : 'list';
      const row = base(p, kind);
      const { who, list: schools, found } = describeFacts(n.facts);
      return {
        ...row,
        kind,
        noteId: n.id,
        subject: n.subject,
        body: n.body,
        sentAt: n.status === 'sent' ? n.decided_at : null,
        who,
        schools,
        found: kind === 'gift_end' ? [...describeGiftFacts(n.facts.gift), ...found] : found,
        warnings: n.warnings || [],
        drafted: n.created_at,
      };
    })
    .filter(Boolean)
    .sort((a, b) => (a.sentAt ? 1 : 0) - (b.sentAt ? 1 : 0));
  const list = drafts.filter((d) => d.kind === 'list');
  // A check-in never lands next to the automatic gift-ending email (Dec 19,
  // 2026: two emails in one day read as a sales push). See giftCheckInHold.
  const giftNow = nowMsFn();
  const giftEnd = drafts
    .filter((d) => d.kind === 'gift_end')
    .map((d) => (d.sentAt ? d : { ...d, hold: giftCheckInHold((subs || []).filter((s) => s.user_id === d.id), giftNow) }));

  // The personal notes: questionnaires done but no emails, the New Year note
  // and "profile never sent". Who gets which is in lib/outreach-picks.js.
  const picks = pickNotes({ profiles, coaches, films, sent, coachSends, signedInAt, now: nowMsFn() });
  const sentLast = (a, b) => (a.sentAt ? 1 : 0) - (b.sentAt ? 1 : 0);
  const forms = picks.forms
    .map((p) => {
      const row = base(p, 'forms');
      const done = picks.formCount.get(p.id) || 0;
      const { subject, body } = formsDraft({
        name: p.name,
        role: p.role || '',
        schools: row.coaches,
        forms: done,
        position: p.position || '',
        sport: p.sport || '',
        gradYear: p.grad_year || '',
        stateName: STATE_NAMES[p.school_state] || '',
      });
      return { ...row, kind: 'forms', subject, body, plan: `${done} questionnaires done` };
    })
    .sort((a, b) => sentLast(a, b) || b.coaches - a.coaches);
  const newYear = picks.newYear
    .map((p) => {
      const row = base(p, 'new_year');
      const { subject, body } = newYearDraft({ name: p.name, role: p.role || '', schools: row.coaches });
      return { ...row, kind: 'new_year', subject, body, hold: picks.hold };
    })
    .sort((a, b) => sentLast(a, b) || b.coaches - a.coaches);

  const hasFilm = new Set((films || []).map((r) => r.user_id));
  const firstSchoolOf = new Map();
  const TIER_ORDER = { target: 0, safety: 1, dream: 2 };
  for (const c of coaches || []) {
    const prev = firstSchoolOf.get(c.user_id);
    if (!prev || (TIER_ORDER[c.tier] ?? 3) < (TIER_ORDER[prev.tier] ?? 3)) firstSchoolOf.set(c.user_id, c);
  }
  const unsent = picks.unsent
    .map((p) => {
      const row = base(p, 'unsent');
      const { subject, body } = unsentDraft({
        name: p.name,
        role: p.role || '',
        schools: row.coaches,
        firstSchool: firstSchoolOf.get(p.id)?.school || '',
        hasFilm: hasFilm.has(p.id),
        publishedOn: p.published_at || p.created_at,
      });
      return { ...row, kind: 'unsent', subject, body };
    })
    .sort((a, b) => sentLast(a, b) || new Date(b.signedUp) - new Date(a.signedUp));

  // For the reply helper's "who wrote to you" box.
  const accounts = (profiles || [])
    .filter((p) => !p.is_owner)
    .map((p) => ({ id: p.id, name: p.name || '', email: p.login_email || '' }))
    .sort((a, b) => (a.name || a.email).localeCompare(b.name || b.email));

  const latestRead = reads?.[0] || null;
  const weekly = latestRead && {
    label: latestRead.label,
    written: latestRead.created_at,
    read: latestRead.read,
    warnings: latestRead.warnings || [],
    numbers: numbersForPage(latestRead.facts),
    names: describeDetails(latestRead.details),
  };

  // Partners (lib/partner-finder.js, supabase/92). Before the SQL is run the
  // tables don't exist: the section then says so instead of breaking the page.
  const [{ data: leads, error: leadsError }, { data: finder }, { error: codeEmailError }] = await Promise.all([
    admin.from('partner_leads').select('*').order('created_at', { ascending: false }).limit(80),
    admin.from('partner_finder_settings').select('*').eq('id', 1).maybeSingle(),
    // Missing until supabase/96 is run; "Send their code" says so until then.
    admin.from('partner_leads').select('code_sent_at').limit(1),
  ]);
  const followDue = daysAgo(FOLLOW_UP_DAYS);
  const partnerRows = (leads || []).map((l) => ({
    ...l,
    followUp: l.status === 'sent' && !l.followed_up_at && l.sent_at && l.sent_at <= followDue ? followUpNote(l) : null,
    followUpOn: l.sent_at ? new Date(new Date(l.sent_at).getTime() + FOLLOW_UP_DAYS * 86400000).toISOString() : null,
  }));
  const madeCodes = (leads || []).filter((l) => l.promo_code).map((l) => ({ code: l.promo_code, who: l.name }));
  const codes = await Promise.race([
    codeUsage(stripeOrNull(), [...KNOWN_PARTNERS, ...madeCodes]),
    new Promise((resolve) => setTimeout(() => resolve([...KNOWN_PARTNERS, ...madeCodes].map((p) => ({ ...p, used: null }))), 6000)),
  ]);
  const partners = {
    ready: !leadsError,
    leads: partnerRows,
    codes,
    states: finder?.states || ['NV'],
    kinds: finder?.kinds || Object.keys(PARTNER_KINDS),
    lastRun: finder?.last_run || null,
    lastRunAt: finder?.last_run_at || null,
    limit: WEEKLY_LIMIT,
    followUpDays: FOLLOW_UP_DAYS,
    codeEmailReady: !codeEmailError,
    stateNames: STATE_NAMES,
    kindNames: PARTNER_KINDS,
  };

  return (
    <OutreachClient
      partners={partners}
      weekly={weekly}
      weeklyReady={!!reads}
      list={list}
      giftEnd={giftEnd}
      accounts={accounts}
      listReady={!!listNotes}
      wall={wall}
      stalled={stalled}
      gift={gift}
      unsent={unsent}
      forms={forms}
      newYear={newYear}
      limit={FREE_COACH_LIMIT}
    />
  );
}
