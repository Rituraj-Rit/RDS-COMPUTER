-- Ensure the singleton row (id = 1) in public.admin_settings has the fixed authorized admin email.
insert into public.admin_settings (id, admin_email)
values (1, 'rdscomputer44@gmail.com')
on conflict (id) do update
set admin_email = 'rdscomputer44@gmail.com'
where public.admin_settings.admin_email is null
   or lower(btrim(public.admin_settings.admin_email)) <> 'rdscomputer44@gmail.com';

-- Validate the fixed admin email constraint if it exists and is not yet validated.
do $$
begin
  if exists (
    select 1
    from pg_constraint
    where conrelid = 'public.admin_settings'::regclass
      and conname = 'admin_settings_fixed_admin_email_check'
      and not convalidated
  ) then
    alter table public.admin_settings
      validate constraint admin_settings_fixed_admin_email_check;
  end if;
end;
$$;

notify pgrst, 'reload schema';
