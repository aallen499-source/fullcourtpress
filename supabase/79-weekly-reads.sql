-- RecruitGrid - the Monday business read (2026-12-08)
--
-- Each Monday around noon Pacific, lib/weekly-read.js gathers last week's
-- numbers (Monday to Sunday), has Claude write a short read with two or three
-- moves for the week and saves it here. /outreach shows the latest one, and
-- the Monday run emails it to Angela. "Write it now" on /outreach adds another
-- row for the same week; the newest wins.
--
-- facts is exactly what Claude was given (numbers only). details holds the
-- names of new payers and cancellations, which are never sent to Claude.

create table if not exists weekly_reads (
  id uuid primary key default gen_random_uuid(),
  week_start date not null,
  created_at timestamptz not null default now(),
  label text not null,
  read jsonb not null,
  facts jsonb not null,
  details jsonb,
  warnings text[] not null default '{}',
  model text,
  input_tokens integer,
  output_tokens integer
);

create index if not exists weekly_reads_created_idx on weekly_reads(created_at desc);

-- No policies on purpose, the same as list_notes: only the service role (the
-- Monday job and the owner-only /outreach page) can read or write it.
alter table weekly_reads enable row level security;

-- ============================================================
-- VERIFY: should return weekly_reads, true
-- ============================================================
select tablename, rowsecurity from pg_tables where tablename = 'weekly_reads';
