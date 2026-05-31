alter table public.companies
add column if not exists banner_url text,
add column if not exists primary_color text not null default '#2563EB',
add column if not exists secondary_color text not null default '#EFF6FF';

alter table public.staff
add column if not exists specialty text,
add column if not exists bio text,
add column if not exists rating numeric(2,1) not null default 4.9,
add column if not exists work_start time not null default '08:00',
add column if not exists work_end time not null default '18:00';

alter table public.bookings
add column if not exists staff_id uuid references public.staff(id) on delete set null;

create index if not exists bookings_staff_id_idx on public.bookings (staff_id);
create index if not exists bookings_company_staff_date_idx on public.bookings (company_id, staff_id, booking_date);

insert into storage.buckets (id, name, public)
values ('company-assets', 'company-assets', true)
on conflict (id) do update set public = true;

drop policy if exists "company_assets_public_read" on storage.objects;
create policy "company_assets_public_read"
on storage.objects
for select
using (bucket_id = 'company-assets');

drop policy if exists "company_assets_authenticated_upload" on storage.objects;
create policy "company_assets_authenticated_upload"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'company-assets'
  and (storage.foldername(name))[1] = public.current_company_id()::text
);

drop policy if exists "company_assets_authenticated_update" on storage.objects;
create policy "company_assets_authenticated_update"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'company-assets'
  and (storage.foldername(name))[1] = public.current_company_id()::text
)
with check (
  bucket_id = 'company-assets'
  and (storage.foldername(name))[1] = public.current_company_id()::text
);

create or replace function public.get_public_booking_page(company_slug text, selected_date date)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  company_record public.companies%rowtype;
  services_payload jsonb;
  staff_payload jsonb;
  blocked_slots_payload jsonb;
begin
  select *
  into company_record
  from public.companies
  where slug = company_slug
  limit 1;

  if company_record.id is null then
    return null;
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', id,
        'name', name,
        'duration', duration,
        'price', price,
        'color', color
      )
      order by created_at asc
    ),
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
      'secondary_color', company_record.secondary_color
    ),
    'services', services_payload,
    'staff', staff_payload,
    'blocked_slots', blocked_slots_payload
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
  service_record public.services%rowtype;
  staff_record public.staff%rowtype;
  booking_uuid uuid;
  new_start interval;
  new_end interval;
  work_start_interval interval;
  work_end_interval interval;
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

  select *
  into company_record
  from public.companies
  where slug = company_slug
  limit 1;

  if company_record.id is null then
    raise exception 'EMPRESA_NAO_ENCONTRADA';
  end if;

  select *
  into service_record
  from public.services
  where id = selected_service_id
    and company_id = company_record.id
  limit 1;

  if service_record.id is null then
    raise exception 'SERVICO_INVALIDO';
  end if;

  select *
  into staff_record
  from public.staff
  where id = selected_staff_id
    and company_id = company_record.id
  limit 1;

  if staff_record.id is null then
    raise exception 'PROFISSIONAL_INVALIDO';
  end if;

  new_start := selected_time - time '00:00';
  new_end := new_start + make_interval(mins => service_record.duration);
  work_start_interval := staff_record.work_start - time '00:00';
  work_end_interval := staff_record.work_end - time '00:00';

  if new_start < work_start_interval or new_end > work_end_interval then
    raise exception 'FORA_DO_HORARIO';
  end if;

  if exists (
    select 1
    from public.bookings existing_booking
    join public.services existing_service on existing_service.id = existing_booking.service_id
    where existing_booking.company_id = company_record.id
      and existing_booking.staff_id = staff_record.id
      and existing_booking.booking_date = selected_date
      and existing_booking.status in ('pending', 'confirmed', 'completed')
      and (existing_booking.booking_time - time '00:00') < new_end
      and ((existing_booking.booking_time - time '00:00') + make_interval(mins => existing_service.duration)) > new_start
  ) then
    raise exception 'HORARIO_INDISPONIVEL';
  end if;

  insert into public.customers (company_id, name, phone, email)
  values (
    company_record.id,
    trim(customer_name),
    trim(customer_phone),
    nullif(trim(coalesce(customer_email, '')), '')
  );

  insert into public.bookings (
    company_id,
    service_id,
    staff_id,
    customer_name,
    customer_phone,
    booking_date,
    booking_time,
    status
  )
  values (
    company_record.id,
    service_record.id,
    staff_record.id,
    trim(customer_name),
    trim(customer_phone),
    selected_date,
    selected_time,
    'confirmed'
  )
  returning id into booking_uuid;

  return jsonb_build_object(
    'booking_id', booking_uuid,
    'company_name', company_record.name,
    'company_whatsapp', company_record.whatsapp,
    'service_name', service_record.name,
    'staff_name', staff_record.name,
    'booking_date', selected_date,
    'booking_time', to_char(selected_time, 'HH24:MI')
  );
end;
$$;

grant execute on function public.get_public_booking_page(text, date) to anon, authenticated;
grant execute on function public.create_public_booking(text, uuid, uuid, text, text, text, date, time) to anon, authenticated;
