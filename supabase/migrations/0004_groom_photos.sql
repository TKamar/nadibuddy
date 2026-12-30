-- Photos of the groom live in a private bucket, never in the repo. Members can look; only the extra controls can change them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('groom', 'groom', false, 1048576, array['image/webp', 'image/jpeg']) on conflict (id) do nothing;

create policy groom_photos_read on storage.objects for select to authenticated
  using (bucket_id = 'groom' and (select private.is_member()));
create policy groom_photos_add on storage.objects for insert to authenticated
  with check (bucket_id = 'groom' and (select private.is_admin()));
create policy groom_photos_drop on storage.objects for delete to authenticated
  using (bucket_id = 'groom' and (select private.is_admin()));
