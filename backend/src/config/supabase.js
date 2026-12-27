import { createClient } from '@supabase/supabase-js';
import { createRetryingFetch } from '../utils/retryingFetch.js';

const url = process.env.SUPABASE_URL?.trim();
const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY?.trim();
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
const fetchWithRetry = createRetryingFetch();

if (!url || !publishableKey || !serviceRoleKey) {
  throw new Error('SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, and SUPABASE_SERVICE_ROLE_KEY must be configured in backend/.env.');
}

export const supabase = createClient(url, serviceRoleKey, {
  global: { fetch: fetchWithRetry },
  auth: {
    autoRefreshToken: false,
    detectSessionInUrl: false,
    persistSession: false
  }
});

export const publicSupabase = createClient(url, publishableKey, {
  global: { fetch: fetchWithRetry },
  auth: {
    autoRefreshToken: false,
    detectSessionInUrl: false,
    persistSession: false
  }
});

export function createRequestSupabase(accessToken) {
  return createClient(url, publishableKey, {
    global: { fetch: fetchWithRetry },
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false
    },
    accessToken: async () => accessToken || null
  });
}
