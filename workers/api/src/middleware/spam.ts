import { Context, Next } from 'hono';
import { AppError } from '../lib/errors';

export function spamMiddleware() {
  return async (c: Context, next: Next) => {
    if (c.req.method !== 'POST') return next();

    const env = c.env as Record<string, string | undefined>;
    const honeypotField = env.SPAM_HONEYPOT_FIELD ?? 'website_url';

    const body = await c.req.raw.clone().json().catch(() => ({})) as Record<string, unknown>;
    c.set('parsedBody', body);

    const honeypotValue = body[honeypotField];
    if (honeypotValue) {
      logRejection(c, 'Honeypot triggered');
      throw new AppError(422, 'Submission rejected', 'SPAM_DETECTED');
    }

    const clientTime = body._clientTime as string | undefined;
    if (clientTime) {
      const elapsed = Date.now() - new Date(clientTime).getTime();
      if (elapsed < 5000) {
        logRejection(c, 'Submission too fast');
        throw new AppError(422, 'Submission rejected', 'SPAM_DETECTED');
      }
    }

    const ip =
      c.req.header('CF-Connecting-IP') ??
      c.req.header('X-Forwarded-For')?.split(',')[0]?.trim() ??
      'unknown';

    try {
      const db = c.env.DB as D1Database;
      const blocked = await db
        .prepare('SELECT 1 FROM spam_blocklist WHERE ip = ?')
        .bind(ip)
        .first();
      if (blocked) {
        logRejection(c, 'IP in blocklist');
        throw new AppError(422, 'Submission rejected', 'SPAM_DETECTED');
      }
    } catch (err) {
      if (err instanceof AppError) throw err;
    }

    await next();
  };
}

function logRejection(c: Context, reason: string) {
  const ip = c.req.header('CF-Connecting-IP') ?? 'unknown';
  try {
    const db = c.env.DB as D1Database;
    db.prepare(
      "INSERT INTO activity_log (level, message, metadata, ip) VALUES ('warn', ?, ?, ?)",
    )
      .bind(reason, JSON.stringify({ path: c.req.path }), ip)
      .run()
      .catch(() => {});
  } catch {}
}
