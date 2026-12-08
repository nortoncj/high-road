-- The /resources email gate saves leads with source 'resource' (someone grabbed a free tool,
-- checklist or download). Widen the check to allow it. Run once in the Supabase SQL editor. Safe to run again.
alter table public.leads drop constraint if exists leads_source_check;
alter table public.leads add constraint leads_source_check
  check (source in ('contact', 'book', 'home', 'resource')) not valid;
