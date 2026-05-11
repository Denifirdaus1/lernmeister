import 'server-only';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import type { User, SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase/types';
import { ActionError, type ActionResult } from '@/lib/action-result';

type ActionContext = {
  user: User;
  supabase: SupabaseClient<Database>;
};

type ActionHandler<TInput, TResult> = (
  input: TInput,
  ctx: ActionContext,
) => Promise<TResult>;

/**
 * Wraps a server action with auth + Zod validation, returning a serializable
 * discriminated union (`ActionResult<T>`).
 *
 * Handlers may throw `ActionError(code, message)` for expected domain errors;
 * the wrapper converts them to `{ ok: false, code, message }`.
 *
 * Unexpected errors propagate (Next.js 500) — those are bugs.
 *
 * Usage:
 *   export const myAction = action(z.object({ name: z.string() }),
 *     async ({ name }, { user, supabase }) => { ...; return { id }; });
 *   // Client:
 *   const r = await myAction({ name }); if (!r.ok) ...; r.data.id;
 */
export function action<TSchema extends z.ZodTypeAny, TResult>(
  schema: TSchema,
  handler: ActionHandler<z.infer<TSchema>, TResult>,
) {
  return async (rawInput: unknown): Promise<ActionResult<TResult>> => {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { ok: false, code: 'unauthorized' };
    }

    const parsed = schema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        code: 'invalid-input',
        message: parsed.error.issues.map((i) => i.message).join('; '),
      };
    }

    try {
      const data = await handler(parsed.data, { user, supabase });
      return { ok: true, data };
    } catch (err) {
      if (err instanceof ActionError) {
        return { ok: false, code: err.code, message: err.message };
      }
      throw err;
    }
  };
}

export { ActionError } from '@/lib/action-result';
