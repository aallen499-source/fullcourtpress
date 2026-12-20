-- RecruitGrid - School / club plan (2026-12-20)
--
-- For a school or club group bigger than the $360 Team plan: a full year,
-- more than 12 athletes, any mix of sports, and (optionally) a director who
-- sees every sport team in the school. Angela sets each one up by hand
-- after the school pays (scripts/school-plan.mjs); nothing here is for sale
-- on the site.
--
-- 1. school_orgs: one row per school or club ("Sample High School"), with
--    the director who sees all its teams (counts only, never athletes'
--    schools or coaches).
-- 2. school_plans: one row per coach on a school plan, with how many
--    athletes their team holds (12 unless the school paid for more) and
--    which school it belongs to.
-- 3. join_team() now uses that limit instead of a fixed 12. Coaches with no
--    school_plans row (every Team / Club coach) keep 12.
--
-- Only the service role writes these tables. A coach can read their own
-- school_plans row so the app can show "8 of 15 athletes".
--
-- Safe to run more than once.

create table if not exists school_orgs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  director_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists school_plans (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  max_athletes int not null default 12 check (max_athletes between 1 and 200),
  org_id uuid references school_orgs(id) on delete set null,
  starts_on date,
  note text,
  updated_at timestamptz not null default now()
);

alter table school_orgs enable row level security;
alter table school_plans enable row level security;

drop policy if exists "coach reads own school plan" on school_plans;
create policy "coach reads own school plan" on school_plans
  for select using (auth.uid() = owner_id);

drop policy if exists "director reads own school" on school_orgs;
create policy "director reads own school" on school_orgs
  for select using (auth.uid() = director_id);

create or replace function join_team(invite_code_input text)
returns table(team_id uuid, team_name text)
language plpgsql
security definer
set search_path = public
as $fn$
declare
  target_team_id uuid;
  target_team_name text;
  target_owner uuid;
  member_count int;
  team_limit int;
begin
  select t.id, t.name, t.owner_id into target_team_id, target_team_name, target_owner
  from teams t where t.invite_code = upper(trim(invite_code_input));

  if target_team_id is null then
    raise exception 'That invite code doesn''t match a team. Check it with your coach.';
  end if;

  if not exists (
    select 1 from subscriptions s
    where s.user_id = target_owner
      and s.status = 'active'
      and s.plan ilike 'team%club%'
      and (s.current_period_end is null or s.current_period_end > now())
  ) then
    raise exception 'This team''s plan isn''t active right now. Ask your coach to renew it.';
  end if;

  select coalesce((select sp.max_athletes from school_plans sp where sp.owner_id = target_owner), 12)
  into team_limit;

  select count(*) into member_count
  from profiles p
  where p.team_id = target_team_id and p.id <> auth.uid();

  if member_count >= team_limit then
    raise exception 'This team already has % athletes, all the spots your coach has. Ask your coach about adding more.', team_limit;
  end if;

  update profiles set team_id = target_team_id where id = auth.uid();

  return query select target_team_id, target_team_name;
end;
$fn$;

-- ============================================================
-- VERIFY: should return two rows, school_orgs and school_plans, both with
-- row level security on (true)
-- ============================================================
select relname, relrowsecurity from pg_class where relname in ('school_orgs', 'school_plans') order by relname;
