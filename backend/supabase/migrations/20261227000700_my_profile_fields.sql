alter table public.admin_business_settings
  add column if not exists business_tagline text not null default '' check (char_length(business_tagline) <= 140),
  add column if not exists business_description text not null default '' check (char_length(business_description) <= 1500),
  add column if not exists landmark text not null default '' check (char_length(landmark) <= 140),
  add column if not exists website_url text not null default '' check (char_length(website_url) <= 500);

notify pgrst, 'reload schema';
