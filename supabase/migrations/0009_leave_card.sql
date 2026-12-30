-- Signing out: unlinks only the calling device. The card and everything on it stay.
create function public.leave_card() returns void
language sql security definer set search_path = '' as $$ delete from public.member_devices where user_id = (select auth.uid()) $$;
revoke execute on function public.leave_card() from public, anon;
grant execute on function public.leave_card() to authenticated;
