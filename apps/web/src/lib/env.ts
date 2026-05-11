import { z } from 'zod';

/**
 * Client-safe environment.
 *
 * Next.js inlines literal references to `process.env.NEXT_PUBLIC_*` at build
 * time. We MUST list each var explicitly below — passing `process.env` as a
 * whole object would fail in the browser bundle (it isn't a real object there).
 *
 * Importing this file from client code is safe. For server-only secrets,
 * import from `@/lib/env.server` instead.
 */
const clientEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  NEXT_PUBLIC_APP_URL: z.string().url(),
});

const result = clientEnvSchema.safeParse({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
});

if (!result.success) {
  const issues = result.error.issues
    .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
    .join('\n');
  throw new Error(
    `\n❌ Invalid public environment variables:\n${issues}\n\n` +
      `Check apps/web/.env.local against apps/web/.env.local.example.\n`,
  );
}

export const clientEnv = result.data;
