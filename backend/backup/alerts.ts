import type { MailTransport } from '../infra/mail/transport.ts';

export interface BackupFailureAlert {
  stage: 'pg_dump' | 'encrypt' | 'offhost_upload' | 'tombstone_export' | 'retention_prune' | 'restore_drill';
  errorCode: string;
  messageRedacted: string;
  occurredAt: string;
  durationMs: number;
  hostLabel?: string;
}

export interface AlertDispatchResult {
  emailSent: boolean;
  webhookSent: boolean;
  errors: string[];
}

const SECRET_PATTERNS: RegExp[] = [
  /postgres(?:ql)?:\/\/[^\s'"]+/gi,
  /PGPASSWORD=[^\s'"]+/gi,
  /BACKUP_ENCRYPTION_KEY=[^\s'"]+/gi,
  /\$argon2[a-z0-9$,=+/]+/gi,
  /[0-9a-f]{64}/gi,
];

/**
 * Strips database URLs, credentials, 256-bit hex keys, and password hashes from error strings
 * before writing logs or dispatching failure alerts.
 */
export function redactBackupErrorMessage(raw: string): string {
  let clean = raw;
  for (const pattern of SECRET_PATTERNS) {
    clean = clean.replace(pattern, '[REDACTED]');
  }
  return clean.slice(0, 500);
}

export function isAllowedAlertWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'https:') return true;
    if (parsed.protocol === 'http:' && (parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost')) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export async function dispatchBackupFailureAlert(
  alert: BackupFailureAlert,
  channels: {
    mail?: MailTransport;
    alertEmailTo?: string;
    webhookUrl?: string;
    fetchImpl?: typeof fetch;
  }
): Promise<AlertDispatchResult> {
  const safeAlert: BackupFailureAlert = {
    ...alert,
    messageRedacted: redactBackupErrorMessage(alert.messageRedacted),
  };

  const result: AlertDispatchResult = {
    emailSent: false,
    webhookSent: false,
    errors: [],
  };

  if (channels.mail && channels.alertEmailTo) {
    try {
      await channels.mail.send({
        to: channels.alertEmailTo,
        subject: `[Daneshgahe Omran] Backup Alert (${safeAlert.stage})`,
        category: 'ops_alert',
        text: [
          'Daneshgahe Omran — Automated Backup Failure Alert',
          `Stage: ${safeAlert.stage}`,
          `Error Code: ${safeAlert.errorCode}`,
          `Occurred At: ${safeAlert.occurredAt}`,
          `Duration: ${safeAlert.durationMs} ms`,
          `Details: ${safeAlert.messageRedacted}`,
          '',
          'Action: Inspect docs/backend/BACKUP_AND_RESTORE_RUNBOOK.md and verify off-host backup storage.',
        ].join('\n'),
      });
      result.emailSent = true;
    } catch (err) {
      result.errors.push(`email: ${redactBackupErrorMessage(err instanceof Error ? err.message : String(err))}`);
    }
  }

  if (channels.webhookUrl) {
    if (!isAllowedAlertWebhookUrl(channels.webhookUrl)) {
      result.errors.push('webhook: URL must use https:// (or localhost http:// for testing)');
    } else {
      const fetchFn = channels.fetchImpl ?? fetch;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8_000);
      try {
        const res = await fetchFn(channels.webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            service: 'daneshgahe-omran-backup',
            severity: 'critical',
            alert: safeAlert,
          }),
          signal: controller.signal,
        });
        if (!res.ok) {
          result.errors.push(`webhook: HTTP ${res.status}`);
        } else {
          result.webhookSent = true;
        }
      } catch (err) {
        result.errors.push(`webhook: ${redactBackupErrorMessage(err instanceof Error ? err.message : String(err))}`);
      } finally {
        clearTimeout(timeout);
      }
    }
  }

  return result;
}
