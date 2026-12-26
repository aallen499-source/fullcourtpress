-- When a partner who said yes was emailed their code from /outreach, and at
-- which address (added 2026-12-26). See lib/emails/partner-code.js.
alter table public.partner_leads add column if not exists code_sent_at timestamptz;
alter table public.partner_leads add column if not exists code_sent_to text;
