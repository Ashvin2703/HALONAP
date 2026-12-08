-- Delivery status for Admin Studio → Sent emails.
-- sent: the mail server accepted it. failed: our server could not hand it over (error says why).
-- bounced: the receiving server sent it back later (found in the hello@ inbox; error holds its reason).
alter table public.sent_emails
 add column status text not null default 'sent' check(status in ('sent','failed','bounced')),
 add column error text check(length(error)<=1000),
 add column message_id text check(length(message_id)<=200),
 add column bounced_at timestamptz,
 add column resent_from uuid references public.sent_emails(id) on delete set null;
create index on public.sent_emails(message_id);
create index on public.sent_emails(status) where status<>'sent';
