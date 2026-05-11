export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly body?: unknown,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

type FetchOptions = RequestInit & {
  json?: unknown;
};

/**
 * Thin fetch wrapper.
 * - Sets Content-Type: application/json when `json` option is provided.
 * - Throws `HttpError` for non-2xx responses (body parsed as JSON when possible).
 */
export async function apiClient<T = unknown>(
  url: string,
  options: FetchOptions = {},
): Promise<T> {
  const { json, ...rest } = options;

  const headers = new Headers(rest.headers);
  if (json !== undefined) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(url, {
    ...rest,
    headers,
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  });

  if (!res.ok) {
    let body: unknown;
    try {
      body = await res.json();
    } catch {
      body = await res.text();
    }
    const message =
      typeof body === 'object' && body !== null && 'error' in body
        ? String((body as Record<string, unknown>).error)
        : `HTTP ${res.status}`;
    throw new HttpError(res.status, message, body);
  }

  const ct = res.headers.get('content-type') ?? '';
  if (ct.includes('application/json')) {
    return res.json() as Promise<T>;
  }
  return res.text() as unknown as T;
}
