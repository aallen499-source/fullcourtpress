-- 89: "make the most of your plan" email, a week after someone pays (2026-12-11).
--
-- paid_started_at is set by the Stripe webhook on checkout.session.completed.
-- Existing payers stay null, so nobody who paid months ago gets a "you've had
-- your plan for a week" email. plan_tips_sent_at makes it once per purchase
-- (a new purchase clears it).
alter table profiles add column if not exists paid_started_at timestamptz;
alter table profiles add column if not exists plan_tips_sent_at timestamptz;

-- VERIFY: should return 2 rows
select column_name from information_schema.columns
where table_name = 'profiles' and column_name in ('paid_started_at', 'plan_tips_sent_at');
