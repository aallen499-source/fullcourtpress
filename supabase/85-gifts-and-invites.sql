-- Season Pass gifts and teammate invites (Dec 2026).
--
-- season_gifts: one row per paid gift. Written by the server only (the Stripe
-- webhook and the thank-you page, both keyed on the Stripe checkout session,
-- so a gift is recorded once however many times either runs). The code is
-- what the athlete types or follows to start it. Gifts don't expire.
--
-- referrals: one row per new account that signed up from a teammate's invite
-- link. rewarded_at is set when the new athlete adds their first school; both
-- then get two weeks of Athlete (lib/referrals.js).
--
-- profiles.invite_code: the athlete's own invite link, /join/<code>, made the
-- first time it is shown.
--
-- No browser policies on either table: every read and write goes through the
-- server with the service key. Safe to run more than once.

create table if not exists public.season_gifts (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  stripe_session_id text not null unique,
  buyer_email text not null,
  buyer_name text not null default '',
  recipient_name text not null default '',
  recipient_email text,
  delivery text not null default 'email' check (delivery in ('email', 'print')),
  send_on date,
  note text not null default '',
  amount_cents integer not null default 0,
  created_at timestamptz not null default now(),
  buyer_notified_at timestamptz,
  sent_at timestamptz,
  redeemed_at timestamptz,
  redeemed_by uuid references auth.users (id) on delete set null,
  redeemed_as text
);

create index if not exists season_gifts_due on public.season_gifts (send_on) where sent_at is null and delivery = 'email';

alter table public.season_gifts enable row level security;

create table if not exists public.referrals (
  id uuid primary key default gen_random_uuid(),
  inviter_id uuid not null references auth.users (id) on delete cascade,
  invitee_id uuid not null unique references auth.users (id) on delete cascade,
  code text not null,
  created_at timestamptz not null default now(),
  rewarded_at timestamptz,
  inviter_rewarded boolean not null default false,
  inviter_until timestamptz,
  invitee_until timestamptz,
  inviter_seen_at timestamptz
);

create index if not exists referrals_inviter on public.referrals (inviter_id);

alter table public.referrals enable row level security;

alter table public.profiles add column if not exists invite_code text;
create unique index if not exists profiles_invite_code on public.profiles (invite_code) where invite_code is not null;
