-- A member may put their own photo on their card. Files are private: only members can see them.
alter table public.members add column photo text
  check (photo is null or photo ~ ('^' || id::text || '/[0-9a-f-]{36}\.jpg$'));
grant update (photo) on public.members to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('faces', 'faces', false, 524288, array['image/jpeg']) on conflict (id) do nothing;

create policy faces_read on storage.objects for select to authenticated
  using (bucket_id = 'faces' and (select private.is_member()));
create policy faces_add on storage.objects for insert to authenticated
  with check (bucket_id = 'faces' and split_part(name, '/', 1) = (select private.me())::text);
create policy faces_drop on storage.objects for delete to authenticated
  using (bucket_id = 'faces' and (split_part(name, '/', 1) = (select private.me())::text or (select private.is_admin())));
