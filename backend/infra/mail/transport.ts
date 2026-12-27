import nodemailer, { type Transporter } from 'nodemailer';
import type { BackendConfig } from '../../config/env.ts';

export interface OutboundEmail {
  to: string;
  subject: string;
  text: string;
  category: 'email_verify' | 'password_reset' | 'ops_alert';
}

export interface MailTransport {
  send(message: OutboundEmail): Promise<void>;
}

/**
 * Swappable standard SMTP transport (Mailpit in local Docker Compose; owner SMTP relay in production).
 * Zero dependency on Gmail API, Google Cloud, or proprietary mail SaaS.
 */
export class SmtpMailTransport implements MailTransport {
  private readonly transporter: Transporter;
  private readonly fromAddress: string;

  constructor(config: Pick<BackendConfig, 'SMTP_HOST' | 'SMTP_PORT' | 'SMTP_FROM' | 'SMTP_SECURE' | 'SMTP_USER' | 'SMTP_PASS'>) {
    this.fromAddress = config.SMTP_FROM;
    this.transporter = nodemailer.createTransport({
      host: config.SMTP_HOST,
      port: config.SMTP_PORT,
      secure: config.SMTP_SECURE,
      // Never send SMTP credentials over a plaintext connection: when
      // auth is configured, require STARTTLS if not already implicit TLS.
      requireTLS: Boolean(config.SMTP_USER) && !config.SMTP_SECURE,
      ...(config.SMTP_USER
        ? {
            auth: {
              user: config.SMTP_USER,
              pass: config.SMTP_PASS ?? '',
            },
          }
        : {}),
    });
  }

  async send(message: OutboundEmail): Promise<void> {
    await this.transporter.sendMail({
      from: this.fromAddress,
      to: message.to,
      subject: message.subject,
      text: message.text,
    });
  }
}

/**
 * In-memory capture transport for automated tests — zero real emails sent.
 */
export class InMemoryMailTransport implements MailTransport {
  readonly sent: OutboundEmail[] = [];

  async send(message: OutboundEmail): Promise<void> {
    this.sent.push({ ...message });
  }

  clear(): void {
    this.sent.length = 0;
  }
}
