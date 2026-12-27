import axios from 'axios';
import { getClerkToken } from './authToken.js';
import { supabase } from './supabase.js';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 30000,
});

api.interceptors.request.use(async (config) => {
  const authorization = config.headers.get?.('Authorization')
    || config.headers.Authorization
    || config.headers.authorization;
  if (authorization) return config;

  const token = await getClerkToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    delete config.headers.Authorization;
  }
  return config;
});

const responseCache = new Map();
const inflightRequests = new Map();

function buildCacheKey(url, params = {}) {
  const sorted = Object.keys(params)
    .sort()
    .reduce((acc, key) => {
      if (params[key] !== undefined && params[key] !== '') {
        acc[key] = params[key];
      }
      return acc;
    }, {});
  return `${url}?${JSON.stringify(sorted)}`;
}

export async function cachedGet(url, params = {}, ttlMs = 45000) {
  const key = buildCacheKey(url, params);
  const cached = responseCache.get(key);
  if (cached && Date.now() - cached.ts < ttlMs) {
    return cached.data;
  }
  if (inflightRequests.has(key)) {
    return inflightRequests.get(key);
  }
  const request = fetchCatalog(url, params)
    .then((data) => {
      responseCache.set(key, { data, ts: Date.now() });
      return data;
    })
    .finally(() => {
      inflightRequests.delete(key);
    });

  inflightRequests.set(key, request);
  return request;
}

async function fetchCatalog(url, params) {
  if (url === '/categories') {
    const { data, error } = await supabase.from('categories').select('*').order('name');
    if (error) throw error;
    return data.map((category) => ({
      ...category,
      _id: category.id,
      createdAt: category.created_at,
      updatedAt: category.updated_at
    }));
  }

  if (url === '/products') {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.min(60, Math.max(1, Number(params.limit) || 24));
    const { data, error } = await supabase.rpc('search_catalog_products', {
      p_search: params.search || null,
      p_category: params.category || null,
      p_featured: params.featured === undefined ? null : params.featured === true || params.featured === 'true',
      p_availability: params.availability || null,
      p_limit: limit,
      p_offset: (page - 1) * limit
    });
    if (error) throw error;
    return data;
  }

  const productId = /^\/products\/([^/]+)$/.exec(url)?.[1];
  if (productId) {
    const { data, error } = await supabase
      .from('products')
      .select('*,category:categories!products_category_id_fkey(id,name,slug)')
      .eq('id', productId)
      .maybeSingle();
    if (error) throw error;
    if (!data) throw Object.assign(new Error('Product not found.'), { response: { status: 404 } });
    return {
      ...data,
      _id: data.id,
      category: data.category
        ? { ...data.category, _id: data.category.id }
        : data.category_id,
      price: Number(data.selling_price),
      originalPrice: data.original_price === null ? null : Number(data.original_price),
      stockQuantity: data.stock_quantity,
      createdAt: data.created_at,
      updatedAt: data.updated_at
    };
  }

  const { data } = await api.get(url, { params });
  return data;
}

export function invalidateApiCache() {
  responseCache.clear();
}

export function prefetchStoreData() {
  cachedGet('/categories', {}, 0).catch(() => {});
  cachedGet('/products', { limit: 60 }, 0).catch(() => {});
}

export function getErrorMessage(error) {
  return error.response?.data?.message || error.message || 'Something went wrong. Please try again.';
}

export default api;
