import 'server-only';
import { z } from 'zod';

/**
 * Server-side environment schema.
 * Validated once at import time — fail-fast on missing/invalid vars.
 *
 * Import ONLY from server-side code (Server Components, Route Handlers,
 * Server Actions, Edge Middleware). The `server-only` import above causes
 * a build-time error if a client component tries to import this file.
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

// Treat empty strings (from `KEY=` lines in .env files) as missing,
// so optional + default schema rules behave intuitively.
const cleanedEnv = Object.fromEntries(
  Object.entries(process.env).map(([k, v]) => [k, v === '' ? undefined : v]),
);

const result = serverEnvSchema.safeParse(cleanedEnv);
if (!result.success) {
  const issues = result.error.issues
    .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
    .join('\n');
  throw new Error(
    `\n❌ Invalid server environment variables:\n${issues}\n\n` +
      `Check apps/web/.env.local against apps/web/.env.local.example.\n`,
  );
}

export const env = result.data;
