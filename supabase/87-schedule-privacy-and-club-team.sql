-- 87-schedule-privacy-and-club-team.sql (Dec 10 2026)
--
-- Two choices for "Where to watch" on a published profile:
--   'cities' (default): date, event and place. Times, courts and notes stay
--                       private; the page offers "Email for game times".
--   'full':             also times, courts and notes (the old behaviour).
-- And an opt-in "show my club team" (team name only; the club and high school
-- coach fields never become public).
--
-- Hiding times in the page alone would not be private: athlete_events was
-- readable by anyone for a published profile, so the anon key could fetch
-- time_note straight from the API. Public reads now go through
-- public_athlete_events, which blanks time_note and note unless the athlete
-- picked 'full', and the anon policy on the table is dropped.
--
-- RUN THIS BEFORE THE CODE DEPLOYS.

alter table profiles add column if not exists schedule_detail text not null default 'cities';
alter table profiles drop constraint if exists profiles_schedule_detail_check;
alter table profiles add constraint profiles_schedule_detail_check
  check (schedule_detail in ('cities', 'full'));
alter table profiles add column if not exists show_club_team boolean not null default false;

-- Same columns and order as supabase/58, with two added at the end. If this
-- errors with "cannot change name of view column", the live view has drifted
-- from 58: stop and check before changing anything.
create or replace view public_profiles as
select
  id,
  public_slug,
  public_published,
  name,
  sport,
  grad_year,
  school,
  school_city,
  school_state,
  position,
  height,
  gpa,
  case when show_ncaa_publicly then ncaa_id end as ncaa_id,
  show_ncaa_publicly,
  avatar_url,
  bio,
  instagram,
  twitter,
  facebook,
  email,
  key_stats,
  stats,
  case when show_phone then phone end as phone,
  case when show_club_team then club_team end as club_team,
  schedule_detail
from profiles
where public_published = true;

revoke all on public_profiles from anon, authenticated;
grant select on public_profiles to anon, authenticated;

create or replace view public_athlete_events as
select
  e.id,
  e.user_id,
  e.date,
  e.end_date,
  e.kind,
  e.title,
  e.location,
  case when p.schedule_detail = 'full' then e.time_note end as time_note,
  case when p.schedule_detail = 'full' then e.note end as note
from athlete_events e
join public_profiles p on p.id = e.user_id;

revoke all on public_athlete_events from anon, authenticated;
grant select on public_athlete_events to anon, authenticated;

-- The athlete's own policy ("own events") stays, so the dashboard still reads
-- and edits every field.
drop policy if exists "published events readable" on athlete_events;

-- Expect: how many profiles chose each setting (all 'cities' at first).
select schedule_detail, count(*) from profiles group by schedule_detail;
