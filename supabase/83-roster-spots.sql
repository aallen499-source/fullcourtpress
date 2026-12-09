-- RecruitGrid - A school you've written to keeps its spot (2026-12-09)
--
-- The Free plan holds 10 schools. Until now the count was "schools on the
-- list right now", so a family could email a coach, remove the school and
-- add the next one, forever. Angela spotted it on Dec 9.
--
-- The rule now: removing a school you never contacted frees its spot (a
-- wrong school or a misclick costs nothing). Removing a school you emailed,
-- sent a questionnaire to or heard back from keeps the spot used. Adding
-- that same school back just takes its old spot again.
--
-- roster_spent holds one row per removed-after-contact school. A trigger on
-- coaches writes it, so every way of deleting a school is covered. The
-- insert policy from supabase/21 now counts it. Paid plans, gifts and the
-- owner pass fcp_is_paid_or_trial() first and are never limited. Nothing
-- removed before today counts.
--
-- Keep 10 in sync with FREE_COACH_LIMIT in app/app/page.jsx and lib/outreach.js.

create table if not exists roster_spent (
  user_id uuid not null references profiles(id) on delete cascade,
  school_key text not null,
  school text,
  removed_at timestamptz not null default now(),
  primary key (user_id, school_key)
);

alter table roster_spent enable row level security;

-- The family can read its own rows (the app shows the count). Only the
-- trigger writes them, so there is no insert, update or delete policy.
drop policy if exists "own roster spent select" on roster_spent;
create policy "own roster spent select" on roster_spent
  for select using (auth.uid() = user_id);

create or replace function fcp_school_key(s text)
returns text
language sql
immutable
as $$
  select lower(btrim(coalesce(s, '')));
$$;

create or replace function fcp_record_roster_spent()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- A deeper trigger level means the delete came from a cascade (an
  -- account being deleted), not from someone removing a school.
  if pg_trigger_depth() > 1 then
    return old;
  end if;
  if fcp_school_key(old.school) = '' then
    return old;
  end if;
  if coalesce(old.status, 'not_contacted') <> 'not_contacted'
     or old.last_emailed_at is not null
     or old.questionnaire_submitted_at is not null then
    begin
      insert into roster_spent (user_id, school_key, school)
      values (old.user_id, fcp_school_key(old.school), old.school)
      on conflict (user_id, school_key) do nothing;
    exception when foreign_key_violation then
      null; -- never let this block a delete
    end;
  end if;
  return old;
end;
$$;

drop trigger if exists coaches_record_spent on coaches;
create trigger coaches_record_spent
  after delete on coaches
  for each row execute function fcp_record_roster_spent();

-- Spots used if a school called p_school were added now: the schools on the
-- list, plus removed-after-contact schools that are not back on the list and
-- are not the one being added.
create or replace function fcp_roster_spots_used(p_school text)
returns integer
language sql
security definer
set search_path = public
stable
as $$
  select
    (select count(*) from coaches where user_id = auth.uid())::int
    + (select count(*) from roster_spent s
        where s.user_id = auth.uid()
          and s.school_key <> fcp_school_key(p_school)
          and not exists (
            select 1 from coaches c
            where c.user_id = s.user_id and fcp_school_key(c.school) = s.school_key
          ))::int;
$$;

drop policy if exists "own coaches insert" on coaches;
create policy "own coaches insert" on coaches
  for insert with check (
    auth.uid() = user_id
    and (fcp_is_paid_or_trial() or fcp_roster_spots_used(school) < 10)
  );

-- ============================================================
-- VERIFY: should return one row each
-- roster_spent | true
-- coaches_record_spent
-- own coaches insert
-- ============================================================
select tablename, rowsecurity from pg_tables where tablename = 'roster_spent';
select tgname from pg_trigger where tgname = 'coaches_record_spent';
select policyname from pg_policies where tablename = 'coaches' and policyname = 'own coaches insert';
