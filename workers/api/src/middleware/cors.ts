import { Context, Next } from 'hono';

export function corsMiddleware(origin: string) {
  return async (c: Context, next: Next) => {
    const reqOrigin = c.req.header('Origin');
    const allowed = !origin || origin === '*' || reqOrigin === origin;

    if (allowed && reqOrigin) {
      c.header('Access-Control-Allow-Origin', reqOrigin);
      c.header('Access-Control-Allow-Methods', 'POST, OPTIONS');
      c.header('Access-Control-Allow-Headers', 'Content-Type');
      c.header('Access-Control-Max-Age', '86400');
    }

    if (c.req.method === 'OPTIONS') {
      return c.body(null, 204);
    }

    await next();
  };
}
