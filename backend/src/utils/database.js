import { getNetworkErrorCode, isNetworkFailure } from './retryingFetch.js';

export function throwDatabaseError(error, message = 'A database operation failed.') {
  if (!error) return;
  if (process.env.NODE_ENV !== 'production') {
    console.error('[Supabase Error]', {
      code: error.code || null,
      message: error.message || null,
      details: error.details || null,
      hint: error.hint || null,
      status: error.status || null
    });
  }
  const networkFailure = isNetworkFailure(error);
  const schemaUnavailable = error.code === 'PGRST205' || error.code === 'PGRST204';
  const unauthorized = error.status === 401 || error.code === 'PGRST301';
  const forbidden = error.status === 403 || error.code === '42501';
  const invalidInput = ['22P02', '23514'].includes(error.code);
  const publicMessage = error.code === '23505'
    ? 'A record with that value already exists.'
    : error.code === '23503'
      ? 'This record is referenced by another record.'
      : schemaUnavailable
        ? 'The Supabase database schema is unavailable. Apply the database migrations or reload the schema cache.'
        : networkFailure
          ? `Supabase is temporarily unavailable${getNetworkErrorCode(error) ? ` (${getNetworkErrorCode(error)})` : ''}. Please retry the request.`
          : unauthorized
            ? 'A valid authentication token is required.'
            : forbidden
              ? 'You are not authorized to perform this database operation.'
              : invalidInput
                ? 'The request contains an invalid database value.'
                : message;
  const status = error.code === '23505' || error.code === '23503'
    ? 409
    : schemaUnavailable || networkFailure
      ? 503
      : unauthorized
        ? 401
        : forbidden
          ? 403
          : invalidInput
            ? 400
            : Number.isInteger(error.status) && error.status >= 400 && error.status < 500
              ? error.status
              : 500;
  const failure = new Error(publicMessage, { cause: error });
  failure.status = status;
  if (status >= 500) failure.publicMessage = publicMessage;
  throw failure;
}

export function isUuid(value) {
  return typeof value === 'string'
    && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export function mapCategory(row) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function mapProduct(row) {
  if (!row) return null;
  const category = row.category || row.categories;
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    brand: row.brand || '',
    category: category
      ? {
          _id: category.id,
          id: category.id,
          name: category.name,
          slug: category.slug
        }
      : row.category_id,
    description: row.description || '',
    price: Number(row.selling_price),
    originalPrice: row.original_price === null ? null : Number(row.original_price),
    stockQuantity: row.stock_quantity,
    availability: row.availability,
    featured: row.featured,
    images: row.images || [],
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}
