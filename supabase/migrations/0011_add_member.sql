-- Adds a card on someone's behalf. They open it with the code chosen here.
create function public.add_member(p_display_name text, p_pin text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_name text := public.clean_name(p_display_name); v_id uuid;
begin
  if not private.is_admin() then perform private.fail('not_allowed'); end if;
  if v_name is null or char_length(v_name) not between 1 and 40 then perform private.fail('bad_name'); end if;
  if lower(v_name) in ('נדב nadibuddy', 'nadibuddy') then perform private.fail('groom_name'); end if;
  perform private.check_new_pin(p_pin);
  insert into public.members (display_name) values (v_name) on conflict (name_key) do nothing returning id into v_id;
  if v_id is null then perform private.fail('name_taken'); end if;
  insert into private.member_pins (member_id, pin_hash) values (v_id, private.hash_pin(v_id, p_pin));
  return v_id;
end $$;
revoke execute on function public.add_member(text, text) from public, anon;
grant execute on function public.add_member(text, text) to authenticated;
