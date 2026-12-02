-- Apply only after creating both PRIVATE buckets via Storage API/dashboard.
-- No changes to collection tables. Run as administrator.
begin;
do $$
begin
  if (select count(*) from storage.buckets where id in ('pokespheria-originals','pokespheria-optimized') and public = false) <> 2 then
    raise exception 'Both private buckets must exist before applying policies';
  end if;
end $$;
-- Restrictive guard prevents other permissive policies from widening access.
drop policy if exists ps_archive_read_guard on storage.objects;
create policy ps_archive_read_guard on storage.objects as restrictive for select to public
using (bucket_id not in ('pokespheria-originals','pokespheria-optimized') or
       (auth.uid() is not null and (storage.foldername(name))[1] = auth.uid()::text));
drop policy if exists ps_archive_owner_read on storage.objects;
create policy ps_archive_owner_read on storage.objects for select to authenticated
using (bucket_id in ('pokespheria-originals','pokespheria-optimized')
       and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists ps_archive_insert_guard on storage.objects;
create policy ps_archive_insert_guard on storage.objects as restrictive for insert to public
with check (bucket_id not in ('pokespheria-originals','pokespheria-optimized'));
drop policy if exists ps_archive_update_guard on storage.objects;
create policy ps_archive_update_guard on storage.objects as restrictive for update to public
using (bucket_id not in ('pokespheria-originals','pokespheria-optimized'))
with check (bucket_id not in ('pokespheria-originals','pokespheria-optimized'));
drop policy if exists ps_archive_delete_guard on storage.objects;
create policy ps_archive_delete_guard on storage.objects as restrictive for delete to public
using (bucket_id not in ('pokespheria-originals','pokespheria-optimized'));
commit;
