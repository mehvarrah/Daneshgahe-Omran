import crypto from 'node:crypto';
import argon2 from 'argon2';

// RFC 9106 memory-hard Argon2id parameters (overridable to lighter cost ONLY in NODE_ENV=test)
export interface PasswordHashOptions {
  memoryCostKiB?: number;
  timeCost?: number;
  parallelism?: number;
}

export function getArgon2Options(nodeEnv: 'development' | 'test' | 'production'): PasswordHashOptions {
  if (nodeEnv === 'test') {
    return { memoryCostKiB: 16_384, timeCost: 2, parallelism: 1 };
  }
  // 64 MiB memory, 3 iterations, 1 lane (OWASP / RFC 9106 recommended baseline)
  return { memoryCostKiB: 65_536, timeCost: 3, parallelism: 1 };
}

export async function hashPassword(
  plainPassword: string,
  opts: PasswordHashOptions = {}
): Promise<string> {
  return argon2.hash(plainPassword, {
    type: argon2.argon2id,
    memoryCost: opts.memoryCostKiB ?? 65_536,
    timeCost: opts.timeCost ?? 3,
    parallelism: opts.parallelism ?? 1,
  });
}

export async function verifyPassword(hash: string, plainPassword: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, plainPassword);
  } catch {
    return false;
  }
}

// Pre-computed dummy Argon2id hash (computed lazily once) to equalize login timing on unknown email
let dummyHashPromise: Promise<string> | null = null;
export async function verifyDummyPassword(
  plainPassword: string,
  nodeEnv: 'development' | 'test' | 'production'
): Promise<void> {
  if (!dummyHashPromise) {
    dummyHashPromise = hashPassword('omran_dummy_timing_balance_secret_00', getArgon2Options(nodeEnv));
  }
  const dummy = await dummyHashPromise;
  await verifyPassword(dummy, plainPassword);
}

/**
 * Generates a cryptographically strong URL-safe opaque token (256 bits of entropy).
 */
export function generateOpaqueToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('base64url');
}

/**
 * Deterministic SHA-256 digest stored in PostgreSQL BYTEA columns (never store raw session/reset tokens).
 */
export function sha256Buffer(rawToken: string): Buffer {
  return crypto.createHash('sha256').update(rawToken, 'utf8').digest();
}

export function timingSafeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Truncates client IP to /24 (IPv4) or /48 (IPv6) for data-minimized session audit display.
 */
export function minimizeIpAddress(rawIp: string | undefined): string | null {
  if (!rawIp) return null;
  const cleaned = rawIp.replace(/^::ffff:/, '').trim();
  const v4 = cleaned.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.\d{1,3}$/);
  if (v4) {
    return `${v4[1]}.${v4[2]}.${v4[3]}.0/24`;
  }
  if (cleaned.includes(':')) {
    const parts = cleaned.split(':').filter(Boolean);
    if (parts.length >= 3) {
      return `${parts.slice(0, 3).join(':')}::/48`;
    }
    return '::1/128';
  }
  return null;
}
