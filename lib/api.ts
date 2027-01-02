import type { NextRequest } from 'next/server';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SYMBOL_RE = /^[A-Za-z0-9._-]{1,20}$/;

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** API key check. Keys live in the API_KEYS env var, comma-separated.
 *  Send as `x-api-key` header or `?api_key=` query param.
 *  If API_KEYS is unset, requests are allowed only outside production. */
export function requireKey(req: NextRequest) {
  const keys = (process.env.API_KEYS ?? '')
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);
  if (keys.length === 0) {
    if (process.env.NODE_ENV === 'production') {
      throw new ApiError(503, 'API keys are not configured on the server');
    }
    return;
  }
  const given =
    req.headers.get('x-api-key') ?? req.nextUrl.searchParams.get('api_key');
  if (!given || !keys.includes(given)) {
    throw new ApiError(401, 'Missing or invalid API key');
  }
}

export function parseDate(value: string | null, name: string): string | null {
  if (value == null || value === '') return null;
  if (!DATE_RE.test(value) || Number.isNaN(Date.parse(value))) {
    throw new ApiError(400, `${name} must be a date like 2026-08-26`);
  }
  return value;
}

export function parseSymbol(value: string): string {
  const s = decodeURIComponent(value).toUpperCase();
  if (!SYMBOL_RE.test(s)) throw new ApiError(400, 'Invalid symbol');
  return s;
}

export function parseLimit(value: string | null, def: number, max: number) {
  if (value == null || value === '') return def;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) {
    throw new ApiError(400, 'limit must be a positive integer');
  }
  return Math.min(n, max);
}

export function parseOrder(value: string | null): 'asc' | 'desc' {
  if (value == null || value === '' || value === 'desc') return 'desc';
  if (value === 'asc') return 'asc';
  throw new ApiError(400, 'order must be asc or desc');
}

export function ok(data: unknown, meta: Record<string, unknown> = {}) {
  return Response.json(
    { data, meta },
    // private: responses are per API key, so shared caches (Vercel CDN) must not
    // store them, or keyless callers get cached data without an auth check.
    { headers: { 'Cache-Control': 'private, no-store', Vary: 'x-api-key' } },
  );
}

/** Wrap a handler: checks the API key and turns errors into JSON. */
export function handler<C>(
  fn: (req: NextRequest, ctx: C) => Promise<Response>,
) {
  return async (req: NextRequest, ctx: C) => {
    try {
      requireKey(req);
      return await fn(req, ctx);
    } catch (e) {
      if (e instanceof ApiError) {
        return Response.json({ error: e.message }, { status: e.status });
      }
      console.error(e);
      return Response.json({ error: 'Internal error' }, { status: 500 });
    }
  };
}
