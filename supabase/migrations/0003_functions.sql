-- Everything the client may call. Errors are short codes that the client turns into Hebrew.
create function private.require_member() returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare v uuid := private.me();
begin
  if v is null then raise exception 'not_a_member' using errcode = 'P0001'; end if;
  return v;
end $$;

create function private.require_invite(p_code text) returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from private.party_secrets where invite_code = p_code) then
    raise exception 'bad_invite' using errcode = 'P0001';
  end if;
end $$;

create function private.fail(p_code text) returns void
language plpgsql immutable set search_path = '' as $$
begin raise exception '%', p_code using errcode = 'P0001'; end $$;

----------------------------------------------------------------------------- identity
create function public.list_cards(p_invite_code text)
returns table (id uuid, display_name text, color text, accessory text)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_invite(p_invite_code);
  return query select m.id, m.display_name, m.color, m.accessory from public.members m order by md5(m.id::text);
end $$;

create function public.join_party(p_invite_code text, p_display_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_name text := public.clean_name(p_display_name); v_id uuid := private.me();
begin
  if auth.uid() is null then perform private.fail('no_session'); end if;
  perform private.require_invite(p_invite_code);
  if v_id is not null then return v_id; end if;
  if char_length(v_name) not between 1 and 40 then perform private.fail('bad_name'); end if;
  if lower(v_name) in ('נדב nadibuddy', 'nadibuddy') then perform private.fail('groom_name'); end if;
  insert into public.members (display_name) values (v_name) on conflict (name_key) do nothing returning id into v_id;
  if v_id is null then perform private.fail('name_taken'); end if;
  insert into public.member_devices (user_id, member_id) values (auth.uid(), v_id);
  return v_id;
end $$;

create function public.claim_member(p_invite_code text, p_member_id uuid default null, p_admin_code text default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid := p_member_id; v_code_ok boolean := false;
begin
  if auth.uid() is null then perform private.fail('no_session'); end if;
  perform private.require_invite(p_invite_code);
  if p_admin_code is not null then
    v_code_ok := exists (select 1 from private.party_secrets
      where admin_code_hash = encode(sha256(convert_to(p_admin_code, 'UTF8')), 'hex'));
    if not v_code_ok then perform private.fail('bad_invite'); end if;
    select member_id into v_id from private.admins limit 1;
  end if;
  if v_id is null or not exists (select 1 from public.members where id = v_id) then perform private.fail('no_such_member'); end if;
  if not v_code_ok and exists (select 1 from private.admins where member_id = v_id) then perform private.fail('already_connected'); end if;
  insert into public.member_devices (user_id, member_id) values (auth.uid(), v_id)
    on conflict (user_id) do update set member_id = excluded.member_id;
  return v_id;
end $$;

create function public.whoami() returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when private.me() is null then null
    else jsonb_build_object('member_id', private.me(), 'is_admin', private.is_admin()) end
$$;

create function public.get_invite_code() returns text
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_member();
  return (select invite_code from private.party_secrets);
end $$;

-- Daily keep-alive. Touches the database and reveals nothing.
create function public.ping() returns boolean
language sql stable security definer set search_path = '' as $$ select count(*) >= 0 from public.party $$;

create function public.remove_member(p_member_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then perform private.fail('not_allowed'); end if;
  if exists (select 1 from private.admins where member_id = p_member_id) then perform private.fail('not_allowed'); end if;
  perform 1 from public.party for update;
  perform private.drop_ride((select id from public.rides where driver_id = p_member_id));
  begin
    delete from public.members where id = p_member_id;
  exception when foreign_key_violation then perform private.fail('has_money');
  end;
end $$;

----------------------------------------------------------------------------- money
create function public.save_expense(p_id uuid, p_title text, p_amount_agorot bigint, p_payer_id uuid,
  p_split_mode public.split_mode, p_participant_ids uuid[] default '{}') returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := private.require_member(); v_author uuid;
begin
  if p_split_mode = 'custom' and coalesce(cardinality(p_participant_ids), 0) = 0 then perform private.fail('no_participants'); end if;
  -- The client picks the id, so a retry lands on the same row instead of charging everyone twice.
  insert into public.expenses (id, title, amount_agorot, payer_id, split_mode, created_by)
    values (p_id, btrim(p_title), p_amount_agorot, p_payer_id, p_split_mode, v_me) on conflict (id) do nothing;
  select created_by into v_author from public.expenses where id = p_id for update;
  if v_author <> v_me and not private.is_admin() then perform private.fail('not_allowed'); end if;
  update public.expenses set title = btrim(p_title), amount_agorot = p_amount_agorot, payer_id = p_payer_id, split_mode = p_split_mode where id = p_id;
  delete from public.expense_participants where expense_id = p_id;
  if p_split_mode = 'custom' then
    insert into public.expense_participants (expense_id, member_id) select p_id, x from (select distinct unnest(p_participant_ids) as x) s;
  end if;
end $$;

create function public.delete_expense(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := private.require_member(); v_author uuid;
begin
  select created_by into v_author from public.expenses where id = p_id for update;
  if v_author is null then return; end if;
  if v_author <> v_me and not private.is_admin() then perform private.fail('not_allowed'); end if;
  delete from public.expenses where id = p_id;
end $$;

----------------------------------------------------------------------------- rides
-- Every function locks the party row first and then the ride, so seat checks are serialised and cannot deadlock.
create function private.people_in(p_ride_id uuid) returns int
language sql stable security definer set search_path = '' as $$
  select (select count(*) from public.ride_passengers where ride_id = p_ride_id)::int
       + (select count(*) from public.party where groom_ride_id = p_ride_id)::int
$$;

-- The caller's own ride, or any ride for someone with extra controls. Locks it.
create function private.lock_ride(p_ride_id uuid) returns public.rides
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := private.require_member(); r public.rides;
begin
  perform 1 from public.party for update;
  select * into r from public.rides where (p_ride_id is null and driver_id = v_me) or id = p_ride_id for update;
  if r.id is null then perform private.fail('no_ride'); end if;
  if r.driver_id <> v_me and not private.is_admin() then perform private.fail('not_allowed'); end if;
  return r;
end $$;

create function private.drop_ride(p_ride_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.ride_notices (member_id, driver_name)
    select p.member_id, m.display_name from public.ride_passengers p
      join public.rides r on r.id = p.ride_id join public.members m on m.id = r.driver_id
      where p.ride_id = p_ride_id
    on conflict (member_id) do update set driver_name = excluded.driver_name, created_at = now();
  delete from public.rides where id = p_ride_id;
end $$;

create function public.create_ride(p_departure text default '', p_departs_at text default '', p_note text default '',
  p_seats int default 4, p_confirm_move boolean default false) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := private.require_member(); v_id uuid;
begin
  perform 1 from public.party for update;
  select id into v_id from public.rides where driver_id = v_me;
  if v_id is not null then return v_id; end if;
  if p_seats is null or p_seats not between 1 and 4 then perform private.fail('bad_seats'); end if;
  if exists (select 1 from public.ride_passengers where member_id = v_me) then
    if not p_confirm_move then perform private.fail('confirm_move'); end if;
    delete from public.ride_passengers where member_id = v_me;
  end if;
  delete from public.ride_notices where member_id = v_me;
  insert into public.rides (driver_id, departure, departs_at, note, seats)
    values (v_me, btrim(p_departure), btrim(p_departs_at), btrim(p_note), p_seats) returning id into v_id;
  return v_id;
end $$;

create function public.update_ride(p_departure text, p_departs_at text, p_note text, p_seats int, p_ride_id uuid default null) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.rides := private.lock_ride(p_ride_id);
begin
  if p_seats is null or p_seats not between 1 and 4 then perform private.fail('bad_seats'); end if;
  if p_seats < private.people_in(r.id) then perform private.fail('seats_taken'); end if;
  update public.rides set departure = btrim(p_departure), departs_at = btrim(p_departs_at), note = btrim(p_note), seats = p_seats where id = r.id;
end $$;

create function public.cancel_ride(p_ride_id uuid default null) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.rides := private.lock_ride(p_ride_id);
begin perform private.drop_ride(r.id); end $$;

create function public.join_ride(p_ride_id uuid, p_confirm_move boolean default false) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := private.require_member(); r public.rides; v_current uuid;
begin
  perform 1 from public.party for update;
  select * into r from public.rides where id = p_ride_id for update;
  if r.id is null then perform private.fail('no_ride'); end if;
  if exists (select 1 from public.rides where driver_id = v_me) then perform private.fail('driver_cannot_ride'); end if;
  select ride_id into v_current from public.ride_passengers where member_id = v_me;
  if v_current = p_ride_id then return; end if;
  if private.people_in(p_ride_id) >= r.seats then perform private.fail('ride_full'); end if;
  if v_current is not null and not p_confirm_move then perform private.fail('confirm_move'); end if;
  insert into public.ride_passengers (member_id, ride_id) values (v_me, p_ride_id)
    on conflict (member_id) do update set ride_id = excluded.ride_id, created_at = now();
  delete from public.ride_notices where member_id = v_me;
end $$;

create function public.leave_ride() returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := private.require_member();
begin
  perform 1 from public.party for update;
  delete from public.ride_passengers where member_id = v_me;
end $$;

create function public.take_groom(p_confirm_handover boolean default false) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.rides := private.lock_ride(null); v_current uuid;
begin
  select groom_ride_id into v_current from public.party;
  if v_current = r.id then return; end if;
  if private.people_in(r.id) >= r.seats then perform private.fail('no_room_for_groom'); end if;
  if v_current is not null and not p_confirm_handover then perform private.fail('confirm_handover'); end if;
  update public.party set groom_ride_id = r.id where id = 1;
end $$;

create function public.release_groom(p_ride_id uuid default null) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.rides := private.lock_ride(p_ride_id);
begin update public.party set groom_ride_id = null where groom_ride_id = r.id; end $$;

----------------------------------------------------------------------------- grants
revoke execute on all functions in schema public from public, anon, authenticated;
revoke execute on all functions in schema private from public, anon, authenticated;
grant execute on function private.me(), private.is_member(), private.is_admin() to authenticated;
grant execute on function public.clean_name(text) to authenticated; -- used by the generated name_key column
grant execute on function public.ping(), public.list_cards(text) to anon, authenticated;
grant execute on function
  public.join_party(text, text), public.claim_member(text, uuid, text), public.whoami(), public.get_invite_code(), public.remove_member(uuid),
  public.save_expense(uuid, text, bigint, uuid, public.split_mode, uuid[]), public.delete_expense(uuid),
  public.create_ride(text, text, text, int, boolean), public.update_ride(text, text, text, int, uuid), public.cancel_ride(uuid),
  public.join_ride(uuid, boolean), public.leave_ride(), public.take_groom(boolean), public.release_groom(uuid)
to authenticated;
