-- TECWISE.LK ADMIN PORTAL SECURITY SETUP
-- Run this in Supabase SQL Editor AFTER creating the products table.
-- 1) Create your admin user in Supabase Dashboard > Authentication > Users.
-- 2) Copy that user's UUID and replace TecWise8b40722a-51ef-4e7b-8a68-a35afe1151d1 below.
-- 3) Run this entire script.

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- No direct public access to the admin allow-list.
revoke all on table public.admin_users from anon, authenticated;

create or replace function public.is_tecwise_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_tecwise_admin() from public;
grant execute on function public.is_tecwise_admin() to authenticated;

-- Admins can manage every product. Existing public SELECT policy remains
-- so storefront visitors can read active products only.
drop policy if exists "Admins can manage products" on public.products;
create policy "Admins can manage products"
on public.products
for all
to authenticated
using (public.is_tecwise_admin())
with check (public.is_tecwise_admin());

-- Add the authorised admin account here after creating it in Authentication.
insert into public.admin_users (user_id)
values ('TecWise8b40722a-51ef-4e7b-8a68-a35afe1151d1')
on conflict (user_id) do nothing;
