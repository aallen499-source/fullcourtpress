-- RecruitGrid - list check drafts (2026-12-08)
--
-- Each morning the list check (lib/list-notes.js) looks at athletes whose
-- lists have stalled and has Claude draft a short personal note for the few
-- with the most worth saying. The drafts wait here until Angela sends or
-- skips them on /outreach. Nothing is sent automatically.
--
-- facts is exactly what Claude was given, kept so a note can always be
-- checked against what it was based on. The sent text itself is logged in
-- outreach_sends (kind 'list'), like every other outreach note.

create table if not exists list_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  status text not null default 'draft' check (status in ('draft', 'sent', 'skipped')),
  decided_at timestamptz,
  subject text not null,
  body text not null,
  facts jsonb not null,
  warnings text[] not null default '{}',
  model text,
  input_tokens integer,
  output_tokens integer
);

create index if not exists list_notes_user_idx on list_notes(user_id, created_at desc);
create index if not exists list_notes_status_idx on list_notes(status, created_at desc);

-- No policies on purpose, the same as outreach_sends: only the service role
-- (the morning job and the owner-only /outreach page) can read or write it.
alter table list_notes enable row level security;

-- ============================================================
-- VERIFY: should return list_notes, true
-- ============================================================
select tablename, rowsecurity from pg_tables where tablename = 'list_notes';
