create table if not exists public.admin_settings (
  id smallint primary key default 1 check (id = 1),
  clerk_user_id text not null unique
    check (char_length(btrim(clerk_user_id)) > 0),
  created_at timestamptz not null default now()
);

alter table public.admin_settings enable row level security;

revoke all on table public.admin_settings
  from public, anon, authenticated, service_role;
grant select on table public.admin_settings to service_role;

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
    from public.admin_settings
    where clerk_user_id = (select auth.jwt() ->> 'sub')
  );
$$;

revoke all on function public.is_clerk_admin() from public, anon;
grant execute on function public.is_clerk_admin() to authenticated;

notify pgrst, 'reload schema';
