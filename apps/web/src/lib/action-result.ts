/**
 * Shared, client-safe types and helpers for server-action results.
 *
 * Pattern: server actions return `ActionResult<T>` instead of throwing for
 * expected domain errors. Throwing is reserved for true programming bugs
 * which surface as Next.js 500s.
 */

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: string; message?: string };

/**
 * Domain error thrown inside a server action handler. The `action()` wrapper
 * converts these into `{ ok: false, code, message }` automatically.
 *
 * Lives in a client-safe module so client components can `instanceof`-check
 * locally if needed (rare — prefer reading `result.code`).
 */
export class ActionError extends Error {
  readonly code: string;

  constructor(code: string, message?: string) {
    super(message ?? code);
    this.name = 'ActionError';
    this.code = code;
  }
}
