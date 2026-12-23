export interface SecretLeakFinding {
  path: string;
  reason: string;
}

const FORBIDDEN_KEY_NAMES = new Set([
  'password',
  'passwordhash',
  'password_hash',
  'tokenhash',
  'token_hash',
  'sessionid',
  'session_id',
  'sessions',
  'user_sessions',
  'auth_tokens',
  'authtokens',
  'csrftoken',
  'csrf_token',
  'omran_sid',
  'omran_csrf',
  'ipprefix',
  'ip_prefix',
  'auditlogs',
  'audit_logs',
  'session_secret',
  'smtp_pass',
  'database_url',
  'privatekey',
  'private_key',
  'apikey',
  'api_key',
]);

const FORBIDDEN_VALUE_PATTERNS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\$argon2(?:id|i|d)\$/i, label: 'argon2_password_hash' },
  { pattern: /\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}/, label: 'bcrypt_password_hash' },
  { pattern: /\bomran_sid=/i, label: 'session_cookie_value' },
  { pattern: /\bomran_csrf=/i, label: 'csrf_cookie_value' },
  { pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/, label: 'pem_private_key' },
  { pattern: /\bpostgres(?:ql)?:\/\/[^/\s]+:[^@\s]+@/i, label: 'postgres_connection_uri' },
];

/**
 * Recursively scans any export JSON structure to guarantee zero password hashes,
 * session/CSRF tokens, minimized IPs, or server secrets ever appear in exported data.
 */
export function scanExportForSecretLeaks(
  value: unknown,
  currentPath = '$',
  extraForbiddenLiterals: readonly string[] = []
): SecretLeakFinding[] {
  const findings: SecretLeakFinding[] = [];
  const filteredLiterals = extraForbiddenLiterals.filter((lit) => lit.length >= 12);

  function visit(node: unknown, path: string): void {
    if (node === null || node === undefined) return;
    if (typeof node === 'string') {
      for (const { pattern, label } of FORBIDDEN_VALUE_PATTERNS) {
        if (pattern.test(node)) {
          findings.push({ path, reason: `Matched forbidden secret pattern: ${label}` });
        }
      }
      for (const literal of filteredLiterals) {
        if (node.includes(literal)) {
          findings.push({ path, reason: 'Matched forbidden secret literal' });
        }
      }
      return;
    }
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i += 1) {
        visit(node[i], `${path}[${i}]`);
      }
      return;
    }
    if (typeof node === 'object') {
      for (const [key, val] of Object.entries(node as Record<string, unknown>)) {
        const lowerKey = key.toLowerCase();
        if (FORBIDDEN_KEY_NAMES.has(lowerKey)) {
          findings.push({ path: `${path}.${key}`, reason: `Forbidden key name: ${key}` });
        }
        visit(val, `${path}.${key}`);
      }
    }
  }

  visit(value, currentPath);
  return findings;
}
