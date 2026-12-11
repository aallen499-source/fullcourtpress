-- High school coach gets its own My Info field (Dec 10 2026). Until now
-- there was only club_coach, so families typed both coaches into the club
-- boxes. Private like club_coach: public_profiles does not include it.
alter table profiles add column if not exists hs_coach text;
