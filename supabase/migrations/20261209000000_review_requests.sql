-- WebTech Ninjas admin: Google review requests (SMS + email) with one reminder.
-- Run after the projects migration. Safe to run more than once.

-- When the client said texts are OK. Null = email only. (TCPA: no consent, no texts.)
alter table public.clients add column if not exists sms_consent_at timestamptz;

create table if not exists public.review_requests (
  id               uuid primary key default gen_random_uuid(),
  client_id        uuid not null references public.clients (id) on delete cascade,
  project_id       uuid references public.projects (id) on delete set null,
  token            text not null unique,                 -- the /r/<token> link, made in the app
  status           text not null default 'sent' check (status in ('sent', 'clicked', 'failed')),
  sms_status       text,                                 -- sent | no_phone | no_consent | opted_out | failed | off
  email_status     text,                                 -- sent | no_email | failed | off
  last_error       text,
  sent_at          timestamptz,
  clicked_at       timestamptz,
  reminder_sent_at timestamptz,
  created_at       timestamptz not null default now()
);

-- One ask per project. Nobody wants grandma's web guy asking twice.
create unique index if not exists review_requests_project_key on public.review_requests (project_id) where project_id is not null;
create index if not exists review_requests_reminder_idx on public.review_requests (sent_at)
  where status = 'sent' and reminder_sent_at is null;

-- Numbers that texted STOP. Twilio blocks them too; this is so we stop trying and the admin shows it.
create table if not exists public.sms_opt_outs (
  phone      text primary key,                           -- E.164, +17275551234
  created_at timestamptz not null default now()
);

alter table public.review_requests enable row level security;
alter table public.sms_opt_outs enable row level security;

drop policy if exists "admins manage review_requests" on public.review_requests;
create policy "admins manage review_requests" on public.review_requests
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "admins manage sms_opt_outs" on public.sms_opt_outs;
create policy "admins manage sms_opt_outs" on public.sms_opt_outs
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
