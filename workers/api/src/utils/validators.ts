import { z } from 'zod';

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be at most 100 characters'),
  email: z
    .string()
    .trim()
    .email('Invalid email address')
    .max(255, 'Email too long'),
  phone: z
    .string()
    .trim()
    .max(30, 'Phone number too long')
    .optional()
    .default(''),
  subject: z
    .string()
    .trim()
    .min(1, 'Subject is required')
    .max(200, 'Subject too long'),
  message: z
    .string()
    .trim()
    .min(10, 'Message must be at least 10 characters')
    .max(5000, 'Message must be at most 5000 characters'),
});

export type ContactInput = z.infer<typeof contactSchema>;

export interface ContactHandlerEnv {
  DB: D1Database;
  STORAGE: R2Bucket;
  CONTACT_EMAIL_TO: string;
  CONTACT_EMAIL_FROM: string;
  RESEND_API_KEY: string;
  ENVIRONMENT: string;
  LOG_LEVEL: string;
  CORS_ORIGIN: string;
  RATE_LIMIT_MAX: string;
  RATE_LIMIT_WINDOW_MS: string;
  SPAM_HONEYPOT_FIELD: string;
}
