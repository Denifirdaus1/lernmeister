import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { env } from '@/lib/env.server';
import type { Database } from './types';

/**
 * Supabase client for use in Server Components, Route Handlers, and Server Actions.
 * Reads & refreshes session via Next.js cookies() API.
 *
 * Usage:
 *   const supabase = await createClient();
 *   const { data: { user } } = await supabase.auth.getUser();
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Called from a Server Component; cookies can only be set in Route Handlers
            // or Server Actions. The middleware refreshes sessions, so this is safe to ignore.
          }
        },
      },
    },
  );
}

/**
 * Returns the current authenticated user or null.
 * Safe to call from Server Components.
 */
export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}
