import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { env } from '@/lib/env.server';
import type { Database } from './types';

/**
 * Supabase client with service_role privileges.
 *
 * ⚠️ SERVER-ONLY. Bypasses RLS. Use with extreme care.
 *
 * Valid use cases:
 *   - Edge Functions performing trusted background work (e.g. AI extraction pipeline).
 *   - Admin-only API routes where user ownership is validated at the app layer.
 *
 * MUST NEVER be imported from client components or edge middleware.
 */
export function createServiceClient() {
  if (!env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error(
      'SUPABASE_SERVICE_ROLE_KEY is not set. Set it in .env.local before calling createServiceClient().',
    );
  }

  return createSupabaseClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    },
  );
}
