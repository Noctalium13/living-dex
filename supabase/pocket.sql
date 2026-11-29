create table if not exists public.living_dex_pocket (
 user_id uuid primary key references auth.users(id) on delete cascade,
 collection jsonb not null default '{}'::jsonb check (jsonb_typeof(collection) = 'object'),
 revision uuid not null default gen_random_uuid()
);
alter table public.living_dex_pocket enable row level security;
drop policy if exists pocket_owner on public.living_dex_pocket;
create policy pocket_owner on public.living_dex_pocket for all to authenticated
 using (auth.uid() = user_id) with check (auth.uid() = user_id);
revoke all on public.living_dex_pocket from anon;
grant select, insert, update on public.living_dex_pocket to authenticated;

-- Enable realtime notifications for Pocket collections (safe to rerun).
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime' and not puballtables)
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'living_dex_pocket') then
    alter publication supabase_realtime add table public.living_dex_pocket;
  end if;
end $$;
