create table if not exists public.admin_settings (
  id smallint primary key default 1 check (id = 1),
  clerk_user_id text unique,
  admin_email text,
  created_at timestamptz not null default now()
);

alter table public.admin_settings
  add column if not exists admin_email text;

alter table public.admin_settings
  alter column clerk_user_id drop not null;

create unique index if not exists admin_settings_singleton_idx
  on public.admin_settings ((true));

alter table public.admin_settings enable row level security;

revoke all on table public.admin_settings
  from public, anon, authenticated, service_role;
grant select, insert, update, delete on table public.admin_settings to service_role;

drop policy if exists "Clerk admins can insert categories" on public.categories;
drop policy if exists "Clerk admins can update categories" on public.categories;
drop policy if exists "Clerk admins can delete categories" on public.categories;
drop policy if exists "Clerk admins can insert products" on public.products;
drop policy if exists "Clerk admins can update products" on public.products;
drop policy if exists "Clerk admins can delete products" on public.products;

revoke all on table public.categories, public.products
  from public, anon, authenticated;
grant select on table public.categories, public.products
  to anon, authenticated;

drop function if exists public.is_clerk_admin();

notify pgrst, 'reload schema';
