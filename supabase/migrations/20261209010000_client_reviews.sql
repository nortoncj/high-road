-- WebTech Ninjas: review texting FOR clients' businesses.
-- The owner texts commands ("new John Smith 7275551234", "review John", "stats") to a Twilio number,
-- and their customers get a review request from that business.
-- Run after 20261209000000_review_requests.sql. Safe to run more than once.

-- One row per client business that has review texting turned on.
create table if not exists public.review_businesses (
  id            uuid primary key default gen_random_uuid(),
  client_id     uuid not null unique references public.clients (id) on delete cascade,
  display_name  text not null,                       -- what customers see: "ABC Plumbing"
  review_url    text not null,                       -- their g.page/r/.../review link
  owner_phones  text[] not null default '{}',        -- E.164 numbers allowed to text commands
  sms_number    text,                                -- their own Twilio number (E.164). Null = the shared one.
  active        boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists review_businesses_owner_phones_idx on public.review_businesses using gin (owner_phones);

drop trigger if exists review_businesses_touch on public.review_businesses;
create trigger review_businesses_touch before update on public.review_businesses
  for each row execute function public.touch_updated_at();

-- The business's customers, added by text.
create table if not exists public.review_customers (
  id            uuid primary key default gen_random_uuid(),
  business_id   uuid not null references public.review_businesses (id) on delete cascade,
  first_name    text not null,
  last_name     text,
  phone         text not null,                       -- E.164
  opted_out_at  timestamptz,                         -- replied STOP to this business
  created_at    timestamptz not null default now(),
  unique (business_id, phone)
);
create index if not exists review_customers_name_idx on public.review_customers (business_id, lower(first_name), lower(last_name));

-- Every review text sent to a customer. token = the /r/<token> link.
create table if not exists public.customer_review_requests (
  id           uuid primary key default gen_random_uuid(),
  business_id  uuid not null references public.review_businesses (id) on delete cascade,
  customer_id  uuid not null references public.review_customers (id) on delete cascade,
  token        text not null unique,
  status       text not null default 'sent' check (status in ('sent', 'clicked', 'failed')),
  last_error   text,
  sent_at      timestamptz not null default now(),
  clicked_at   timestamptz
);
create index if not exists customer_review_requests_business_idx on public.customer_review_requests (business_id, sent_at desc);
create index if not exists customer_review_requests_customer_idx on public.customer_review_requests (customer_id, sent_at desc);

-- "review John" matched two Johns: the list we texted back, so "review 1" knows who 1 is.
create table if not exists public.review_pending_picks (
  owner_phone   text not null,
  business_id   uuid not null references public.review_businesses (id) on delete cascade,
  customer_ids  uuid[] not null,
  expires_at    timestamptz not null,
  primary key (owner_phone, business_id)
);

-- Admin-only. The SMS webhook uses the service role after checking Twilio's signature.
do $$
declare t text;
begin
  foreach t in array array['review_businesses', 'review_customers', 'customer_review_requests', 'review_pending_picks'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "admins manage %s" on public.%I', t, t);
    execute format(
      'create policy "admins manage %s" on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',
      t, t
    );
  end loop;
end $$;
