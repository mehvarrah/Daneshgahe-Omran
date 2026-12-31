/**
 * Defensive scanner for account-export documents: walks the value and
 * reports paths that look like leaked credentials. Used as a fail-closed
 * gate before an export leaves the server, and in tests.
 */

const FORBIDDEN_KEY_RE =
  /(password|passwd|pwd|secret|token|cookie|session|credential|private[_-]?key|api[_-]?key|authorization|ip[_-]?prefix|hash)/i;

// Keys that legitimately appear in the export allowlist despite matching
// the broad pattern above.
const ALLOWED_KEYS = new Set([
  'emailverified',
  // Retention-policy field names (durations, not credentials).
  'verificationtokenhours',
  'passwordresetminutes',
  'tombstoneretentionpolicy',
  'sessionsmaxdays',
  // Journey motivation counter (0..3 rest-day freeze credits, not an auth token).
  'streakfreezetokens',
]);

const VALUE_PATTERNS: Array<{ name: string; re: RegExp }> = [
  { name: 'argon2-hash', re: /\$argon2(id|i|d)\$/ },
  { name: 'bcrypt-hash', re: /\$2[aby]\$\d{2}\$/ },
  { name: 'session-cookie', re: /omran_sid\s*=/ },
  { name: 'csrf-cookie', re: /omran_csrf\s*=/ },
  { name: 'bearer-token', re: /\bBearer\s+[A-Za-z0-9._-]{16,}/ },
  { name: 'database-url', re: /postgres(?:ql)?:\/\/[^\s"']+:[^\s"']+@/i },
  { name: 'pem-private-key', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
];

export function scanExportForSecretLeaks(
  value: unknown,
  path = '$',
  extraSecrets: readonly string[] = []
): readonly string[] {
  const findings: string[] = [];
  const secrets = extraSecrets.filter((s) => typeof s === 'string' && s.length >= 8);

  const visit = (node: unknown, nodePath: string, depth: number): void => {
    if (depth > 32) {
      findings.push(`${nodePath}: nesting too deep to scan`);
      return;
    }
    if (typeof node === 'string') {
      for (const { name, re } of VALUE_PATTERNS) {
        if (re.test(node)) findings.push(`${nodePath}: value matches ${name} pattern`);
      }
      for (const secret of secrets) {
        if (node.includes(secret)) {
          findings.push(`${nodePath}: value contains a known secret`);
          break;
        }
      }
      return;
    }
    if (Array.isArray(node)) {
      node.forEach((item, i) => visit(item, `${nodePath}[${i}]`, depth + 1));
      return;
    }
    if (node && typeof node === 'object') {
      for (const [key, child] of Object.entries(node as Record<string, unknown>)) {
        const childPath = `${nodePath}.${key}`;
        if (!ALLOWED_KEYS.has(key.toLowerCase()) && FORBIDDEN_KEY_RE.test(key)) {
          findings.push(`${childPath}: forbidden key name`);
        }
        visit(child, childPath, depth + 1);
      }
    }
  };

  visit(value, path, 0);
  return findings;
}
