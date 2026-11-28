import type { MiddlewareHandler } from 'hono';

interface Bucket {
  tokens: number;
  lastRefill: number;
}

/**
 * In-memory Token-Bucket Rate Limiter (Web-Standards compatible; swap Map for Redis/Upstash/KV in multi-node prod)
 */
export function createRateLimiter(opts: { capacity: number; refillPerSec: number }): MiddlewareHandler {
  const buckets = new Map<string, Bucket>();

  return async (c, next) => {
    const ip =
      c.req.header('cf-connecting-ip') ??
      c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ??
      '127.0.0.1';
    const key = `${ip}:${c.req.path.startsWith('/v1/') ? 'api' : 'web'}`;
    const now = Date.now();
    const existing = buckets.get(key) ?? { tokens: opts.capacity, lastRefill: now };

    const elapsedSec = Math.max(0, (now - existing.lastRefill) / 1000);
    const refilled = Math.min(opts.capacity, existing.tokens + elapsedSec * opts.refillPerSec);

    if (refilled < 1) {
      const retryAfter = Math.max(1, Math.ceil((1 - refilled) / opts.refillPerSec));
      c.header('X-RateLimit-Limit', String(opts.capacity));
      c.header('X-RateLimit-Remaining', '0');
      c.header('Retry-After', String(retryAfter));
      return c.json(
        {
          error: 'rate_limit_exceeded',
          message: `Too many requests. Retry after ${retryAfter}s.`,
          retryAfter,
        },
        429,
      );
    }

    const remaining = Math.floor(refilled - 1);
    buckets.set(key, { tokens: refilled - 1, lastRefill: now });
    c.header('X-RateLimit-Limit', String(opts.capacity));
    c.header('X-RateLimit-Remaining', String(remaining));
    await next();
  };
}
