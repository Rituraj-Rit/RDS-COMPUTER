create or replace function public.reassign_and_delete_category(
  p_source_id uuid,
  p_target_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_reassigned integer := 0;
begin
  if p_source_id is null or p_target_id is null then
    raise exception 'Source and target category IDs are required.' using errcode = '22023';
  end if;

  if p_source_id = p_target_id then
    raise exception 'Choose a different category to reassign products to.' using errcode = '22023';
  end if;

  if not exists (select 1 from public.categories where id = p_source_id) then
    raise exception 'Category not found.' using errcode = 'P0002';
  end if;

  if not exists (select 1 from public.categories where id = p_target_id) then
    raise exception 'Target category not found.' using errcode = 'P0002';
  end if;

  update public.products
  set category_id = p_target_id
  where category_id = p_source_id;

  get diagnostics v_reassigned = row_count;

  delete from public.categories
  where id = p_source_id;

  return jsonb_build_object(
    'deletedId', p_source_id,
    'reassignedTo', p_target_id,
    'reassignedCount', v_reassigned
  );
end;
$$;

revoke execute on function public.reassign_and_delete_category(uuid, uuid) from public, anon, authenticated;
grant execute on function public.reassign_and_delete_category(uuid, uuid) to service_role;

notify pgrst, 'reload schema';
