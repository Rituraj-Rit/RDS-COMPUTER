create table if not exists public.admins (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 80),
  email text not null unique
    check (email = lower(email) and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  password_hash text not null
    check (password_hash ~ '^\$2[aby]\$[0-9]{2}\$[./A-Za-z0-9]{53}$'),
  token_version integer not null default 0 check (token_version >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 60),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text not null default '' check (char_length(description) <= 240),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 120),
  brand text not null default '' check (char_length(brand) <= 60),
  category_id uuid not null references public.categories(id) on delete restrict,
  description text not null default '' check (char_length(description) <= 3000),
  selling_price numeric(12, 2) not null check (selling_price >= 0),
  original_price numeric(12, 2) check (original_price is null or original_price >= 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  availability text generated always as (
    case when stock_quantity > 0 then 'Available' else 'Out of Stock' end
  ) stored,
  featured boolean not null default false,
  images jsonb not null default '[]'::jsonb check (jsonb_typeof(images) = 'array'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_login_challenges (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.admins(id) on delete cascade,
  otp_hash char(64) not null,
  otp_expires_at timestamptz not null,
  challenge_expires_at timestamptz not null,
  attempt_count smallint not null default 0 check (attempt_count between 0 and 5),
  resend_count smallint not null default 0 check (resend_count between 0 and 3),
  last_sent_at timestamptz not null default now(),
  consumed_at timestamptz,
  invalidated_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists products_category_id_idx on public.products(category_id);
create index if not exists products_created_at_idx on public.products(created_at desc);
create index if not exists products_featured_created_idx on public.products(featured, created_at desc);
create index if not exists products_stock_quantity_idx on public.products(stock_quantity);
create index if not exists categories_name_idx on public.categories(name);
create index if not exists admin_login_challenges_admin_id_idx on public.admin_login_challenges(admin_id);
create index if not exists admin_login_challenges_expiry_idx on public.admin_login_challenges(challenge_expires_at);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists admins_set_updated_at on public.admins;
create trigger admins_set_updated_at before update on public.admins
for each row execute function public.set_updated_at();

drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at before update on public.categories
for each row execute function public.set_updated_at();

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products
for each row execute function public.set_updated_at();

alter table public.admins enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.admin_login_challenges enable row level security;

revoke all on public.admins, public.categories, public.products, public.admin_login_challenges
from anon, authenticated;
grant all on public.admins, public.categories, public.products, public.admin_login_challenges
to service_role;

create or replace function public.create_initial_admin(
  p_name text,
  p_email text,
  p_password_hash text,
  p_id uuid default gen_random_uuid()
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_id uuid;
begin
  perform pg_advisory_xact_lock(1102059032);
  if exists (select 1 from public.admins) then
    raise exception 'An admin account already exists.' using errcode = '23505';
  end if;

  insert into public.admins (id, name, email, password_hash)
  values (p_id, p_name, lower(btrim(p_email)), p_password_hash)
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.create_admin_login_challenge(
  p_admin_id uuid,
  p_challenge_id uuid,
  p_otp_hash text
)
returns table (challenge_id uuid, challenge_expires_at timestamptz)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_id uuid;
  v_expiry timestamptz;
begin
  delete from public.admin_login_challenges
  where challenge_expires_at < now() - interval '1 day';

  perform id from public.admins where id = p_admin_id for update;
  if not found then
    raise exception 'Admin account not found.' using errcode = 'P0002';
  end if;

  update public.admin_login_challenges
  set invalidated_at = now(), otp_hash = repeat('0', 64)
  where admin_id = p_admin_id and consumed_at is null and invalidated_at is null;

  insert into public.admin_login_challenges as challenge (
    id, admin_id, otp_hash, otp_expires_at, challenge_expires_at
  ) values (
    p_challenge_id, p_admin_id, p_otp_hash, now() + interval '5 minutes', now() + interval '15 minutes'
  )
  returning challenge.id, challenge.challenge_expires_at into v_id, v_expiry;

  return query select v_id, v_expiry;
end;
$$;

create or replace function public.resend_admin_login_otp(
  p_challenge_id uuid,
  p_admin_id uuid,
  p_otp_hash text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_challenge public.admin_login_challenges%rowtype;
  v_retry_seconds integer;
  v_resends_in_window integer;
begin
  perform id from public.admins where id = p_admin_id for update;
  if not found then
    return jsonb_build_object('status', 'invalid');
  end if;

  select * into v_challenge
  from public.admin_login_challenges
  where id = p_challenge_id and admin_id = p_admin_id
  for update;

  if not found
    or v_challenge.consumed_at is not null
    or v_challenge.invalidated_at is not null
    or v_challenge.challenge_expires_at <= now()
    or v_challenge.attempt_count >= 5 then
    return jsonb_build_object('status', 'invalid');
  end if;

  v_retry_seconds := greatest(0, ceil(extract(epoch from (v_challenge.last_sent_at + interval '60 seconds' - now())))::integer);
  if v_retry_seconds > 0 then
    return jsonb_build_object('status', 'cooldown', 'retryAfterSeconds', v_retry_seconds);
  end if;

  select coalesce(sum(resend_count), 0)::integer into v_resends_in_window
  from public.admin_login_challenges
  where admin_id = p_admin_id and created_at >= now() - interval '15 minutes';
  if v_resends_in_window >= 3 then
    return jsonb_build_object('status', 'limit');
  end if;

  update public.admin_login_challenges
  set otp_hash = p_otp_hash,
      otp_expires_at = now() + interval '5 minutes',
      resend_count = resend_count + 1,
      last_sent_at = now()
  where id = p_challenge_id;

  return jsonb_build_object('status', 'sent');
end;
$$;

create or replace function public.consume_admin_login_otp(
  p_challenge_id uuid,
  p_admin_id uuid,
  p_otp_hash text
)
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_challenge public.admin_login_challenges%rowtype;
begin
  perform id from public.admins where id = p_admin_id for update;
  if not found then
    return 'expired';
  end if;

  select * into v_challenge
  from public.admin_login_challenges
  where id = p_challenge_id and admin_id = p_admin_id
  for update;

  if not found
    or v_challenge.consumed_at is not null
    or v_challenge.invalidated_at is not null
    or v_challenge.challenge_expires_at <= now()
    or v_challenge.otp_expires_at <= now() then
    return 'expired';
  end if;
  if v_challenge.attempt_count >= 5 then
    return 'locked';
  end if;

  if v_challenge.otp_hash = p_otp_hash then
    update public.admin_login_challenges
    set consumed_at = now(), otp_hash = repeat('0', 64)
    where id = p_challenge_id;
    return 'verified';
  end if;

  update public.admin_login_challenges
  set attempt_count = attempt_count + 1,
      invalidated_at = case when attempt_count + 1 >= 5 then now() else invalidated_at end
  where id = p_challenge_id;

  if v_challenge.attempt_count + 1 >= 5 then
    return 'locked';
  end if;
  return 'invalid';
end;
$$;

create or replace function public.get_admin_dashboard_stats()
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'totalProducts', (select count(*) from public.products),
    'availableProducts', (select count(*) from public.products where stock_quantity > 0),
    'outOfStockProducts', (select count(*) from public.products where stock_quantity = 0),
    'totalCategories', (select count(*) from public.categories),
    'categoryBreakdown', coalesce((
      select jsonb_agg(
        jsonb_build_object('name', grouped.name, 'count', grouped.count, 'available', grouped.available)
        order by grouped.count desc, grouped.name
      )
      from (
        select c.name, count(p.id) as count,
          count(p.id) filter (where p.stock_quantity > 0) as available
        from public.categories c
        left join public.products p on p.category_id = c.id
        group by c.id, c.name
      ) grouped
    ), '[]'::jsonb)
  );
$$;

create or replace function public.search_catalog_products(
  p_search text default null,
  p_category text default null,
  p_featured boolean default null,
  p_availability text default null,
  p_limit integer default 24,
  p_offset integer default 0
)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with filtered as (
    select p.*, c.name as category_name, c.slug as category_slug
    from public.products p
    join public.categories c on c.id = p.category_id
    where (
      nullif(btrim(p_search), '') is null
      or strpos(lower(p.name), lower(btrim(p_search))) > 0
      or strpos(lower(p.brand), lower(btrim(p_search))) > 0
      or strpos(lower(c.name), lower(btrim(p_search))) > 0
    )
      and (
        nullif(btrim(p_category), '') is null
        or p.category_id::text = btrim(p_category)
        or c.slug = lower(btrim(p_category))
      )
      and (p_featured is null or p.featured = p_featured)
      and (
        nullif(p_availability, '') is null
        or (p_availability = 'available' and p.stock_quantity > 0)
        or (p_availability = 'out-of-stock' and p.stock_quantity = 0)
      )
  ),
  page_rows as (
    select * from filtered
    order by created_at desc, id
    limit least(greatest(coalesce(p_limit, 24), 1), 60)
    offset greatest(coalesce(p_offset, 0), 0)
  )
  select jsonb_build_object(
    'products', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', row.id,
          '_id', row.id,
          'name', row.name,
          'brand', row.brand,
          'category', jsonb_build_object(
            'id', row.category_id,
            '_id', row.category_id,
            'name', row.category_name,
            'slug', row.category_slug
          ),
          'description', row.description,
          'price', row.selling_price,
          'originalPrice', row.original_price,
          'stockQuantity', row.stock_quantity,
          'availability', row.availability,
          'featured', row.featured,
          'images', row.images,
          'createdAt', row.created_at,
          'updatedAt', row.updated_at
        )
        order by row.created_at desc, row.id
      )
      from page_rows row
    ), '[]'::jsonb),
    'total', (select count(*) from filtered),
    'page', greatest(coalesce(p_offset, 0), 0) / least(greatest(coalesce(p_limit, 24), 1), 60) + 1,
    'pages', ceil(
      (select count(*)::numeric from filtered)
      / least(greatest(coalesce(p_limit, 24), 1), 60)
    )::integer
  );
$$;

revoke execute on function public.create_initial_admin(text, text, text, uuid) from public, anon, authenticated;
revoke execute on function public.create_admin_login_challenge(uuid, uuid, text) from public, anon, authenticated;
revoke execute on function public.resend_admin_login_otp(uuid, uuid, text) from public, anon, authenticated;
revoke execute on function public.consume_admin_login_otp(uuid, uuid, text) from public, anon, authenticated;
revoke execute on function public.get_admin_dashboard_stats() from public, anon, authenticated;
revoke execute on function public.search_catalog_products(text, text, boolean, text, integer, integer) from public, anon, authenticated;
grant execute on function public.create_initial_admin(text, text, text, uuid) to service_role;
grant execute on function public.create_admin_login_challenge(uuid, uuid, text) to service_role;
grant execute on function public.resend_admin_login_otp(uuid, uuid, text) to service_role;
grant execute on function public.consume_admin_login_otp(uuid, uuid, text) to service_role;
grant execute on function public.get_admin_dashboard_stats() to service_role;
grant execute on function public.search_catalog_products(text, text, boolean, text, integer, integer) to service_role;

notify pgrst, 'reload schema';
