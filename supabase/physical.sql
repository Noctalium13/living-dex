create table if not exists public.living_dex_physical (
 user_id uuid primary key references auth.users(id) on delete cascade,
 collection jsonb not null default '{}'::jsonb check (jsonb_typeof(collection) = 'object'),
 revision uuid not null default gen_random_uuid()
);
alter table public.living_dex_physical enable row level security;
drop policy if exists physical_owner on public.living_dex_physical;
create policy physical_owner on public.living_dex_physical for all to authenticated
 using (auth.uid() = user_id) with check (auth.uid() = user_id);
revoke all on public.living_dex_physical from anon;
grant select, insert, update on public.living_dex_physical to authenticated;

-- Enable realtime notifications for physical collections (safe to rerun).
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime' and not puballtables)
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'living_dex_physical') then
    alter publication supabase_realtime add table public.living_dex_physical;
  end if;
end $$;
