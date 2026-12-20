-- RecruitGrid - Team / Club plan fixes (2026-12-19)
--
-- Found while testing the team flow before a club signs up:
--
-- 1. Only a paid Team/Club Pass that hasn't ended can create a team. Before
--    this, any plan with "team" in its name counted, and athletes who join a
--    team get a plan named "Team Member", so any team athlete could start a
--    team of their own and hand out more free access.
-- 2. join_team() holds a team to 12 athletes (the plan says up to 12) and
--    only lets athletes join while the coach's Team/Club Pass is active.
--    The messages it raises are shown to the athlete as written.
--
-- Safe to run more than once. No team exists yet, so nothing is affected.

drop policy if exists "team plan can create team" on teams;
create policy "team plan can create team" on teams
  for insert with check (
    auth.uid() = owner_id
    and exists (
      select 1 from subscriptions
      where user_id = auth.uid()
        and status = 'active'
        and plan ilike 'team%club%'
        and (current_period_end is null or current_period_end > now())
    )
  );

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

  select count(*) into member_count
  from profiles p
  where p.team_id = target_team_id and p.id <> auth.uid();

  if member_count >= 12 then
    raise exception 'This team already has 12 athletes, the most the Team plan holds.';
  end if;

  update profiles set team_id = target_team_id where id = auth.uid();

  return query select target_team_id, target_team_name;
end;
$fn$;

-- ============================================================
-- VERIFY: should return one row, "team plan can create team", INSERT
-- ============================================================
select policyname, cmd from pg_policies where tablename = 'teams' and policyname = 'team plan can create team';
