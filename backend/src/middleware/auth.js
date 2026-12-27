import { clerkClient, getAuth } from '@clerk/express';
import { supabase } from '../config/supabase.js';
import { createRequireAdmin } from './requireAdminFactory.js';

export const requireAdmin = createRequireAdmin({
  getAuthFn: getAuth,
  clerk: clerkClient,
  db: supabase
});
