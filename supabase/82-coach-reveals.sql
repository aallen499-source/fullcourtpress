-- RecruitGrid - Ten free coach addresses (2026-12-08)
--
-- One row per school whose coach address a Free plan account has taken
-- from the add-coach suggestion (/api/coach-suggest, lib/coach-reveals.js).
-- A Free account gets ten schools, ever. Deleting a coach frees a roster
-- spot but not an address, so delete-and-add-again cannot walk through the
-- whole directory one school at a time. Paid plans, gifts, the owner and
-- accounts from before 2026-11-11 are never counted.
--
-- "page" is the school's staff directory address, the same key the
-- suggestion already matches coach_contacts on, so two spellings of one
-- school are one row.
--
-- Until this table exists the suggestion works as before, with no limit.

create table if not exists coach_reveals (
  user_id uuid not null references profiles(id) on delete cascade,
  page text not null,
  school text,
  created_at timestamptz not null default now(),
  primary key (user_id, page)
);

-- No policies on purpose: only the server (service role) reads or writes it.
alter table coach_reveals enable row level security;

-- ============================================================
-- VERIFY: should return coach_reveals, true
-- ============================================================
select tablename, rowsecurity from pg_tables where tablename = 'coach_reveals';
