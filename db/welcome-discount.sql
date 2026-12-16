-- Welcome discount: sign up with an email on halonap.com and get 10% off the first order.
-- One discount per email and one per device (a random id the browser keeps in localStorage).
-- The website never reads this table: the API calls these functions with the service role.

create table if not exists public.welcome_discounts (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email) and email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  device_id text not null unique check (device_id ~ '^[A-Za-z0-9-]{16,64}$'),
  token text not null unique default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  marketing_consent boolean not null default true,
  created_at timestamptz not null default now(),
  used_at timestamptz,
  used_order_number text
);
alter table public.welcome_discounts enable row level security;
revoke all on public.welcome_discounts from anon, authenticated;

-- True when this email already has a paid (or refunded) order, so it is not a first purchase.
create or replace function public.halonap_email_has_order(p_email text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.customer_orders
    where lower(customer_email) = lower(trim(p_email))
      and payment_status in ('paid', 'partially_refunded', 'refunded')
  );
$$;

-- Sign up. Returns {token} or {error: existing_customer | used | email_claimed | device_claimed}.
create or replace function public.claim_welcome_discount(p_email text, p_device text, p_consent boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_email text := lower(trim(p_email));
  v_row public.welcome_discounts;
begin
  if public.halonap_email_has_order(v_email) then
    return jsonb_build_object('error', 'existing_customer');
  end if;
  select * into v_row from public.welcome_discounts where email = v_email;
  if found then
    if v_row.used_at is not null then return jsonb_build_object('error', 'used'); end if;
    if v_row.device_id = p_device then return jsonb_build_object('token', v_row.token); end if;
    return jsonb_build_object('error', 'email_claimed');
  end if;
  select * into v_row from public.welcome_discounts where device_id = p_device;
  if found then return jsonb_build_object('error', 'device_claimed'); end if;
  insert into public.welcome_discounts (email, device_id, marketing_consent)
  values (v_email, p_device, coalesce(p_consent, true))
  returning * into v_row;
  return jsonb_build_object('token', v_row.token);
exception when unique_violation then
  return jsonb_build_object('error', 'device_claimed');
end;
$$;

-- Checkout: the discount is valid when the token matches this device, is unused,
-- and the email still has no order. Returns {id, email} or null.
create or replace function public.check_welcome_discount(p_token text, p_device text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', w.id, 'email', w.email)
  from public.welcome_discounts w
  where w.token = p_token and w.device_id = p_device and w.used_at is null
    and not public.halonap_email_has_order(w.email);
$$;

-- Paid order with the welcome discount: mark it used (once).
create or replace function public.use_welcome_discount(p_id uuid, p_order text)
returns boolean language sql security definer set search_path = public as $$
  update public.welcome_discounts set used_at = now(), used_order_number = p_order
  where id = p_id and used_at is null
  returning true;
$$;

revoke all on function public.halonap_email_has_order(text) from public, anon, authenticated;
revoke all on function public.claim_welcome_discount(text, text, boolean) from public, anon, authenticated;
revoke all on function public.check_welcome_discount(text, text) from public, anon, authenticated;
revoke all on function public.use_welcome_discount(uuid, text) from public, anon, authenticated;
grant execute on function public.halonap_email_has_order(text) to service_role;
grant execute on function public.claim_welcome_discount(text, text, boolean) to service_role;
grant execute on function public.check_welcome_discount(text, text) to service_role;
grant execute on function public.use_welcome_discount(uuid, text) to service_role;
