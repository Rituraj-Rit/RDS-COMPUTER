import { supabase } from './supabase.js';
import { getNetworkErrorCode, isNetworkFailure } from '../utils/retryingFetch.js';

async function checkTable(table, column, migrationPath, limit) {
  try {
    const { error } = await supabase.from(table).select(column).limit(limit);
    if (error) throw error;
  } catch (error) {
    if (['PGRST204', 'PGRST205'].includes(error?.code)) {
      throw new Error(
        `Supabase startup check failed: public.${table}.${column} is unavailable in the PostgREST schema cache (${error.code}). Apply ${migrationPath}. If the table or column already exists, run NOTIFY pgrst, 'reload schema'; in the Supabase SQL Editor.`,
        { cause: error }
      );
    }

    const networkCode = getNetworkErrorCode(error);
    const reason = isNetworkFailure(error)
      ? `network request failed${networkCode ? ` (${networkCode})` : ''}`
      : error?.message || 'Unknown Supabase error.';
    throw new Error(`Supabase startup check failed for public.${table}: ${reason}`, { cause: error });
  }
}

export async function connectDatabase() {
  await checkTable(
    'categories',
    'id',
    'backend/supabase/migrations/20260311000000_initial_schema.sql',
    1
  );
  await checkTable(
    'admin_settings',
    'admin_email',
    'backend/supabase/migrations/20261227000200_admin_email_assignment.sql',
    0
  );
  console.log('Supabase connection and required tables verified.');
}
