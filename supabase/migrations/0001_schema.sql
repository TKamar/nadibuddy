-- Tables, constraints and private storage.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create type public.split_mode as enum ('everyone', 'custom');

-- Same rules as src/lib/names.ts: drop invisible direction marks, collapse whitespace, trim, lower-case.
create function public.clean_name(raw text) returns text
language sql immutable set search_path = '' as $$
  select btrim(regexp_replace(
    regexp_replace(normalize(coalesce(raw, ''), NFC), '[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]', '', 'g'),
    '[\s\u00A0]+', ' ', 'g'))
$$;

create table public.members (
  id uuid primary key default gen_random_uuid(),
  display_name text not null check (char_length(display_name) between 1 and 40),
  name_key text generated always as (lower(public.clean_name(display_name))) stored unique,
  color text not null default 'gold' check (color in ('gold', 'ember', 'crimson', 'mint', 'sky', 'plum')),
  accessory text not null default 'none' check (accessory in ('none', 'shades', 'chef', 'cap', 'mustache', 'flower')),
  created_at timestamptz not null default now()
);

create table public.member_devices (
  user_id uuid primary key references auth.users on delete cascade,
  member_id uuid not null references public.members on delete cascade,
  created_at timestamptz not null default now()
);
create index on public.member_devices (member_id);

create table public.rides (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid not null unique references public.members on delete cascade,
  departure text not null default '' check (char_length(departure) <= 80),
  departs_at text not null default '' check (char_length(departs_at) <= 40),
  note text not null default '' check (char_length(note) <= 200),
  seats int not null default 4 check (seats between 1 and 4),
  created_at timestamptz not null default now()
);

create table public.ride_passengers (
  member_id uuid primary key references public.members on delete cascade,
  ride_id uuid not null references public.rides on delete cascade,
  created_at timestamptz not null default now()
);
create index on public.ride_passengers (ride_id);

-- Tells passengers that their driver cancelled; the passenger dismisses it.
create table public.ride_notices (
  member_id uuid primary key references public.members on delete cascade,
  driver_name text not null,
  created_at timestamptz not null default now()
);

-- One row, so there can only ever be one crowned car.
create table public.party (
  id int primary key default 1 check (id = 1),
  starts_at timestamptz,
  location_name text check (char_length(location_name) <= 120),
  location_url text check (location_url ~ '^https://' and char_length(location_url) <= 500),
  groom_ride_id uuid references public.rides on delete set null
);
create index on public.party (groom_ride_id);
insert into public.party default values;

create table public.shopping_items (
  id uuid primary key default gen_random_uuid(),
  category text not null check (char_length(category) between 1 and 80),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  quantity text not null default '' check (char_length(quantity) <= 60),
  note text not null default '' check (char_length(note) <= 200),
  optional boolean not null default false,
  sort int not null default 1000,
  checked boolean not null default false,
  bought_by uuid references public.members on delete set null,
  bought_at timestamptz,
  claimed_by uuid references public.members on delete set null,
  added_by uuid references public.members on delete set null,
  created_at timestamptz not null default now()
);
create index on public.shopping_items (bought_by);
create index on public.shopping_items (claimed_by);
create index on public.shopping_items (added_by);

create table public.gear_items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.members on delete set null, -- null: needed, nobody took it yet
  name text not null check (char_length(btrim(name)) between 1 and 120),
  quantity text not null default '' check (char_length(quantity) <= 60),
  note text not null default '' check (char_length(note) <= 200),
  category text not null default 'other' check (char_length(category) <= 40),
  icon text not null default 'box' check (char_length(icon) <= 40),
  packed boolean not null default false,
  added_by uuid references public.members on delete set null,
  created_at timestamptz not null default now()
);
create index on public.gear_items (owner_id);
create index on public.gear_items (added_by);

-- Money. Member references are "restrict": nobody with money records can disappear.
create table public.expenses (
  id uuid primary key,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  amount_agorot bigint not null check (amount_agorot between 1 and 100000000),
  payer_id uuid not null references public.members on delete restrict,
  split_mode public.split_mode not null default 'everyone',
  created_by uuid not null references public.members on delete restrict,
  created_at timestamptz not null default now()
);
create index on public.expenses (payer_id);
create index on public.expenses (created_by);

create table public.expense_participants (
  expense_id uuid not null references public.expenses on delete cascade,
  member_id uuid not null references public.members on delete restrict,
  primary key (expense_id, member_id)
);
create index on public.expense_participants (member_id);

create table public.repayments (
  id uuid primary key,
  from_member uuid not null references public.members on delete restrict,
  to_member uuid not null references public.members on delete restrict,
  amount_agorot bigint not null check (amount_agorot between 1 and 100000000),
  created_by uuid not null references public.members on delete restrict,
  created_at timestamptz not null default now(),
  check (from_member <> to_member)
);
create index on public.repayments (from_member);
create index on public.repayments (to_member);
create index on public.repayments (created_by);

create table private.party_secrets (
  id int primary key default 1 check (id = 1),
  invite_code text not null check (char_length(invite_code) >= 22),
  admin_code_hash text not null
);
create table private.admins (
  member_id uuid primary key references public.members on delete cascade
);
