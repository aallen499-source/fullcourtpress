-- 91-profile-upgrade.sql (Dec 19 2026)
--
-- Profile page upgrade. Everything here is optional and off by default, so a
-- profile nobody touches looks exactly as it did.
--
--   profiles.stats_context   "2025-26 Varsity", shown beside Season stats
--   profiles.phone_label     whose number it is: athlete, parent or coach
--   profiles.coach_refs      references: [{role, name, program, email, phone}]
--   profiles.show_coach_refs off by default. These are adults' contact details
--                            on a page families paste into social bios, so
--                            they go public only when the athlete ticks it.
--   film.is_pinned           one primary reel, shown first (one per athlete)
--   film.category            'highlight' or 'full_game'
--   film.season, film.jersey_number
--   user_camps.show_on_profile  a saved camp listed under "Where to watch"
--
-- Weight was already stored and editable; it is now on the public view.
-- The old free-text hs_coach and club_coach fields stay private.
--
-- Additive only: the code live before this deploy keeps working with it in
-- place. RUN THIS BEFORE THE CODE DEPLOYS.

alter table profiles add column if not exists stats_context text;
alter table profiles add column if not exists phone_label text;
alter table profiles drop constraint if exists profiles_phone_label_check;
alter table profiles add constraint profiles_phone_label_check
  check (phone_label is null or phone_label in ('athlete', 'parent', 'coach'));
alter table profiles add column if not exists coach_refs jsonb not null default '[]'::jsonb;
alter table profiles add column if not exists show_coach_refs boolean not null default false;

alter table film add column if not exists is_pinned boolean not null default false;
alter table film add column if not exists category text;
alter table film drop constraint if exists film_category_check;
alter table film add constraint film_category_check
  check (category is null or category in ('highlight', 'full_game'));
alter table film add column if not exists season text;
alter table film add column if not exists jersey_number text;
-- One pinned reel per athlete. The app unpins the others first.
create unique index if not exists film_one_pinned_per_user on film (user_id) where is_pinned;

alter table user_camps add column if not exists show_on_profile boolean not null default false;

-- Same columns and order as supabase/87, with new ones added at the end. If
-- this errors with "cannot change name of view column", the live view has
-- drifted from 87: stop and check before changing anything.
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
  schedule_detail,
  weight,
  stats_context,
  case when show_phone then phone_label end as phone_label,
  case when show_coach_refs then coach_refs else '[]'::jsonb end as coach_refs
from profiles
where public_published = true;

revoke all on public_profiles from anon, authenticated;
grant select on public_profiles to anon, authenticated;

-- Saved camps the athlete chose to list. Name, date and place only: notes,
-- recaps, links and which coaches they hope to meet stay private. Only camps
-- with a real date, since "dates" on user_camps is free text.
create or replace view public_athlete_camps as
select
  c.id,
  c.user_id,
  c.name,
  c.camp_date,
  c.location
from user_camps c
join public_profiles p on p.id = c.user_id
where c.show_on_profile and c.camp_date is not null;

revoke all on public_athlete_camps from anon, authenticated;
grant select on public_athlete_camps to anon, authenticated;

-- Expect: 0 for each until athletes start using them.
select
  (select count(*) from profiles where show_coach_refs) as refs_shown,
  (select count(*) from film where is_pinned) as pinned,
  (select count(*) from user_camps where show_on_profile) as camps_shown;
