-- Every card opens with its personal code, once its owner has chosen one.
-- Wrong guesses are answered, not raised: an exception would roll the counter back.
-- A card without a code yet answers exactly like a wrong code.
create or replace function public.claim_with_pin(p_invite_code text, p_member_id uuid, p_pin text) returns jsonb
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
  if v.pin_hash = private.hash_pin(p_member_id, p_pin) then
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

-- Whether the caller still has to choose a code.
create function public.has_pin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.member_pins where member_id = private.me() and pin_hash <> 'none')
$$;
revoke execute on function public.has_pin() from public, anon;
grant execute on function public.has_pin() to authenticated;
