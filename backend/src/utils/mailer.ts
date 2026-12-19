import nodemailer from 'nodemailer';
import { env } from '../config/env';
import { logger } from '../config/logger';
import { AppError } from '../utils/AppError';

export interface OutboundEmail {
  to: string;
  subject: string;
  text: string;
}

export const testInbox: OutboundEmail[] = [];

function smtpConfigured(): boolean {
  return Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);
}

export async function sendMail(message: OutboundEmail): Promise<void> {
  if (env.isTest) {
    testInbox.push(message);
    return;
  }

  if (!smtpConfigured()) {
    throw new AppError(
      'Email is not configured. Add SMTP_HOST, SMTP_USER, and SMTP_PASS to the backend environment.',
      503,
    );
  }

  const transport = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    auth: { user: env.smtp.user, pass: env.smtp.pass },
  });

  await transport.sendMail({
    from: env.smtp.from,
    to: message.to,
    subject: message.subject,
    text: message.text,
  });
  logger.info('Email sent', { to: message.to, subject: message.subject });
}
