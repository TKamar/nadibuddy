-- Seats somebody in a car, or takes them out (null ride). Same locks and seat rules as joining yourself.
create function public.seat_member(p_member_id uuid, p_ride_id uuid default null) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.rides;
begin
  if not private.is_admin() then perform private.fail('not_allowed'); end if;
  perform 1 from public.party for update;
  if p_ride_id is null then delete from public.ride_passengers where member_id = p_member_id; return; end if;
  select * into r from public.rides where id = p_ride_id for update;
  if r.id is null then perform private.fail('no_ride'); end if;
  if not exists (select 1 from public.members where id = p_member_id) then perform private.fail('no_such_member'); end if;
  if exists (select 1 from public.rides where driver_id = p_member_id) then perform private.fail('driver_cannot_ride'); end if;
  if exists (select 1 from public.ride_passengers where member_id = p_member_id and ride_id = p_ride_id) then return; end if;
  if private.people_in(p_ride_id) >= r.seats then perform private.fail('ride_full'); end if;
  insert into public.ride_passengers (member_id, ride_id) values (p_member_id, p_ride_id)
    on conflict (member_id) do update set ride_id = excluded.ride_id, created_at = now();
  delete from public.ride_notices where member_id = p_member_id;
end $$;

-- Puts the groom in any car. Drivers keep using take_groom for their own.
create function public.crown_ride(p_ride_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.rides;
begin
  if not private.is_admin() then perform private.fail('not_allowed'); end if;
  if p_ride_id is null then perform private.fail('no_ride'); end if;
  r := private.lock_ride(p_ride_id);
  if exists (select 1 from public.party where groom_ride_id = r.id) then return; end if;
  if private.people_in(r.id) >= r.seats then perform private.fail('no_room_for_groom'); end if;
  update public.party set groom_ride_id = r.id where id = 1;
end $$;

revoke execute on function public.seat_member(uuid, uuid), public.crown_ride(uuid) from public, anon;
grant execute on function public.seat_member(uuid, uuid), public.crown_ride(uuid) to authenticated;

alter policy faces_add on storage.objects
  with check (bucket_id = 'faces' and (split_part(name, '/', 1) = (select private.me())::text or (select private.is_admin())));
