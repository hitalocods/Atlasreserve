create extension if not exists pgcrypto;

create or replace function public.slugify(input_text text)
returns text
language sql
immutable
as $$
  select trim(both '-' from regexp_replace(lower(coalesce(input_text, 'atlasreserve')), '[^a-z0-9]+', '-', 'g'));
$$;

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  logo_url text,
  whatsapp text,
  address text,
  business_type text,
  created_at timestamptz not null default now()
);

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  name text not null,
  email text not null,
  role text not null default 'owner' check (role in ('owner', 'admin', 'staff')),
  created_at timestamptz not null default now()
);

create unique index if not exists users_email_unique on public.users (lower(email));
create index if not exists users_company_id_idx on public.users (company_id);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  name text not null,
  duration integer not null check (duration > 0),
  price numeric(10,2) not null default 0,
  color text,
  created_at timestamptz not null default now()
);

create index if not exists services_company_id_idx on public.services (company_id);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  service_id uuid not null references public.services(id) on delete cascade,
  customer_name text not null,
  customer_phone text not null,
  booking_date date not null,
  booking_time time not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled', 'completed', 'no_show')),
  created_at timestamptz not null default now()
);

create index if not exists bookings_company_id_idx on public.bookings (company_id);
create index if not exists bookings_service_id_idx on public.bookings (service_id);
create index if not exists bookings_date_idx on public.bookings (booking_date);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  name text not null,
  phone text not null,
  email text,
  created_at timestamptz not null default now()
);

create index if not exists customers_company_id_idx on public.customers (company_id);
create index if not exists customers_phone_idx on public.customers (company_id, phone);

create table if not exists public.staff (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  name text not null,
  role text not null,
  avatar_url text,
  created_at timestamptz not null default now()
);

create index if not exists staff_company_id_idx on public.staff (company_id);

create or replace function public.current_company_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select company_id
  from public.users
  where id = auth.uid()
  limit 1;
$$;

create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role
  from public.users
  where id = auth.uid()
  limit 1;
$$;

create or replace function public.is_company_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_user_role() in ('owner', 'admin'), false);
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  company_name text;
  company_slug text;
  company_uuid uuid;
  display_name text;
begin
  company_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'company_name'), ''),
    'Nova empresa'
  );

  company_slug := public.slugify(company_name) || '-' || substr(replace(new.id::text, '-', ''), 1, 8);
  display_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), split_part(new.email, '@', 1));

  insert into public.companies (name, slug)
  values (company_name, company_slug)
  returning id into company_uuid;

  insert into public.users (id, company_id, name, email, role)
  values (new.id, company_uuid, display_name, new.email, 'owner');

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.companies enable row level security;
alter table public.users enable row level security;
alter table public.services enable row level security;
alter table public.bookings enable row level security;
alter table public.customers enable row level security;
alter table public.staff enable row level security;

drop policy if exists "companies_select_own" on public.companies;
create policy "companies_select_own"
on public.companies
for select
using (id = public.current_company_id());

drop policy if exists "companies_update_admins" on public.companies;
create policy "companies_update_admins"
on public.companies
for update
using (id = public.current_company_id() and public.is_company_admin())
with check (id = public.current_company_id() and public.is_company_admin());

drop policy if exists "users_select_company" on public.users;
create policy "users_select_company"
on public.users
for select
using (company_id = public.current_company_id());

drop policy if exists "users_update_self_or_admin" on public.users;
create policy "users_update_self_or_admin"
on public.users
for update
using (
  company_id = public.current_company_id()
  and (
    id = auth.uid()
    or public.is_company_admin()
  )
)
with check (
  company_id = public.current_company_id()
  and (
    id = auth.uid()
    or public.is_company_admin()
  )
);

drop policy if exists "users_delete_owner" on public.users;
create policy "users_delete_owner"
on public.users
for delete
using (company_id = public.current_company_id() and public.current_user_role() = 'owner');

drop policy if exists "services_select_company" on public.services;
create policy "services_select_company"
on public.services
for select
using (company_id = public.current_company_id());

drop policy if exists "services_write_admins" on public.services;
create policy "services_write_admins"
on public.services
for all
using (company_id = public.current_company_id() and public.is_company_admin())
with check (company_id = public.current_company_id() and public.is_company_admin());

drop policy if exists "bookings_select_company" on public.bookings;
create policy "bookings_select_company"
on public.bookings
for select
using (company_id = public.current_company_id());

drop policy if exists "bookings_insert_company_members" on public.bookings;
create policy "bookings_insert_company_members"
on public.bookings
for insert
with check (company_id = public.current_company_id());

drop policy if exists "bookings_modify_company_members" on public.bookings;
create policy "bookings_modify_company_members"
on public.bookings
for update
using (company_id = public.current_company_id())
with check (company_id = public.current_company_id());

drop policy if exists "bookings_delete_admins" on public.bookings;
create policy "bookings_delete_admins"
on public.bookings
for delete
using (company_id = public.current_company_id() and public.is_company_admin());

drop policy if exists "customers_select_company" on public.customers;
create policy "customers_select_company"
on public.customers
for select
using (company_id = public.current_company_id());

drop policy if exists "customers_insert_company_members" on public.customers;
create policy "customers_insert_company_members"
on public.customers
for insert
with check (company_id = public.current_company_id());

drop policy if exists "customers_modify_company_members" on public.customers;
create policy "customers_modify_company_members"
on public.customers
for update
using (company_id = public.current_company_id())
with check (company_id = public.current_company_id());

drop policy if exists "customers_delete_admins" on public.customers;
create policy "customers_delete_admins"
on public.customers
for delete
using (company_id = public.current_company_id() and public.is_company_admin());

drop policy if exists "staff_select_company" on public.staff;
create policy "staff_select_company"
on public.staff
for select
using (company_id = public.current_company_id());

drop policy if exists "staff_write_admins" on public.staff;
create policy "staff_write_admins"
on public.staff
for all
using (company_id = public.current_company_id() and public.is_company_admin())
with check (company_id = public.current_company_id() and public.is_company_admin());
