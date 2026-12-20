-- RecruitGrid - Coach platform for Team / Club plans (2026-12-19)
--
-- What a club coach gets on the Team tab (app/app/CoachTeam.jsx):
--   * a progress board with COUNTS ONLY, from athletes who turn on
--     "Share my progress with my coach" (profiles.team_share_progress).
--     The counts are worked out on the server (lib/team-progress.js) with
--     the service role; nothing here lets a coach read an athlete's coach
--     list, emails, notes or film.
--   * team updates: short notes the coach posts, shown on each athlete's
--     Today list (team_updates), with a "seen by" count (team_update_seen).
--   * a public team page for tournaments (/team/<slug>) listing only
--     athletes who published a profile AND turned on "Show me on the team
--     page" (profiles.team_showcase).
--   * a Sunday team email to the coach (teams.weekly_email).
--
-- Both athlete switches start OFF. Safe to run more than once.

alter table profiles add column if not exists team_share_progress boolean not null default false;
alter table profiles add column if not exists team_showcase boolean not null default false;

alter table teams add column if not exists slug text;
alter table teams add column if not exists weekly_email boolean not null default true;
alter table teams add column if not exists weekly_sent_at timestamptz;
create unique index if not exists teams_slug_key on teams (slug) where slug is not null;

create table if not exists team_updates (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 600),
  created_at timestamptz not null default now()
);
create index if not exists team_updates_team_idx on team_updates (team_id, created_at desc);
alter table team_updates enable row level security;

drop policy if exists "owner manages team updates" on team_updates;
create policy "owner manages team updates" on team_updates
  for all using (is_team_owner(team_id)) with check (is_team_owner(team_id));

drop policy if exists "members read team updates" on team_updates;
create policy "members read team updates" on team_updates
  for select using (team_id = my_team_id());

create table if not exists team_update_seen (
  update_id uuid not null references team_updates(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  seen_at timestamptz not null default now(),
  primary key (update_id, user_id)
);
alter table team_update_seen enable row level security;

-- An athlete records that they saw an update from their own team. The coach
-- reads the counts through the server, so there is no select policy here.
drop policy if exists "member marks update seen" on team_update_seen;
create policy "member marks update seen" on team_update_seen
  for insert with check (
    user_id = auth.uid()
    and exists (select 1 from team_updates u where u.id = update_id and u.team_id = my_team_id())
  );

-- ============================================================
-- VERIFY: should return team_update_seen and team_updates, both true
-- ============================================================
select tablename, rowsecurity from pg_tables where tablename in ('team_updates', 'team_update_seen') order by tablename;
