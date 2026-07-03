import { Context } from 'hono';
import { contactSchema, ContactHandlerEnv } from '../utils/validators';
import { sendEmail } from '../lib/email';
import { badRequest } from '../lib/errors';
import { createLogger } from '../lib/logger';

export async function handleContact(c: Context): Promise<Response> {
  const env = c.env as unknown as ContactHandlerEnv;
  const log = createLogger(env.LOG_LEVEL);

  let data: Record<string, unknown>;
  const stored = c.get('parsedBody') as Record<string, unknown> | undefined;

  if (stored) {
    data = stored;
  } else {
    data = await c.req.json().catch(() => ({}));
  }

  const parsed = contactSchema.safeParse(data);
  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;
    log.warn('Validation failed', { errors: JSON.stringify(errors) });
    throw badRequest('Validation failed', 'VALIDATION_ERROR');
  }

  const { name, email, phone, subject, message } = parsed.data;

  const ip =
    c.req.header('CF-Connecting-IP') ??
    c.req.header('X-Forwarded-For')?.split(',')[0]?.trim() ??
    'unknown';
  const userAgent = c.req.header('User-Agent') ?? '';
  const country = c.req.header('CF-IPCountry') ?? '';
  const city = c.req.header('CF-IPCity') ?? '';

  let submissionId: number | null = null;

  try {
    const db = env.DB;
    const result = await db
      .prepare(
        `INSERT INTO submissions (name, email, phone, subject, message, ip, user_agent, country, city)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(name, email, phone, subject, message, ip, userAgent, country, city)
      .run();

    submissionId = result.meta?.last_row_id ?? null;

    log.info('Contact form submission saved', {
      id: submissionId,
      name,
      email,
      subject,
    });
  } catch (err) {
    log.error('Failed to save submission to D1', {
      error: String(err),
    });
  }

  try {
    if (env.ENVIRONMENT === 'production' && env.RESEND_API_KEY) {
      const html = buildEmailHtml({ name, email, phone, subject, message, id: submissionId });
      const sent = await sendEmail({
        to: env.CONTACT_EMAIL_TO,
        from: env.CONTACT_EMAIL_FROM,
        subject: `New Contact Form: ${subject} — ${name}`,
        html,
        apiKey: env.RESEND_API_KEY,
        log,
      });

      if (sent && submissionId) {
        env.DB.prepare('UPDATE submissions SET is_notified = 1 WHERE id = ?')
          .bind(submissionId)
          .run()
          .catch(() => {});
      }
    }
  } catch (err) {
    log.error('Email notification failed', { error: String(err) });
  }

  return c.json(
    {
      success: true,
      message: 'Thank you. Your message has been sent successfully.',
    },
    200,
  );
}

function buildEmailHtml(fields: {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  id: number | null;
}): string {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1917; max-width: 600px; margin: 0 auto; padding: 24px;">
  <div style="border-bottom: 2px solid #5B6E7A; padding-bottom: 16px; margin-bottom: 24px;">
    <h1 style="font-size: 20px; font-weight: 600; margin: 0;">New Contact Form Submission</h1>
    <p style="color: #8a8681; font-size: 14px; margin: 4px 0 0;">${new Date().toLocaleString()}</p>
  </div>

  <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
    <tr><td style="padding: 8px 0; font-weight: 600; color: #5B6E7A; width: 100px;">Name</td><td style="padding: 8px 0;">${escapeHtml(fields.name)}</td></tr>
    <tr><td style="padding: 8px 0; font-weight: 600; color: #5B6E7A;">Email</td><td style="padding: 8px 0;"><a href="mailto:${escapeHtml(fields.email)}">${escapeHtml(fields.email)}</a></td></tr>
    ${fields.phone ? `<tr><td style="padding: 8px 0; font-weight: 600; color: #5B6E7A;">Phone</td><td style="padding: 8px 0;"><a href="tel:${escapeHtml(fields.phone)}">${escapeHtml(fields.phone)}</a></td></tr>` : ''}
    <tr><td style="padding: 8px 0; font-weight: 600; color: #5B6E7A;">Subject</td><td style="padding: 8px 0;">${escapeHtml(fields.subject)}</td></tr>
    ${fields.id ? `<tr><td style="padding: 8px 0; font-weight: 600; color: #5B6E7A;">Ref</td><td style="padding: 8px 0;">#${fields.id}</td></tr>` : ''}
  </table>

  <div style="background: #f5f3f0; border-radius: 8px; padding: 16px; margin-top: 16px;">
    <p style="margin: 0 0 8px; font-weight: 600; font-size: 14px;">Message</p>
    <p style="margin: 0; font-size: 14px; white-space: pre-wrap;">${escapeHtml(fields.message)}</p>
  </div>

  <hr style="border: none; border-top: 1px solid #e6e2dd; margin: 24px 0;" />
  <p style="font-size: 12px; color: #8a8681; text-align: center;">Abstract Construction Ltd — Contact Form</p>
</body>
</html>`;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
