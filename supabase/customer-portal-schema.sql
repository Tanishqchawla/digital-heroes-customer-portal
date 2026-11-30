-- Digital Heroes Customer Portal schema
-- Run once in Supabase SQL Editor. Does not modify the existing admin tables.
create extension if not exists pgcrypto;

create table if not exists public.customer_orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  status text not null default 'Order Placed',
  subtotal numeric(12,2) not null default 0,
  tax numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  currency text not null default 'INR',
  item_count integer not null default 1,
  delivery_address jsonb,
  estimated_delivery date,
  tracking_number text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.customer_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.customer_orders(id) on delete cascade,
  product_name text not null,
  specification jsonb not null default '{}'::jsonb,
  quantity integer not null default 1,
  unit_price numeric(12,2) not null default 0,
  line_total numeric(12,2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.customer_designs (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  design_type text,
  status text not null default 'Draft',
  file_path text,
  preview_url text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.customer_proofs (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  order_id uuid references public.customer_orders(id) on delete set null,
  proof_name text not null,
  version integer not null default 1,
  status text not null default 'Awaiting your approval',
  file_path text,
  preview_url text,
  customer_comment text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.customer_payments (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  order_id uuid references public.customer_orders(id) on delete set null,
  payment_reference text unique,
  amount numeric(12,2) not null default 0,
  currency text not null default 'INR',
  method text,
  status text not null default 'Pending',
  paid_at timestamptz,
  invoice_path text,
  gateway_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.customer_addresses (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  label text not null default 'Home',
  recipient_name text not null,
  phone text not null,
  address_line1 text not null,
  address_line2 text,
  city text not null,
  state text not null,
  postal_code text not null,
  country text not null default 'India',
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.customer_support_tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_number text not null unique default ('DH-TKT-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,8))),
  customer_id uuid not null references auth.users(id) on delete cascade,
  subject text not null,
  message text not null,
  status text not null default 'Open',
  priority text not null default 'Normal',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.customer_support_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.customer_support_tickets(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  message text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_customer_orders_customer on public.customer_orders(customer_id, created_at desc);
create index if not exists idx_customer_designs_customer on public.customer_designs(customer_id, updated_at desc);
create index if not exists idx_customer_proofs_customer on public.customer_proofs(customer_id, created_at desc);
create index if not exists idx_customer_payments_customer on public.customer_payments(customer_id, created_at desc);
create index if not exists idx_customer_addresses_customer on public.customer_addresses(customer_id);
create index if not exists idx_customer_tickets_customer on public.customer_support_tickets(customer_id, created_at desc);

alter table public.customer_orders enable row level security;
alter table public.customer_order_items enable row level security;
alter table public.customer_designs enable row level security;
alter table public.customer_proofs enable row level security;
alter table public.customer_payments enable row level security;
alter table public.customer_addresses enable row level security;
alter table public.customer_support_tickets enable row level security;
alter table public.customer_support_messages enable row level security;

do $$
declare t text;
begin
  foreach t in array array['customer_orders','customer_order_items','customer_designs','customer_proofs','customer_payments','customer_addresses','customer_support_tickets','customer_support_messages'] loop
    execute format('drop policy if exists customer_select_own on public.%I', t);
  end loop;
end $$;

create policy customer_select_own on public.customer_orders for select to authenticated using (customer_id = auth.uid());
create policy customer_select_own on public.customer_order_items for select to authenticated using (exists (select 1 from public.customer_orders o where o.id = order_id and o.customer_id = auth.uid()));
create policy customer_select_own on public.customer_designs for select to authenticated using (customer_id = auth.uid());
create policy customer_insert_own on public.customer_designs for insert to authenticated with check (customer_id = auth.uid());
create policy customer_update_own on public.customer_designs for update to authenticated using (customer_id = auth.uid()) with check (customer_id = auth.uid());
create policy customer_delete_own on public.customer_designs for delete to authenticated using (customer_id = auth.uid());
create policy customer_select_own on public.customer_proofs for select to authenticated using (customer_id = auth.uid());
create policy customer_update_own on public.customer_proofs for update to authenticated using (customer_id = auth.uid()) with check (customer_id = auth.uid());
create policy customer_select_own on public.customer_payments for select to authenticated using (customer_id = auth.uid());
create policy customer_select_own on public.customer_addresses for select to authenticated using (customer_id = auth.uid());
create policy customer_insert_own on public.customer_addresses for insert to authenticated with check (customer_id = auth.uid());
create policy customer_update_own on public.customer_addresses for update to authenticated using (customer_id = auth.uid()) with check (customer_id = auth.uid());
create policy customer_delete_own on public.customer_addresses for delete to authenticated using (customer_id = auth.uid());
create policy customer_select_own on public.customer_support_tickets for select to authenticated using (customer_id = auth.uid());
create policy customer_insert_own on public.customer_support_tickets for insert to authenticated with check (customer_id = auth.uid());
create policy customer_select_own on public.customer_support_messages for select to authenticated using (exists (select 1 from public.customer_support_tickets t where t.id = ticket_id and t.customer_id = auth.uid()));
create policy customer_insert_own on public.customer_support_messages for insert to authenticated with check (sender_id = auth.uid() and exists (select 1 from public.customer_support_tickets t where t.id = ticket_id and t.customer_id = auth.uid()));

grant select on public.customer_orders, public.customer_order_items, public.customer_proofs, public.customer_payments, public.customer_support_tickets, public.customer_support_messages to authenticated;
grant select, insert, update, delete on public.customer_designs, public.customer_addresses to authenticated;
grant insert on public.customer_support_tickets, public.customer_support_messages to authenticated;
