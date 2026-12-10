-- Camp alerts for visitors without an account (Dec 10 2026).
--
-- "Email me when new Texas softball camps are posted" on a camp page. A row is
-- saved unconfirmed and gets one confirmation email; alerts start only after a
-- button press on the camp page (app/api/camp-alerts/confirm). The daily cron
-- (app/api/cron/camp-alerts) sends at most one email a week per row, and only
-- when a new camp for that sport and state has been verified.
--
-- RLS on with no policies: only the service role (the API routes) touches it.
-- Nobody can read the list from a browser.

create table if not exists camp_alerts (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  sport text not null,
  state text not null,
  token uuid not null default gen_random_uuid() unique,
  source text,
  created_at timestamptz not null default now(),
  confirm_sent_at timestamptz,
  confirmed_at timestamptz,
  last_sent_at timestamptz,
  unsubscribed_at timestamptz,
  unique (email, sport, state)
);

alter table camp_alerts enable row level security;
