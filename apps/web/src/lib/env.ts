import { z } from 'zod';

/**
 * Server-side environment schema.
 * Validated once at import time — fail-fast on missing/invalid vars.
 *
 * Import ONLY from server-side code (Server Components, Route Handlers,
 * Server Actions, Edge Functions). Do not import from client components.
 */
const serverEnvSchema = z.object({
  // Public (also available client-side, but validated here for completeness)
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  NEXT_PUBLIC_APP_URL: z.string().url(),

  // Server-only secrets
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  OPENAI_API_KEY: z.string().min(1).optional(),
  OPENAI_MODEL: z.string().min(1).default('gpt-5'),

  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
});

/**
 * Client-side environment schema.
 * Only NEXT_PUBLIC_* vars are accessible in the browser.
 */
const clientEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  NEXT_PUBLIC_APP_URL: z.string().url(),
});

function parseEnv<T extends z.ZodTypeAny>(schema: T, source: Record<string, unknown>): z.infer<T> {
  const result = schema.safeParse(source);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
      .join('\n');
    throw new Error(
      `\n❌ Invalid environment variables:\n${issues}\n\n` +
        `Check apps/web/.env.local against apps/web/.env.local.example.\n`,
    );
  }
  return result.data;
}

/**
 * Server-side env. Safe to use in Server Components, Route Handlers, Server Actions.
 * Throws at import time if invalid.
 */
export const env = parseEnv(serverEnvSchema, process.env);

/**
 * Client-side env. Only contains NEXT_PUBLIC_* vars.
 * Next.js replaces these at build time for client bundles.
 */
export const clientEnv = parseEnv(clientEnvSchema, {
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
});
