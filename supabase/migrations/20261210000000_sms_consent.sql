-- WebTech Ninjas: record HOW someone agreed to texts, not just when. Carriers (A2P 10DLC) and the TCPA
-- both care about proof of opt-in. Run after 20261209010000_client_reviews.sql. Safe to run more than once.
--
-- Sources:
--   verbal          said OK in person or on a call (you ticked the box in admin)
--   text            said OK by text
--   email           said OK by email
--   web_form        ticked the box on the website contact form
--   owner_confirmed a business owner confirmed by text that their customer said OK

-- Your own clients. sms_consent_at already exists (20261209000000_review_requests.sql).
alter table public.clients add column if not exists sms_consent_source text;

-- Website leads: ticked "OK to text me" on the contact form.
alter table public.leads add column if not exists sms_consent_at timestamptz;
-- The exact checkbox wording they saw, so the proof survives later copy edits.
alter table public.leads add column if not exists sms_consent_text text;

-- Customers of businesses using the review tool. Null = never confirmed, so the tool won't text them.
alter table public.review_customers add column if not exists sms_consent_at timestamptz;
alter table public.review_customers add column if not exists sms_consent_source text;

-- "Did John say it's OK to text?" The customer a bare "yes" from the owner confirms. One per owner per business.
create table if not exists public.review_pending_consent (
  owner_phone  text not null,
  business_id  uuid not null references public.review_businesses (id) on delete cascade,
  customer_id  uuid not null references public.review_customers (id) on delete cascade,
  expires_at   timestamptz not null,
  primary key (owner_phone, business_id)
);
alter table public.review_pending_consent enable row level security;
drop policy if exists "admins manage review_pending_consent" on public.review_pending_consent;
create policy "admins manage review_pending_consent" on public.review_pending_consent for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
