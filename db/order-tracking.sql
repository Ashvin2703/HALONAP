-- Courier tracking through 17TRACK (lib/tracking.js). Written by the server (service role) only.
alter table public.customer_orders
  add column if not exists tracking_registered_number text,  -- number last registered with 17TRACK
  add column if not exists tracking_status text,             -- 17TRACK main status, e.g. InTransit, Delivered
  add column if not exists tracking_event text,              -- latest courier scan description
  add column if not exists tracking_event_at timestamptz,
  add column if not exists tracking_alert_status text,       -- last problem status the admins were alerted about
  add column if not exists delivered_at timestamptz;
