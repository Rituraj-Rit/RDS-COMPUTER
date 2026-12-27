create table if not exists public.admin_business_settings (
  id smallint primary key default 1 check (id = 1),
  clerk_user_id text,
  business_name text not null default '' check (char_length(business_name) <= 120),
  full_name text not null default '' check (char_length(full_name) <= 80),
  mobile_number text not null default '' check (char_length(mobile_number) <= 24),
  whatsapp_number text not null default '' check (char_length(whatsapp_number) <= 24),
  alternate_phone text not null default '' check (char_length(alternate_phone) <= 24),
  profile_photo_url text not null default '' check (char_length(profile_photo_url) <= 500),
  business_logo_url text not null default '' check (char_length(business_logo_url) <= 500),
  tagline text not null default '' check (char_length(tagline) <= 140),
  description text not null default '' check (char_length(description) <= 1500),
  address text not null default '' check (char_length(address) <= 300),
  landmark text not null default '' check (char_length(landmark) <= 140),
  city text not null default '' check (char_length(city) <= 80),
  state text not null default '' check (char_length(state) <= 80),
  pin_code text not null default '' check (char_length(pin_code) <= 12),
  country text not null default '' check (char_length(country) <= 80),
  gst_number text not null default '' check (char_length(gst_number) <= 20),
  registration_number text not null default '' check (char_length(registration_number) <= 60),
  support_phone text not null default '' check (char_length(support_phone) <= 24),
  support_whatsapp text not null default '' check (char_length(support_whatsapp) <= 24),
  support_email text not null default '' check (char_length(support_email) <= 120),
  google_maps_url text not null default '' check (char_length(google_maps_url) <= 500),
  website_url text not null default '' check (char_length(website_url) <= 500),
  opening_time text not null default '' check (char_length(opening_time) <= 40),
  closing_time text not null default '' check (char_length(closing_time) <= 40),
  weekly_holiday text not null default '' check (char_length(weekly_holiday) <= 40),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists admin_business_settings_set_updated_at on public.admin_business_settings;
create trigger admin_business_settings_set_updated_at
before update on public.admin_business_settings
for each row execute function public.set_updated_at();

alter table public.admin_business_settings enable row level security;

revoke all on table public.admin_business_settings
  from public, anon, authenticated, service_role;
grant select, insert, update on table public.admin_business_settings to service_role;

insert into public.admin_business_settings (id)
values (1)
on conflict (id) do nothing;

notify pgrst, 'reload schema';
