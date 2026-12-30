-- Nothing uses the time a member joined, so nobody needs to be able to read it.
alter table public.members drop column created_at;
