create or replace function public.get_public_booking_page(company_slug text, selected_date date)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  company_record public.companies%rowtype;
  services_payload jsonb;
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
        'service_id', bookings.service_id,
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
      'logo_url', company_record.logo_url
    ),
    'services', services_payload,
    'blocked_slots', blocked_slots_payload
  );
end;
$$;

create or replace function public.create_public_booking(
  company_slug text,
  selected_service_id uuid,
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
  booking_uuid uuid;
  new_start interval;
  new_end interval;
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

  new_start := selected_time - time '00:00';
  new_end := new_start + make_interval(mins => service_record.duration);

  if exists (
    select 1
    from public.bookings existing_booking
    join public.services existing_service on existing_service.id = existing_booking.service_id
    where existing_booking.company_id = company_record.id
      and existing_booking.service_id = service_record.id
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
    customer_name,
    customer_phone,
    booking_date,
    booking_time,
    status
  )
  values (
    company_record.id,
    service_record.id,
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
    'booking_date', selected_date,
    'booking_time', to_char(selected_time, 'HH24:MI')
  );
end;
$$;

grant execute on function public.get_public_booking_page(text, date) to anon, authenticated;
grant execute on function public.create_public_booking(text, uuid, text, text, text, date, time) to anon, authenticated;
