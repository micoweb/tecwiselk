-- TechWise.LK starter schema
-- Run this entire script in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'Accessories',
  description text not null default '',
  price numeric(12,2) not null check (price >= 0),
  old_price numeric(12,2) not null default 0,
  image_url text not null default '',
  stock integer not null default 0 check (stock >= 0),
  featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone text not null,
  email text,
  address text not null,
  city text not null,
  note text,
  items jsonb not null,
  total numeric(12,2) not null check (total >= 0),
  status text not null default 'pending' check (status in ('pending','confirmed','processing','shipped','completed','cancelled')),
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;
alter table public.orders enable row level security;

-- Public visitors can read active products only.
drop policy if exists "Public can view active products" on public.products;
create policy "Public can view active products" on public.products
for select to anon, authenticated using (is_active = true);

-- Public website checkout: visitors can submit orders, but cannot read them.
drop policy if exists "Public can place orders" on public.orders;
create policy "Public can place orders" on public.orders
for insert to anon, authenticated with check (
  length(trim(customer_name)) between 2 and 120
  and length(trim(phone)) between 7 and 30
  and length(trim(address)) between 5 and 500
  and length(trim(city)) between 2 and 100
  and total >= 0
);

-- Do not add public SELECT/UPDATE/DELETE policies for orders.
-- Manage orders from Supabase Dashboard or a protected admin application.

-- Example product. Replace image URL and details with your actual inventory.
insert into public.products (name, category, description, price, old_price, image_url, stock, featured)
values
('AirBeat Pro Earbuds','Earbuds','Immersive everyday audio in a compact wireless design.',8990,10990,'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=900&q=85',12,true),
('Studio Wireless Headphones','Headphones','Comfortable over-ear listening with a clean, modern profile.',14990,17990,'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85',8,true),
('PowerCore 20K','Power Banks','Reliable portable power for your everyday devices.',7990,8990,'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=900&q=85',15,true)
on conflict do nothing;
