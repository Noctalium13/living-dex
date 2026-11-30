begin;
create table if not exists public.living_dex_tcg (
 user_id uuid not null references auth.users(id) on delete cascade,
 module text not null check (module in ('physical','live')),
 collection jsonb not null default '{}'::jsonb check (jsonb_typeof(collection)='object'),
 revision uuid not null default gen_random_uuid(),
 primary key(user_id,module)
);
alter table public.living_dex_tcg enable row level security;
revoke all on public.living_dex_tcg from anon, authenticated;
grant select,insert,update on public.living_dex_tcg to authenticated;
drop policy if exists tcg_read on public.living_dex_tcg;
create policy tcg_read on public.living_dex_tcg for select to authenticated using ((select auth.uid())=user_id);
drop policy if exists tcg_insert on public.living_dex_tcg;
create policy tcg_insert on public.living_dex_tcg for insert to authenticated with check ((select auth.uid())=user_id);
drop policy if exists tcg_update on public.living_dex_tcg;
create policy tcg_update on public.living_dex_tcg for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
commit;
