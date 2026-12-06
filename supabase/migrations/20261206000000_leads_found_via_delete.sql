-- Leads: "Found us via" (set by hand in the lead drawer) and deleting leads (spam, tests, duplicates).
-- Run once in the Supabase SQL editor. Safe to run again.

------------------------------------------------------------------------------------------------
-- 1. Where they found you: Google, a referral, Instagram... Free text, so "Other" can say anything.
--    Separate from `source`, which is the form they used (booked call, message, homepage form).
------------------------------------------------------------------------------------------------

alter table public.leads add column if not exists found_via text;
alter table public.leads drop constraint if exists leads_found_via_length;
alter table public.leads add constraint leads_found_via_length check (char_length(found_via) <= 80) not valid;

------------------------------------------------------------------------------------------------
-- 2. Admins can delete leads. Without this policy, RLS silently deletes nothing.
------------------------------------------------------------------------------------------------

grant delete on public.leads to authenticated;

drop policy if exists "admins delete leads" on public.leads;
create policy "admins delete leads" on public.leads
  for delete to authenticated
  using ((select public.is_admin()));

------------------------------------------------------------------------------------------------
-- 3. Tidy up after a delete. lead_events and clients.lead_id have no foreign key (lead ids may be
--    uuid or bigint), so nothing cascades on its own. Without this, the deleted lead's status
--    changes would linger in Recent activity and a client would point at a lead that's gone.
--    A client made from the lead stays; it just no longer links back.
------------------------------------------------------------------------------------------------

create or replace function public.cleanup_deleted_lead()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.lead_events where lead_id = old.id::text;
  update public.clients set lead_id = null where lead_id = old.id::text;
  return old;
end;
$$;

revoke all on function public.cleanup_deleted_lead() from public, anon, authenticated;

drop trigger if exists leads_cleanup_on_delete on public.leads;
create trigger leads_cleanup_on_delete
  after delete on public.leads
  for each row execute function public.cleanup_deleted_lead();
