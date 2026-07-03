import { Context, Next } from 'hono';
import { AppError } from '../lib/errors';

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store) {
    if (entry.resetAt <= now) store.delete(key);
  }
}, 60_000);

export function rateLimitMiddleware() {
  return async (c: Context, next: Next) => {
    const env = c.env as Record<string, string | undefined>;
    const max = parseInt(env.RATE_LIMIT_MAX ?? '5', 10);
    const windowMs = parseInt(env.RATE_LIMIT_WINDOW_MS ?? '60000', 10);

    const ip =
      c.req.header('CF-Connecting-IP') ??
      c.req.header('X-Forwarded-For')?.split(',')[0]?.trim() ??
      'unknown';

    const key = `rl:${ip}`;
    const now = Date.now();
    const entry = store.get(key);

    if (!entry || entry.resetAt <= now) {
      store.set(key, { count: 1, resetAt: now + windowMs });
      c.header('X-RateLimit-Remaining', `${max - 1}`);
      return next();
    }

    entry.count++;
    c.header('X-RateLimit-Remaining', `${Math.max(0, max - entry.count)}`);

    if (entry.count > max) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      c.header('Retry-After', `${retryAfter}`);
      throw new AppError(429, `Rate limit exceeded. Try again in ${retryAfter}s.`, 'RATE_LIMITED');
    }

    await next();
  };
}
