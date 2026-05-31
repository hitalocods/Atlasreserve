create or replace function public.default_weekly_schedule()
returns jsonb
language sql
immutable
as $$
  select jsonb_build_object(
    '0', jsonb_build_object('open', false, 'start', '09:00', 'end', '18:00', 'breaks', '[]'::jsonb),
    '1', jsonb_build_object('open', true, 'start', '09:00', 'end', '18:00', 'breaks', jsonb_build_array(jsonb_build_object('start', '12:00', 'end', '13:00'))),
    '2', jsonb_build_object('open', true, 'start', '09:00', 'end', '18:00', 'breaks', jsonb_build_array(jsonb_build_object('start', '12:00', 'end', '13:00'))),
    '3', jsonb_build_object('open', true, 'start', '09:00', 'end', '18:00', 'breaks', jsonb_build_array(jsonb_build_object('start', '12:00', 'end', '13:00'))),
    '4', jsonb_build_object('open', true, 'start', '09:00', 'end', '18:00', 'breaks', jsonb_build_array(jsonb_build_object('start', '12:00', 'end', '13:00'))),
    '5', jsonb_build_object('open', true, 'start', '09:00', 'end', '18:00', 'breaks', jsonb_build_array(jsonb_build_object('start', '12:00', 'end', '13:00'))),
    '6', jsonb_build_object('open', false, 'start', '09:00', 'end', '18:00', 'breaks', '[]'::jsonb)
  );
$$;

alter table public.companies
add column if not exists timezone text not null default 'America/Sao_Paulo',
add column if not exists working_hours jsonb not null default public.default_weekly_schedule();

alter table public.staff
add column if not exists availability jsonb not null default public.default_weekly_schedule();

create table if not exists public.company_settings (
  company_id uuid primary key references public.companies(id) on delete cascade,
  booking_confirmation_mode text not null default 'automatic' check (booking_confirmation_mode in ('automatic', 'manual')),
  bookings_paused boolean not null default false,
  pause_reason text,
  daily_booking_limit integer check (daily_booking_limit is null or daily_booking_limit > 0),
  slot_interval integer not null default 30 check (slot_interval in (10, 15, 20, 30, 45, 60)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.schedule_blocks (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  staff_id uuid references public.staff(id) on delete cascade,
  block_type text not null default 'closure' check (block_type in ('holiday', 'closure', 'vacation', 'mourning', 'maintenance', 'private_event', 'pause', 'unavailable')),
  reason text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  all_day boolean not null default true,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create index if not exists schedule_blocks_company_id_idx on public.schedule_blocks (company_id);
create index if not exists schedule_blocks_staff_id_idx on public.schedule_blocks (staff_id);
create index if not exists schedule_blocks_range_idx on public.schedule_blocks (starts_at, ends_at);

insert into public.company_settings (company_id)
select id from public.companies
on conflict (company_id) do nothing;

alter table public.company_settings enable row level security;
alter table public.schedule_blocks enable row level security;

drop policy if exists "company_settings_select_company" on public.company_settings;
create policy "company_settings_select_company"
on public.company_settings
for select
using (company_id = public.current_company_id());

drop policy if exists "company_settings_modify_admins" on public.company_settings;
create policy "company_settings_modify_admins"
on public.company_settings
for all
using (company_id = public.current_company_id() and public.is_company_admin())
with check (company_id = public.current_company_id() and public.is_company_admin());

drop policy if exists "schedule_blocks_select_company" on public.schedule_blocks;
create policy "schedule_blocks_select_company"
on public.schedule_blocks
for select
using (company_id = public.current_company_id());

drop policy if exists "schedule_blocks_modify_admins" on public.schedule_blocks;
create policy "schedule_blocks_modify_admins"
on public.schedule_blocks
for all
using (company_id = public.current_company_id() and public.is_company_admin())
with check (company_id = public.current_company_id() and public.is_company_admin());

create or replace function public.schedule_day_is_open(schedule jsonb, selected_date date)
returns boolean
language sql
stable
as $$
  select coalesce(((schedule -> extract(dow from selected_date)::int::text) ->> 'open')::boolean, false);
$$;

create or replace function public.schedule_time_value(schedule jsonb, selected_date date, field_name text)
returns time
language sql
stable
as $$
  select coalesce(((schedule -> extract(dow from selected_date)::int::text) ->> field_name)::time, '00:00'::time);
$$;

create or replace function public.schedule_has_break_overlap(schedule jsonb, selected_date date, slot_start time, slot_end time)
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from jsonb_to_recordset(coalesce((schedule -> extract(dow from selected_date)::int::text) -> 'breaks', '[]'::jsonb))
      as breaks(start text, "end" text)
    where slot_start < breaks."end"::time
      and slot_end > breaks.start::time
  );
$$;

create or replace function public.get_public_booking_page(company_slug text, selected_date date)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  company_record public.companies%rowtype;
  settings_record public.company_settings%rowtype;
  services_payload jsonb;
  staff_payload jsonb;
  blocked_slots_payload jsonb;
  blocks_payload jsonb;
begin
  select *
  into company_record
  from public.companies
  where slug = company_slug
  limit 1;

  if company_record.id is null then
    return null;
  end if;

  insert into public.company_settings (company_id)
  values (company_record.id)
  on conflict (company_id) do nothing;

  select *
  into settings_record
  from public.company_settings
  where company_id = company_record.id;

  select coalesce(
    jsonb_agg(jsonb_build_object('id', id, 'name', name, 'duration', duration, 'price', price, 'color', color) order by created_at asc),
    '[]'::jsonb
  )
  into services_payload
  from public.services
  where company_id = company_record.id;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', id,
        'name', name,
        'role', role,
        'avatar_url', avatar_url,
        'specialty', coalesce(specialty, role),
        'bio', bio,
        'rating', rating,
        'work_start', to_char(work_start, 'HH24:MI'),
        'work_end', to_char(work_end, 'HH24:MI'),
        'availability', availability,
        'bookings_today', (
          select count(*)
          from public.bookings b
          where b.staff_id = staff.id
            and b.booking_date = selected_date
            and b.status in ('pending', 'confirmed', 'completed')
        )
      )
      order by created_at asc
    ),
    '[]'::jsonb
  )
  into staff_payload
  from public.staff
  where company_id = company_record.id;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'service_id', bookings.service_id,
        'staff_id', bookings.staff_id,
        'booking_time', to_char(bookings.booking_time, 'HH24:MI'),
        'duration', services.duration
      )
      order by bookings.booking_time asc
    ),
    '[]'::jsonb
  )
  into blocked_slots_payload
  from public.bookings
  join public.services on services.id = bookings.service_id
  where bookings.company_id = company_record.id
    and bookings.booking_date = selected_date
    and bookings.status in ('pending', 'confirmed', 'completed');

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', id,
        'staff_id', staff_id,
        'block_type', block_type,
        'reason', reason,
        'starts_at', starts_at,
        'ends_at', ends_at,
        'all_day', all_day
      )
      order by starts_at asc
    ),
    '[]'::jsonb
  )
  into blocks_payload
  from public.schedule_blocks
  where company_id = company_record.id
    and starts_at < ((selected_date + 1)::timestamp at time zone company_record.timezone)
    and ends_at > (selected_date::timestamp at time zone company_record.timezone);

  return jsonb_build_object(
    'company', jsonb_build_object(
      'id', company_record.id,
      'name', company_record.name,
      'slug', company_record.slug,
      'whatsapp', company_record.whatsapp,
      'address', company_record.address,
      'business_type', company_record.business_type,
      'logo_url', company_record.logo_url,
      'banner_url', company_record.banner_url,
      'primary_color', company_record.primary_color,
      'secondary_color', company_record.secondary_color,
      'timezone', company_record.timezone,
      'working_hours', company_record.working_hours
    ),
    'settings', jsonb_build_object(
      'booking_confirmation_mode', settings_record.booking_confirmation_mode,
      'bookings_paused', settings_record.bookings_paused,
      'pause_reason', settings_record.pause_reason,
      'daily_booking_limit', settings_record.daily_booking_limit,
      'slot_interval', settings_record.slot_interval
    ),
    'services', services_payload,
    'staff', staff_payload,
    'blocked_slots', blocked_slots_payload,
    'schedule_blocks', blocks_payload
  );
end;
$$;

create or replace function public.create_public_booking(
  company_slug text,
  selected_service_id uuid,
  selected_staff_id uuid,
  customer_name text,
  customer_phone text,
  customer_email text,
  selected_date date,
  selected_time time
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  company_record public.companies%rowtype;
  settings_record public.company_settings%rowtype;
  service_record public.services%rowtype;
  staff_record public.staff%rowtype;
  booking_uuid uuid;
  new_end time;
  selected_start_tz timestamptz;
  selected_end_tz timestamptz;
  booking_status text;
begin
  if selected_date < current_date then
    raise exception 'DATA_INVALIDA';
  end if;

  if trim(coalesce(customer_name, '')) = '' then
    raise exception 'NOME_OBRIGATORIO';
  end if;

  if trim(coalesce(customer_phone, '')) = '' then
    raise exception 'TELEFONE_OBRIGATORIO';
  end if;

  select * into company_record from public.companies where slug = company_slug limit 1;
  if company_record.id is null then raise exception 'EMPRESA_NAO_ENCONTRADA'; end if;

  insert into public.company_settings (company_id)
  values (company_record.id)
  on conflict (company_id) do nothing;

  select * into settings_record from public.company_settings where company_id = company_record.id;
  if settings_record.bookings_paused then raise exception 'AGENDA_PAUSADA'; end if;

  select * into service_record from public.services where id = selected_service_id and company_id = company_record.id limit 1;
  if service_record.id is null then raise exception 'SERVICO_INVALIDO'; end if;

  select * into staff_record from public.staff where id = selected_staff_id and company_id = company_record.id limit 1;
  if staff_record.id is null then raise exception 'PROFISSIONAL_INVALIDO'; end if;

  new_end := selected_time + make_interval(mins => service_record.duration);
  selected_start_tz := (selected_date::timestamp + selected_time) at time zone company_record.timezone;
  selected_end_tz := (selected_date::timestamp + new_end) at time zone company_record.timezone;

  if not public.schedule_day_is_open(company_record.working_hours, selected_date) then raise exception 'EMPRESA_FECHADA'; end if;
  if not public.schedule_day_is_open(staff_record.availability, selected_date) then raise exception 'PROFISSIONAL_INDISPONIVEL'; end if;

  if selected_time < public.schedule_time_value(company_record.working_hours, selected_date, 'start')
    or new_end > public.schedule_time_value(company_record.working_hours, selected_date, 'end') then
    raise exception 'FORA_DO_HORARIO_EMPRESA';
  end if;

  if selected_time < public.schedule_time_value(staff_record.availability, selected_date, 'start')
    or new_end > public.schedule_time_value(staff_record.availability, selected_date, 'end') then
    raise exception 'FORA_DO_HORARIO';
  end if;

  if public.schedule_has_break_overlap(company_record.working_hours, selected_date, selected_time, new_end) then raise exception 'INTERVALO_EMPRESA'; end if;
  if public.schedule_has_break_overlap(staff_record.availability, selected_date, selected_time, new_end) then raise exception 'INTERVALO_PROFISSIONAL'; end if;

  if exists (
    select 1
    from public.schedule_blocks block
    where block.company_id = company_record.id
      and (block.staff_id is null or block.staff_id = staff_record.id)
      and block.starts_at < selected_end_tz
      and block.ends_at > selected_start_tz
  ) then
    raise exception 'PERIODO_BLOQUEADO';
  end if;

  if settings_record.daily_booking_limit is not null and (
    select count(*)
    from public.bookings
    where company_id = company_record.id
      and booking_date = selected_date
      and status in ('pending', 'confirmed', 'completed')
  ) >= settings_record.daily_booking_limit then
    raise exception 'LIMITE_DIARIO';
  end if;

  if exists (
    select 1
    from public.bookings existing_booking
    join public.services existing_service on existing_service.id = existing_booking.service_id
    where existing_booking.company_id = company_record.id
      and existing_booking.staff_id = staff_record.id
      and existing_booking.booking_date = selected_date
      and existing_booking.status in ('pending', 'confirmed', 'completed')
      and existing_booking.booking_time < new_end
      and (existing_booking.booking_time + make_interval(mins => existing_service.duration)) > selected_time
  ) then
    raise exception 'HORARIO_INDISPONIVEL';
  end if;

  booking_status := case when settings_record.booking_confirmation_mode = 'manual' then 'pending' else 'confirmed' end;

  insert into public.customers (company_id, name, phone, email)
  values (company_record.id, trim(customer_name), trim(customer_phone), nullif(trim(coalesce(customer_email, '')), ''));

  insert into public.bookings (company_id, service_id, staff_id, customer_name, customer_phone, booking_date, booking_time, status)
  values (company_record.id, service_record.id, staff_record.id, trim(customer_name), trim(customer_phone), selected_date, selected_time, booking_status)
  returning id into booking_uuid;

  return jsonb_build_object(
    'booking_id', booking_uuid,
    'company_name', company_record.name,
    'company_whatsapp', company_record.whatsapp,
    'service_name', service_record.name,
    'staff_name', staff_record.name,
    'booking_date', selected_date,
    'booking_time', to_char(selected_time, 'HH24:MI'),
    'status', booking_status
  );
end;
$$;

grant execute on function public.get_public_booking_page(text, date) to anon, authenticated;
grant execute on function public.create_public_booking(text, uuid, uuid, text, text, text, date, time) to anon, authenticated;
