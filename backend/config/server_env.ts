import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export interface ResolveServerBackendEnvOptions {
  isProdEnv: boolean;
  cwd?: string;
  tmpDir?: string;
  ensureDirWritable?: (dirPath: string) => boolean;
}

export interface ResolvedServerBackendEnv {
  env: Record<string, string | undefined>;
  notices: string[];
}

const VALID_SERVICE_NAME_RE = /^[a-z0-9-]+$/i;

function defaultEnsureDirWritable(dirPath: string): boolean {
  try {
    fs.mkdirSync(dirPath, { recursive: true, mode: 0o700 });
    fs.accessSync(dirPath, fs.constants.W_OK);
    return true;
  } catch {
    return false;
  }
}

function isExplicitlyDisabled(value: string | undefined): boolean {
  if (!value) return false;
  const normalized = value.trim().toLowerCase();
  return normalized === 'false' || normalized === '0' || normalized === 'no';
}

function isExplicitlyEnabled(value: string | undefined): boolean {
  if (!value) return false;
  const normalized = value.trim().toLowerCase();
  return normalized === 'true' || normalized === '1' || normalized === 'yes';
}

/**
 * Resolves runtime environment defaults for mounting `/api/v1` in `server.ts`.
 *
 * - Explicit `AUTH_ENABLED=false` always keeps the server in strict guest-only mode.
 * - When `DATABASE_URL` is configured (PostgreSQL), enables `AUTH_ENABLED=true` unless
 *   explicitly disabled.
 * - When neither `DATABASE_URL` nor `AUTH_ENABLED` is set (zero-config dev, standalone
 *   `npm start`, or Cloud Run / AI Studio Publish), enables self-contained `local_file`
 *   accounts so students can register and sign in immediately without external lock-in.
 */
export function resolveServerBackendEnv(
  rawEnv: Record<string, string | undefined>,
  opts: ResolveServerBackendEnvOptions
): ResolvedServerBackendEnv {
  const env: Record<string, string | undefined> = { ...rawEnv };
  const notices: string[] = [];
  const isProd = opts.isProdEnv;
  const kService = env.K_SERVICE?.trim() ?? '';
  const isCloudRun = kService.length > 0;

  const authRaw = env.AUTH_ENABLED?.trim() ?? '';
  const dbUrl = env.DATABASE_URL?.trim() ?? '';
  const trustProxyRaw = env.TRUST_PROXY?.trim() ?? '';

  if (isCloudRun && !trustProxyRaw) {
    // Cloud Run terminates TLS at its managed front-end proxy and sets X-Forwarded-For/Proto.
    env.TRUST_PROXY = 'true';
  }

  if (isExplicitlyDisabled(authRaw)) {
    return { env, notices };
  }

  if (dbUrl && !authRaw) {
    env.AUTH_ENABLED = 'true';
  }

  if (!authRaw && !dbUrl) {
    env.AUTH_ENABLED = 'true';
    env.STORAGE_MODE = env.STORAGE_MODE?.trim() || 'local_file';
    const smtpConfigured = Boolean(env.SMTP_HOST && env.SMTP_HOST.trim().length > 0);
    if (!smtpConfigured) {
      env.REQUIRE_EMAIL_VERIFICATION = env.REQUIRE_EMAIL_VERIFICATION?.trim() || 'false';
      if (isProd && isExplicitlyDisabled(env.REQUIRE_EMAIL_VERIFICATION)) {
        env.ALLOW_UNVERIFIED_LOCAL_FILE = env.ALLOW_UNVERIFIED_LOCAL_FILE?.trim() || 'true';
      }
    }
    if (isProd) {
      notices.push(
        '[server] Production start without DATABASE_URL: enabled self-contained local_file student accounts. ' +
          'Note: on ephemeral container hosts (e.g. Cloud Run), set DATABASE_URL (PostgreSQL) for durable cross-restart accounts.'
      );
    }
  }

  const authWillBeEnabled = isExplicitlyEnabled(env.AUTH_ENABLED);
  const usingLocalFile = (env.STORAGE_MODE?.trim() || 'postgres') === 'local_file';

  if (isProd && authWillBeEnabled && usingLocalFile && !env.APP_URL?.trim()) {
    const safeService = VALID_SERVICE_NAME_RE.test(kService) ? kService.toLowerCase() : '';
    env.APP_URL = safeService
      ? `https://${safeService}.run.app`
      : 'https://daneshgahe-omran.local';
  }

  if (authWillBeEnabled && usingLocalFile && !env.LOCAL_DATA_DIR?.trim()) {
    const ensureWritable = opts.ensureDirWritable ?? defaultEnsureDirWritable;
    const baseCwd = opts.cwd ?? process.cwd();
    const primaryDir = path.resolve(baseCwd, '.omran-local-data');
    if (ensureWritable(primaryDir)) {
      env.LOCAL_DATA_DIR = primaryDir;
    } else {
      const fallbackDir = path.resolve(opts.tmpDir ?? os.tmpdir(), 'omran-local-data');
      env.LOCAL_DATA_DIR = fallbackDir;
      notices.push(
        '[server] Primary local data directory is not writable; falling back to temporary local_file storage directory.'
      );
    }
  }

  return { env, notices };
}
