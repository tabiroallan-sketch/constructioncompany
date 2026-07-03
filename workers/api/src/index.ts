import { Hono } from 'hono';
import { corsMiddleware } from './middleware/cors';
import { rateLimitMiddleware } from './middleware/rate-limit';
import { spamMiddleware } from './middleware/spam';
import { securityHeadersMiddleware } from './middleware/security';
import { handleContact } from './handlers/contact';
import { AppError } from './lib/errors';
import { createLogger } from './lib/logger';
import { ContactHandlerEnv } from './utils/validators';

const app = new Hono<{ Bindings: ContactHandlerEnv }>();

// ─── Global Middleware ──────────────────────────────
app.use('*', securityHeadersMiddleware());
app.use('*', corsMiddleware('*'));

// ─── Health Check ───────────────────────────────────
app.get('/api/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── Contact Form ───────────────────────────────────
app.post('/api/contact', rateLimitMiddleware(), spamMiddleware(), handleContact);

// ─── 404 ────────────────────────────────────────────
app.notFound((c) => {
  const log = createLogger();
  log.warn('Route not found', { path: c.req.path, method: c.req.method });
  return c.json({ success: false, message: 'Not found' }, 404);
});

// ─── Error Handler ──────────────────────────────────
app.onError((err, c) => {
  const log = createLogger();
  const ip = c.req.header('CF-Connecting-IP') ?? 'unknown';

  if (err instanceof AppError) {
    log.warn(err.message, {
      statusCode: err.statusCode,
      code: err.code,
      path: c.req.path,
      ip,
    });
    return c.json(
      { success: false, message: err.message, code: err.code },
      err.statusCode as 400 | 404 | 422 | 429 | 500,
    );
  }

  log.error('Unhandled error', {
    error: err.message,
    stack: err.stack,
    path: c.req.path,
    ip,
  });

  return c.json(
    { success: false, message: 'Internal server error' },
    500,
  );
});

export default app;
