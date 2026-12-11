-- 88: tell athletes when an email to a coach bounces (2026-12-11).
--
-- Jamario's follow-up to an Arizona Western coach bounced on Dec 10: the coach
-- had left and his address was shut off. Resend knew; nobody told Jamario.
-- Resend now calls /api/resend-webhook on every hard bounce. The route finds
-- the send in coach_sends by its Resend id, marks the send and the coach, and
-- emails the athlete.

alter table coaches add column if not exists email_bounced_at timestamptz;
alter table coach_sends add column if not exists bounced_at timestamptz;
alter table coach_sends add column if not exists bounce_note text;

-- A new address for the coach clears the warning on its own. Plain quotes,
-- not $$: pasted from chat, $$ was mangled into a syntax error (Dec 11).
create or replace function clear_coach_email_bounce() returns trigger
language plpgsql as '
begin
  if new.email is distinct from old.email then
    new.email_bounced_at := null;
  end if;
  return new;
end;
';

drop trigger if exists coaches_clear_email_bounce on coaches;
create trigger coaches_clear_email_bounce
  before update of email on coaches
  for each row execute function clear_coach_email_bounce();

-- VERIFY: should return 3 rows
select table_name, column_name from information_schema.columns
where (table_name = 'coaches' and column_name = 'email_bounced_at')
   or (table_name = 'coach_sends' and column_name in ('bounced_at', 'bounce_note'));
