-- Courier for each dispatched order, so the dispatch email can link to the courier's tracking page.
alter table public.customer_orders add column if not exists carrier text;
alter table public.customer_orders drop constraint if exists customer_orders_carrier_check;
alter table public.customer_orders add constraint customer_orders_carrier_check
  check (carrier is null or carrier in ('royal_mail','evri','dpd','parcelforce'));
-- Admins set it from the order drawer and the packing-slip scan card.
grant update (carrier) on public.customer_orders to authenticated;
