do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.admin_settings'::regclass
      and conname = 'admin_settings_fixed_admin_email_check'
  ) then
    alter table public.admin_settings
      add constraint admin_settings_fixed_admin_email_check
      check (
        admin_email is null
        or lower(btrim(admin_email)) = 'rdscomputer44@gmail.com'
      ) not valid;
  end if;
end;
$$;

notify pgrst, 'reload schema';
