-- A copy of every email the site sends to a customer, shown in Admin Studio → Sent emails.
-- Written by the server (service role) right after a send succeeds; admins can only read it.
create table public.sent_emails (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 kind text not null check(length(kind) between 1 and 80),
 to_email text not null check(length(to_email) between 3 and 320),
 subject text not null check(length(subject) between 1 and 300),
 html text,
 text text,
 order_id uuid references public.customer_orders(id) on delete set null
);
create index on public.sent_emails(created_at desc);
create index on public.sent_emails(order_id);
alter table public.sent_emails enable row level security;
revoke all on public.sent_emails from public, anon, authenticated;
grant select on public.sent_emails to authenticated;
grant all on public.sent_emails to service_role;
create policy admin_read on public.sent_emails for select to authenticated
 using(exists(select from public.review_admins where user_id=(select auth.uid())));
