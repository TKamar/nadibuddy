-- Who is calling, row-level security, triggers and live-update signals.
create function private.me() returns uuid
language sql stable security definer set search_path = '' as $$
  select member_id from public.member_devices where user_id = (select auth.uid())
$$;
create function private.is_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.member_devices where user_id = (select auth.uid()))
$$;
create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.admins a join public.member_devices d using (member_id) where d.user_id = (select auth.uid()))
$$;
revoke execute on all functions in schema private from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.me(), private.is_member(), private.is_admin() to authenticated;
revoke execute on function public.clean_name(text) from public, anon;
grant execute on function public.clean_name(text) to authenticated;

alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
alter default privileges in schema private revoke execute on functions from public;

alter table public.members enable row level security;
alter table public.member_devices enable row level security;
alter table public.party enable row level security;
alter table public.rides enable row level security;
alter table public.ride_passengers enable row level security;
alter table public.ride_notices enable row level security;
alter table public.shopping_items enable row level security;
alter table public.gear_items enable row level security;
alter table public.expenses enable row level security;
alter table public.expense_participants enable row level security;
alter table public.repayments enable row level security;
alter table private.party_secrets enable row level security;
alter table private.admins enable row level security;

revoke all on all tables in schema public from anon, authenticated;
grant select on all tables in schema public to authenticated;

create policy read_members on public.members for select to authenticated using ((select private.is_member()));
create policy read_party on public.party for select to authenticated using ((select private.is_member()));
create policy read_rides on public.rides for select to authenticated using ((select private.is_member()));
create policy read_passengers on public.ride_passengers for select to authenticated using ((select private.is_member()));
create policy read_shopping on public.shopping_items for select to authenticated using ((select private.is_member()));
create policy read_gear on public.gear_items for select to authenticated using ((select private.is_member()));
create policy read_expenses on public.expenses for select to authenticated using ((select private.is_member()));
create policy read_participants on public.expense_participants for select to authenticated using ((select private.is_member()));
create policy read_repayments on public.repayments for select to authenticated using ((select private.is_member()));
create policy read_own_device on public.member_devices for select to authenticated using (user_id = (select auth.uid()));
create policy read_own_notice on public.ride_notices for select to authenticated using (member_id = (select private.me()));
create policy dismiss_own_notice on public.ride_notices for delete to authenticated using (member_id = (select private.me()));
grant delete on public.ride_notices to authenticated;

-- Profile: your own card, or any card for someone with extra controls.
grant update (display_name, color, accessory) on public.members to authenticated;
create policy edit_member on public.members for update to authenticated
  using (id = (select private.me()) or (select private.is_admin()))
  with check (id = (select private.me()) or (select private.is_admin()));

grant update (starts_at, location_name, location_url) on public.party to authenticated;
create policy edit_party on public.party for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- Shopping: everyone edits everything. Attribution columns are set by trigger, not by the client.
grant insert (id, category, name, quantity, note, optional, sort) on public.shopping_items to authenticated;
grant update (category, name, quantity, note, optional, checked, claimed_by) on public.shopping_items to authenticated;
grant delete on public.shopping_items to authenticated;
create policy add_shopping on public.shopping_items for insert to authenticated with check ((select private.is_member()));
create policy edit_shopping on public.shopping_items for update to authenticated
  using ((select private.is_member())) with check ((select private.is_member()));
create policy drop_shopping on public.shopping_items for delete to authenticated using ((select private.is_member()));

create function private.stamp_shopping() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then return new; end if; -- migrations and seed
  if tg_op = 'INSERT' then
    new.added_by := private.me();
  else
    if new.checked and not old.checked then
      new.bought_by := private.me(); new.bought_at := now(); new.claimed_by := null;
    elsif not new.checked and old.checked then
      new.bought_by := null; new.bought_at := null;
    end if;
    -- You can claim for yourself or release, never claim for someone else or steal a claim.
    if new.claimed_by is not null and new.claimed_by is distinct from old.claimed_by then
      if old.claimed_by is not null then raise exception 'already_claimed' using errcode = 'P0001'; end if;
      new.claimed_by := private.me();
    end if;
  end if;
  return new;
end $$;
create trigger stamp before insert or update on public.shopping_items for each row execute function private.stamp_shopping();

-- Gear: your own items; anyone can edit or take unclaimed ones.
grant insert (id, owner_id, name, quantity, note, category, icon, packed) on public.gear_items to authenticated;
grant update (owner_id, name, quantity, note, category, icon, packed) on public.gear_items to authenticated;
grant delete on public.gear_items to authenticated;
create policy add_gear on public.gear_items for insert to authenticated
  with check ((select private.is_member()) and (owner_id is null or owner_id = (select private.me()) or (select private.is_admin())));
create policy edit_gear on public.gear_items for update to authenticated
  using ((select private.is_member()) and (owner_id is null or owner_id = (select private.me()) or (select private.is_admin())))
  with check ((select private.is_member()) and (owner_id is null or owner_id = (select private.me()) or (select private.is_admin())));
create policy drop_gear on public.gear_items for delete to authenticated
  using ((select private.is_member()) and (owner_id is null or owner_id = (select private.me()) or (select private.is_admin())));

create function private.stamp_gear() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is not null then new.added_by := private.me(); end if;
  return new;
end $$;
create trigger stamp before insert on public.gear_items for each row execute function private.stamp_gear();

-- Repayments: recorded and undone by either side.
grant insert (id, from_member, to_member, amount_agorot) on public.repayments to authenticated;
grant delete on public.repayments to authenticated;
create policy add_repayment on public.repayments for insert to authenticated
  with check ((select private.me()) in (from_member, to_member) or (select private.is_admin()));
create policy undo_repayment on public.repayments for delete to authenticated
  using ((select private.me()) in (from_member, to_member) or (select private.is_admin()));
create function private.stamp_repayment() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is not null then new.created_by := private.me(); end if;
  return new;
end $$;
create trigger stamp before insert on public.repayments for each row execute function private.stamp_repayment();

-- Live updates: broadcast only the table name on a private topic; clients refetch through RLS.
create function private.signal_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform realtime.send(jsonb_build_object('table', tg_table_name), 'changed', 'party', true);
  return null;
end $$;
do $$ declare t text; begin
  foreach t in array array['members','party','rides','ride_passengers','ride_notices','shopping_items','gear_items','expenses','expense_participants','repayments'] loop
    execute format('create trigger signal after insert or update or delete on public.%I for each statement execute function private.signal_change()', t);
  end loop;
end $$;
create policy members_listen on realtime.messages for select to authenticated
  using ((select realtime.topic()) = 'party' and extension = 'broadcast' and (select private.is_member()));
revoke execute on all functions in schema private from public, anon;
