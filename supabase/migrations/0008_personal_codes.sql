-- Every card has a four-digit personal code. Opening a card on another device needs it.
create table private.member_pins (
  member_id uuid primary key references public.members on delete cascade,
  pin_hash text not null,
  fails int not null default 0,
  locked_until timestamptz
);
alter table private.member_pins enable row level security;
revoke all on private.member_pins from public, anon, authenticated;

create function private.hash_pin(p_member_id uuid, p_pin text) returns text
language sql immutable set search_path = '' as $$ select encode(sha256(convert_to(p_member_id::text || ':' || p_pin, 'UTF8')), 'hex') $$;

create function private.check_new_pin(p_pin text) returns void
language plpgsql immutable set search_path = '' as $$
begin
  if p_pin is null or p_pin !~ '^[0-9]{4}$' then perform private.fail('bad_pin'); end if;
  if p_pin ~ '^(.)\1{3}$' or p_pin in ('1234', '4321', '0123', '1212') then perform private.fail('weak_pin'); end if;
end $$;

create function public.join_with_pin(p_invite_code text, p_display_name text, p_pin text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid := private.me();
begin
  if v_id is not null then return v_id; end if;
  perform private.require_invite(p_invite_code);
  perform private.check_new_pin(p_pin);
  v_id := public.join_party(p_invite_code, p_display_name);
  insert into private.member_pins (member_id, pin_hash) values (v_id, private.hash_pin(v_id, p_pin));
  return v_id;
end $$;

-- Wrong guesses are answered, not raised: an exception would roll the counter back.
-- A card that cannot be opened this way answers exactly like a wrong code.
create function public.claim_with_pin(p_invite_code text, p_member_id uuid, p_pin text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v private.member_pins; v_fails int;
begin
  if auth.uid() is null then perform private.fail('no_session'); end if;
  perform private.require_invite(p_invite_code);
  if not exists (select 1 from public.members where id = p_member_id) then perform private.fail('no_such_member'); end if;
  insert into private.member_pins (member_id, pin_hash) values (p_member_id, 'none') on conflict do nothing;
  select * into v from private.member_pins where member_id = p_member_id for update;
  if v.locked_until > now() then
    return jsonb_build_object('error', 'pin_locked', 'minutes', ceil(extract(epoch from v.locked_until - now()) / 60)::int);
  end if;
  if v.pin_hash = private.hash_pin(p_member_id, p_pin) and not exists (select 1 from private.admins where member_id = p_member_id) then
    update private.member_pins set fails = 0, locked_until = null where member_id = p_member_id;
    insert into public.member_devices (user_id, member_id) values (auth.uid(), p_member_id)
      on conflict (user_id) do update set member_id = excluded.member_id;
    return jsonb_build_object('member_id', p_member_id);
  end if;
  v_fails := v.fails + 1;
  -- Every fifth miss locks the card: 10 minutes, then 20, 40 and so on, up to a day.
  update private.member_pins set fails = v_fails,
    locked_until = case when v_fails % 5 = 0 then now() + make_interval(mins => least(1440, 10 * 2 ^ least(v_fails / 5 - 1, 8))::int) end
    where member_id = p_member_id returning * into v;
  if v.locked_until is not null then
    return jsonb_build_object('error', 'pin_locked', 'minutes', ceil(extract(epoch from v.locked_until - now()) / 60)::int);
  end if;
  return jsonb_build_object('error', 'wrong_pin', 'left', 5 - v_fails % 5);
end $$;

-- Your own code, or a new one for a friend who forgot theirs.
create function public.set_pin(p_pin text, p_member_id uuid default null) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := private.require_member(); v_id uuid := coalesce(p_member_id, v_me);
begin
  if v_id <> v_me and not private.is_admin() then perform private.fail('not_allowed'); end if;
  if not exists (select 1 from public.members where id = v_id) then perform private.fail('no_such_member'); end if;
  perform private.check_new_pin(p_pin);
  insert into private.member_pins (member_id, pin_hash) values (v_id, private.hash_pin(v_id, p_pin))
    on conflict (member_id) do update set pin_hash = excluded.pin_hash, fails = 0, locked_until = null;
end $$;

-- The old ways in without a code are closed. claim_member now serves only the separate personal link.
create or replace function public.claim_member(p_invite_code text, p_member_id uuid default null, p_admin_code text default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if auth.uid() is null then perform private.fail('no_session'); end if;
  perform private.require_invite(p_invite_code);
  if p_admin_code is null or not exists (select 1 from private.party_secrets
      where admin_code_hash = encode(sha256(convert_to(p_admin_code, 'UTF8')), 'hex')) then perform private.fail('bad_invite'); end if;
  select member_id into v_id from private.admins limit 1;
  if v_id is null then perform private.fail('no_such_member'); end if;
  insert into public.member_devices (user_id, member_id) values (auth.uid(), v_id)
    on conflict (user_id) do update set member_id = excluded.member_id;
  return v_id;
end $$;
revoke execute on function public.join_party(text, text) from public, anon, authenticated;

revoke execute on function private.hash_pin(uuid, text), private.check_new_pin(text) from public, anon, authenticated;
revoke execute on function public.join_with_pin(text, text, text), public.claim_with_pin(text, uuid, text), public.set_pin(text, uuid) from public, anon;
grant execute on function public.join_with_pin(text, text, text), public.claim_with_pin(text, uuid, text), public.set_pin(text, uuid) to authenticated;
