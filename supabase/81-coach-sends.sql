-- RecruitGrid - Send from RecruitGrid (2026-12-08)
--
-- One row per coach email an athlete sends from the site (lib/coach-send.js,
-- /api/coach-send). It keeps each account to 20 a day, stops a double press
-- from sending twice and lets the Monday read count them. The email itself
-- is not stored here; Resend keeps its own record (resend_id).
--
-- Until this table exists, the Send button refuses to send and says to use
-- Gmail instead.

create table if not exists coach_sends (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  coach_id uuid references coaches(id) on delete set null,
  sent_at timestamptz not null default now(),
  resend_id text,
  copied_parent boolean not null default false
);

create index if not exists coach_sends_user_idx on coach_sends(user_id, sent_at desc);
create index if not exists coach_sends_sent_idx on coach_sends(sent_at desc);

-- No policies on purpose: only the server (service role) reads or writes it.
alter table coach_sends enable row level security;

-- ============================================================
-- VERIFY: should return coach_sends, true
-- ============================================================
select tablename, rowsecurity from pg_tables where tablename = 'coach_sends';
