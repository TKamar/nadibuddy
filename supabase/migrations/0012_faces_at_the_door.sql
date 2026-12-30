-- The join screen shows the deck, photos included, to whoever holds the invite code.
create function private.invited() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.party_secrets
    where invite_code = nullif(current_setting('request.headers', true), '')::jsonb ->> 'x-invite')
$$;
revoke execute on function private.invited() from public;
grant usage on schema private to anon;
grant execute on function private.invited() to anon, authenticated;

create policy faces_read_invited on storage.objects for select to anon, authenticated
  using (bucket_id = 'faces' and (select private.invited()));

create function public.list_deck(p_invite_code text)
returns table (id uuid, display_name text, color text, accessory text, photo text)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_invite(p_invite_code);
  return query select m.id, m.display_name, m.color, m.accessory, m.photo from public.members m order by md5(m.id::text);
end $$;
revoke execute on function public.list_deck(text) from public;
grant execute on function public.list_deck(text) to anon, authenticated;
