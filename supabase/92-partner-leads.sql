-- Partner finder (added 2026-12-19): adults who already work with high school
-- athletes (club teams, trainers, sports photographers), found once a week
-- from their own public websites, with a drafted note Angela reads and sends
-- herself from /outreach. See lib/partner-finder.js.
--
-- Business contact details only. Never parents, athletes or personal social
-- accounts. Service role only: no policies, so the browser can't read it.

create table if not exists public.partner_leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  state text not null,
  kind text not null check (kind in ('club', 'trainer', 'photographer')),
  name text not null,
  city text,
  sports text,
  website text not null,
  domain text not null unique,
  contact_url text,
  email text,
  email_confirmed boolean not null default false,
  why text,
  found_on text,
  suggested_code text,
  note_subject text,
  note_body text,
  status text not null default 'new'
    check (status in ('new', 'sent', 'yes', 'no', 'not_fit', 'no_reply')),
  sent_at timestamptz,
  followed_up_at timestamptz,
  decided_at timestamptz,
  promo_code text,
  run_id uuid,
  usage jsonb
);

create index if not exists partner_leads_status_idx on public.partner_leads (status, created_at desc);

alter table public.partner_leads enable row level security;

-- Which states and kinds the weekly search covers. One row.
create table if not exists public.partner_finder_settings (
  id int primary key default 1 check (id = 1),
  states text[] not null default '{NV}',
  kinds text[] not null default '{club,trainer,photographer}',
  updated_at timestamptz not null default now(),
  last_run_at timestamptz,
  last_run jsonb
);

insert into public.partner_finder_settings (id) values (1) on conflict (id) do nothing;

alter table public.partner_finder_settings enable row level security;
