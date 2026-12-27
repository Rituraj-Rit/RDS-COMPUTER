alter table public.admins
  add column if not exists clerk_user_id text;

alter table public.admins
  alter column password_hash drop not null;

create unique index if not exists admins_clerk_user_id_unique_idx
  on public.admins(clerk_user_id)
  where clerk_user_id is not null;

create or replace function public.is_clerk_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
set row_security = off
as $$
  select exists (
    select 1
    from public.admins
    where clerk_user_id = (select auth.jwt() ->> 'sub')
  );
$$;

revoke all on function public.is_clerk_admin() from public, anon;
grant execute on function public.is_clerk_admin() to authenticated;

drop policy if exists "Catalog categories are publicly readable" on public.categories;
create policy "Catalog categories are publicly readable"
  on public.categories for select
  to anon, authenticated
  using (true);

drop policy if exists "Catalog products are publicly readable" on public.products;
create policy "Catalog products are publicly readable"
  on public.products for select
  to anon, authenticated
  using (true);

drop policy if exists "Clerk admins can insert categories" on public.categories;
create policy "Clerk admins can insert categories"
  on public.categories for insert
  to authenticated
  with check ((select public.is_clerk_admin()));

drop policy if exists "Clerk admins can update categories" on public.categories;
create policy "Clerk admins can update categories"
  on public.categories for update
  to authenticated
  using ((select public.is_clerk_admin()))
  with check ((select public.is_clerk_admin()));

drop policy if exists "Clerk admins can delete categories" on public.categories;
create policy "Clerk admins can delete categories"
  on public.categories for delete
  to authenticated
  using ((select public.is_clerk_admin()));

drop policy if exists "Clerk admins can insert products" on public.products;
create policy "Clerk admins can insert products"
  on public.products for insert
  to authenticated
  with check ((select public.is_clerk_admin()));

drop policy if exists "Clerk admins can update products" on public.products;
create policy "Clerk admins can update products"
  on public.products for update
  to authenticated
  using ((select public.is_clerk_admin()))
  with check ((select public.is_clerk_admin()));

drop policy if exists "Clerk admins can delete products" on public.products;
create policy "Clerk admins can delete products"
  on public.products for delete
  to authenticated
  using ((select public.is_clerk_admin()));

grant select on public.categories, public.products to anon, authenticated;
grant insert, update, delete on public.categories, public.products to authenticated;
grant execute on function public.search_catalog_products(text, text, boolean, text, integer, integer)
  to anon, authenticated;

notify pgrst, 'reload schema';
