-- 90: one email when a Free list reaches 10 coaches (2026-12-11).
-- free_limit_email_at marks it sent; /outreach "At the wall" skips anyone
-- who has it, and the email skips anyone Angela already wrote a wall note to.
alter table profiles add column if not exists free_limit_email_at timestamptz;

-- VERIFY: should return 1 row
select column_name from information_schema.columns
where table_name = 'profiles' and column_name = 'free_limit_email_at';
