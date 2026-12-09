-- RecruitGrid - the coach-email helper (2026-12-08)
--
-- "Help me write it" in Write to your coaches asks Claude for up to three
-- versions of the email's one personal line (lib/coach-line.js). One row per
-- press: it keeps each account to 20 a day and lets the Monday read count
-- how many athletes use it and what it costs. Nothing the athlete typed and
-- nothing Claude wrote is stored.

create table if not exists coach_line_uses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  coach_id uuid references coaches(id) on delete set null,
  created_at timestamptz not null default now(),
  template_key text,
  lines integer not null default 0,
  model text,
  input_tokens integer,
  output_tokens integer
);

create index if not exists coach_line_uses_user_idx on coach_line_uses(user_id, created_at desc);
create index if not exists coach_line_uses_created_idx on coach_line_uses(created_at desc);

-- No policies on purpose: only the server (service role) reads or writes it.
alter table coach_line_uses enable row level security;

-- ============================================================
-- VERIFY: should return coach_line_uses, true
-- ============================================================
select tablename, rowsecurity from pg_tables where tablename = 'coach_line_uses';
