import { Logger } from './logger';

interface SendEmailParams {
  to: string;
  from: string;
  subject: string;
  html: string;
  apiKey: string;
  log: Logger;
}

export async function sendEmail({ to, from, subject, html, apiKey, log }: SendEmailParams) {
  const payload = {
    from,
    to: [to],
    subject,
    html,
  };

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => '');
    log.error('Failed to send email', {
      status: res.status,
      response: errBody.slice(0, 500),
    });
    return false;
  }

  log.info('Email sent successfully', { to, subject });
  return true;
}
