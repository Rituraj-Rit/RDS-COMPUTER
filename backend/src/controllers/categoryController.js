import { publicSupabase } from '../config/supabase.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { isUuid, mapCategory, throwDatabaseError } from '../utils/database.js';
import { toSlug } from '../utils/slug.js';

export function categoryInput(body = {}) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const slug = toSlug(name);
  if (name.length < 2 || name.length > 60) {
    throw Object.assign(new Error('Category name must be between 2 and 60 characters.'), { status: 400 });
  }
  if (!slug) {
    throw Object.assign(new Error('Category name must contain letters or numbers.'), { status: 400 });
  }
  if (description.length > 240) {
    throw Object.assign(new Error('Category description must not exceed 240 characters.'), { status: 400 });
  }
  return { name, slug, description };
}

export const listCategories = asyncHandler(async (req, res) => {
  const { data, error } = await publicSupabase.from('categories').select('*').order('name', { ascending: true });
  throwDatabaseError(error);
  res.json(data.map(mapCategory));
});

export const getCategoryUsage = asyncHandler(async (req, res) => {
  if (!isUuid(req.params.id)) return res.status(400).json({ message: 'Invalid category identifier.' });
  const { count, error } = await req.adminSupabase
    .from('products')
    .select('id', { count: 'exact', head: true })
    .eq('category_id', req.params.id);
  throwDatabaseError(error);
  res.json({ categoryId: req.params.id, productCount: count || 0 });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { data, error } = await req.adminSupabase
    .from('categories')
    .insert(categoryInput(req.body))
    .select('*')
    .single();
  throwDatabaseError(error);
  res.status(201).json(mapCategory(data));
});

export const updateCategory = asyncHandler(async (req, res) => {
  if (!isUuid(req.params.id)) return res.status(400).json({ message: 'Invalid category identifier.' });
  const { data, error } = await req.adminSupabase
    .from('categories')
    .update(categoryInput(req.body))
    .eq('id', req.params.id)
    .select('*')
    .maybeSingle();
  throwDatabaseError(error);
  if (!data) return res.status(404).json({ message: 'Category not found.' });
  res.json(mapCategory(data));
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const id = req.params.id;
  if (!isUuid(id)) return res.status(400).json({ message: 'Invalid category identifier.' });

  const reassignTo = typeof req.body?.reassignTo === 'string'
    ? req.body.reassignTo.trim()
    : typeof req.query?.reassignTo === 'string'
      ? req.query.reassignTo.trim()
      : '';

  if (reassignTo) {
    if (!isUuid(reassignTo)) {
      return res.status(400).json({ message: 'Select a valid target category for reassignment.' });
    }
    if (reassignTo === id) {
      return res.status(400).json({ message: 'Choose a different category to reassign products to.' });
    }

    const { data: rpcData, error: rpcError } = await req.adminSupabase.rpc('reassign_and_delete_category', {
      p_source_id: id,
      p_target_id: reassignTo
    });

    if (!rpcError) {
      return res.json({
        message: 'Products reassigned and category deleted.',
        ...(rpcData || {})
      });
    }

    if (rpcError.code === 'P0002') {
      return res.status(404).json({ message: rpcError.message || 'Category not found.' });
    }
    if (rpcError.code !== 'PGRST202') {
      throwDatabaseError(rpcError);
    }

    // Fallback when RPC function is not yet migrated in Supabase
    const { data: targetCat, error: targetErr } = await req.adminSupabase
      .from('categories')
      .select('id')
      .eq('id', reassignTo)
      .maybeSingle();
    throwDatabaseError(targetErr);
    if (!targetCat) return res.status(404).json({ message: 'Target category not found.' });

    const { error: updateErr } = await req.adminSupabase
      .from('products')
      .update({ category_id: reassignTo })
      .eq('category_id', id);
    throwDatabaseError(updateErr);
  } else {
    const { count, error: countError } = await req.adminSupabase
      .from('products')
      .select('id', { count: 'exact', head: true })
      .eq('category_id', id);
    throwDatabaseError(countError);

    if ((count || 0) > 0) {
      return res.status(409).json({
        message: `${count} product(s) are linked to this category. Reassign them to another category before deleting.`,
        productCount: count
      });
    }
  }

  const { data, error } = await req.adminSupabase
    .from('categories')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle();
  if (error?.code === '23503') {
    return res.status(409).json({ message: 'Move or delete this category’s products before deleting it.' });
  }
  throwDatabaseError(error);
  if (!data) return res.status(404).json({ message: 'Category not found.' });
  res.json({ message: 'Category deleted.' });
});
