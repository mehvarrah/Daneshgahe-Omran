import type { Pool } from 'pg';
import { withTransaction } from '../../db/pool.ts';
import type {
  AuthRepository,
  AuthTokenPurpose,
  AuthTokenRecord,
  PreferredLang,
  PreferredTheme,
  ProfilePatch,
  RateLimiter,
  RateLimitResult,
  SessionRecord,
  UserProfileRecord,
  UserRecord,
  UserRole,
  UserStatus,
} from './types.ts';

function mapUserRow(row: Record<string, unknown>): UserRecord {
  return {
    id: String(row.id),
    email: String(row.email),
    passwordHash: String(row.password_hash),
    emailVerifiedAt: row.email_verified_at ? new Date(String(row.email_verified_at)) : null,
    role: row.role as UserRole,
    status: row.status as UserStatus,
    createdAt: new Date(String(row.created_at)),
    updatedAt: new Date(String(row.updated_at)),
  };
}

function mapProfileRow(row: Record<string, unknown>): UserProfileRecord {
  return {
    userId: String(row.user_id),
    displayName: String(row.display_name ?? ''),
    avatarUrl: row.avatar_url ? String(row.avatar_url) : null,
    preferredLang: row.preferred_lang as PreferredLang,
    preferredTheme: row.preferred_theme as PreferredTheme,
    activeFacultyId: row.active_faculty_id ? String(row.active_faculty_id) : null,
    updatedAt: new Date(String(row.updated_at)),
  };
}

function mapSessionRow(row: Record<string, unknown>): SessionRecord {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    tokenHash: Buffer.isBuffer(row.token_hash) ? row.token_hash : Buffer.from(row.token_hash as Uint8Array),
    deviceLabel: String(row.device_label ?? ''),
    ipPrefix: row.ip_prefix ? String(row.ip_prefix) : null,
    expiresAt: new Date(String(row.expires_at)),
    lastSeenAt: new Date(String(row.last_seen_at)),
    revokedAt: row.revoked_at ? new Date(String(row.revoked_at)) : null,
    createdAt: new Date(String(row.created_at)),
  };
}

export class PostgresAuthRepository implements AuthRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async findUserByEmail(normalizedEmail: string): Promise<UserRecord | null> {
    const res = await this.pool.query(
      `SELECT id, email, password_hash, email_verified_at, role, status, created_at, updated_at
       FROM users
       WHERE LOWER(email) = LOWER($1)
       LIMIT 1`,
      [normalizedEmail]
    );
    return res.rows[0] ? mapUserRow(res.rows[0]) : null;
  }

  async findUserById(userId: string): Promise<UserRecord | null> {
    const res = await this.pool.query(
      `SELECT id, email, password_hash, email_verified_at, role, status, created_at, updated_at
       FROM users
       WHERE id = $1
       LIMIT 1`,
      [userId]
    );
    return res.rows[0] ? mapUserRow(res.rows[0]) : null;
  }

  async createUserWithProfile(input: {
    email: string;
    passwordHash: string;
    displayName: string;
  }): Promise<{ user: UserRecord; profile: UserProfileRecord }> {
    return withTransaction(this.pool, async (client) => {
      const userRes = await client.query(
        `INSERT INTO users (email, password_hash)
         VALUES ($1, $2)
         RETURNING id, email, password_hash, email_verified_at, role, status, created_at, updated_at`,
        [input.email, input.passwordHash]
      );
      const user = mapUserRow(userRes.rows[0]);

      const profileRes = await client.query(
        `INSERT INTO user_profiles (user_id, display_name)
         VALUES ($1, $2)
         RETURNING user_id, display_name, avatar_url, preferred_lang, preferred_theme, active_faculty_id, updated_at`,
        [user.id, input.displayName]
      );
      const profile = mapProfileRow(profileRes.rows[0]);
      return { user, profile };
    });
  }

  async markEmailVerified(userId: string): Promise<void> {
    await this.pool.query(
      `UPDATE users
       SET email_verified_at = COALESCE(email_verified_at, NOW()), updated_at = NOW()
       WHERE id = $1 AND status = 'active'`,
      [userId]
    );
  }

  async updatePasswordHashAndRevokeSessions(
    userId: string,
    newPasswordHash: string
  ): Promise<void> {
    await withTransaction(this.pool, async (client) => {
      await client.query(
        `UPDATE users
         SET password_hash = $2, updated_at = NOW()
         WHERE id = $1`,
        [userId, newPasswordHash]
      );
      await client.query(
        `UPDATE user_sessions
         SET revoked_at = NOW()
         WHERE user_id = $1 AND revoked_at IS NULL`,
        [userId]
      );
    });
  }

  async getProfile(userId: string): Promise<UserProfileRecord | null> {
    const res = await this.pool.query(
      `SELECT user_id, display_name, avatar_url, preferred_lang, preferred_theme, active_faculty_id, updated_at
       FROM user_profiles
       WHERE user_id = $1`,
      [userId]
    );
    return res.rows[0] ? mapProfileRow(res.rows[0]) : null;
  }

  async updateProfile(userId: string, patch: ProfilePatch): Promise<UserProfileRecord> {
    const res = await this.pool.query(
      `INSERT INTO user_profiles (user_id, display_name, avatar_url, preferred_lang, preferred_theme, active_faculty_id, updated_at)
       VALUES (
         $1,
         COALESCE($2, ''),
         $7,
         COALESCE($3, 'fa'),
         COALESCE($4, 'light'),
         $5,
         NOW()
       )
       ON CONFLICT (user_id) DO UPDATE SET
         display_name = COALESCE($2, user_profiles.display_name),
         avatar_url = CASE WHEN $8 THEN $7 ELSE user_profiles.avatar_url END,
         preferred_lang = COALESCE($3, user_profiles.preferred_lang),
         preferred_theme = COALESCE($4, user_profiles.preferred_theme),
         active_faculty_id = CASE WHEN $6 THEN $5 ELSE user_profiles.active_faculty_id END,
         updated_at = NOW()
       RETURNING user_id, display_name, avatar_url, preferred_lang, preferred_theme, active_faculty_id, updated_at`,
      [
        userId,
        patch.displayName ?? null,
        patch.preferredLang ?? null,
        patch.preferredTheme ?? null,
        patch.activeFacultyId ?? null,
        Object.prototype.hasOwnProperty.call(patch, 'activeFacultyId'),
        patch.avatarUrl ?? null,
        Object.prototype.hasOwnProperty.call(patch, 'avatarUrl'),
      ]
    );
    return mapProfileRow(res.rows[0]);
  }

  async createAuthToken(input: {
    userId: string;
    purpose: AuthTokenPurpose;
    tokenHash: Buffer;
    expiresAt: Date;
  }): Promise<AuthTokenRecord> {
    const res = await this.pool.query(
      `INSERT INTO auth_tokens (user_id, purpose, token_hash, expires_at)
       VALUES ($1, $2, $3, $4)
       RETURNING id, user_id, purpose, token_hash, expires_at, used_at, created_at`,
      [input.userId, input.purpose, input.tokenHash, input.expiresAt]
    );
    const row = res.rows[0];
    return {
      id: String(row.id),
      userId: String(row.user_id),
      purpose: row.purpose as AuthTokenPurpose,
      tokenHash: Buffer.from(row.token_hash),
      expiresAt: new Date(String(row.expires_at)),
      usedAt: row.used_at ? new Date(String(row.used_at)) : null,
      createdAt: new Date(String(row.created_at)),
    };
  }

  async consumeAuthToken(
    purpose: AuthTokenPurpose,
    tokenHash: Buffer
  ): Promise<{ userId: string } | null> {
    // Atomic single-use token consumption: cannot be replayed under concurrency
    const res = await this.pool.query<{ user_id: string }>(
      `UPDATE auth_tokens
       SET used_at = NOW()
       WHERE purpose = $1
         AND token_hash = $2
         AND used_at IS NULL
         AND expires_at > NOW()
       RETURNING user_id`,
      [purpose, tokenHash]
    );
    return res.rows[0] ? { userId: String(res.rows[0].user_id) } : null;
  }

  async revokeAuthTokensForUser(
    userId: string,
    purpose?: AuthTokenPurpose
  ): Promise<number> {
    const res = purpose
      ? await this.pool.query(
          `UPDATE auth_tokens SET used_at = NOW()
           WHERE user_id = $1 AND purpose = $2 AND used_at IS NULL`,
          [userId, purpose]
        )
      : await this.pool.query(
          `UPDATE auth_tokens SET used_at = NOW()
           WHERE user_id = $1 AND used_at IS NULL`,
          [userId]
        );
    return res.rowCount ?? 0;
  }

  async createSession(input: {
    userId: string;
    tokenHash: Buffer;
    deviceLabel: string;
    ipPrefix: string | null;
    expiresAt: Date;
  }): Promise<SessionRecord> {
    const res = await this.pool.query(
      `INSERT INTO user_sessions (user_id, token_hash, device_label, ip_prefix, expires_at)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, user_id, token_hash, device_label, ip_prefix, expires_at, last_seen_at, revoked_at, created_at`,
      [input.userId, input.tokenHash, input.deviceLabel, input.ipPrefix, input.expiresAt]
    );
    return mapSessionRow(res.rows[0]);
  }

  async findActiveSessionByTokenHash(
    tokenHash: Buffer
  ): Promise<{ session: SessionRecord; user: UserRecord } | null> {
    const res = await this.pool.query(
      `SELECT
         s.id AS s_id, s.user_id AS s_user_id, s.token_hash AS s_token_hash,
         s.device_label AS s_device_label, s.ip_prefix AS s_ip_prefix,
         s.expires_at AS s_expires_at, s.last_seen_at AS s_last_seen_at,
         s.revoked_at AS s_revoked_at, s.created_at AS s_created_at,
         u.id AS u_id, u.email AS u_email, u.password_hash AS u_password_hash,
         u.email_verified_at AS u_email_verified_at, u.role AS u_role,
         u.status AS u_status, u.created_at AS u_created_at, u.updated_at AS u_updated_at
       FROM user_sessions s
       INNER JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = $1
         AND s.revoked_at IS NULL
         AND s.expires_at > NOW()
         AND u.status = 'active'
       LIMIT 1`,
      [tokenHash]
    );
    const row = res.rows[0];
    if (!row) return null;

    return {
      session: mapSessionRow({
        id: row.s_id,
        user_id: row.s_user_id,
        token_hash: row.s_token_hash,
        device_label: row.s_device_label,
        ip_prefix: row.s_ip_prefix,
        expires_at: row.s_expires_at,
        last_seen_at: row.s_last_seen_at,
        revoked_at: row.s_revoked_at,
        created_at: row.s_created_at,
      }),
      user: mapUserRow({
        id: row.u_id,
        email: row.u_email,
        password_hash: row.u_password_hash,
        email_verified_at: row.u_email_verified_at,
        role: row.u_role,
        status: row.u_status,
        created_at: row.u_created_at,
        updated_at: row.u_updated_at,
      }),
    };
  }

  async touchSession(sessionId: string): Promise<void> {
    await this.pool.query(
      `UPDATE user_sessions
       SET last_seen_at = NOW()
       WHERE id = $1 AND revoked_at IS NULL`,
      [sessionId]
    );
  }

  async listActiveSessionsForUser(userId: string): Promise<SessionRecord[]> {
    const res = await this.pool.query(
      `SELECT id, user_id, token_hash, device_label, ip_prefix, expires_at, last_seen_at, revoked_at, created_at
       FROM user_sessions
       WHERE user_id = $1 AND revoked_at IS NULL AND expires_at > NOW()
       ORDER BY last_seen_at DESC`,
      [userId]
    );
    return res.rows.map(mapSessionRow);
  }

  async revokeSessionForUser(userId: string, sessionId: string): Promise<boolean> {
    // Strict owner scoping: cannot revoke another user's session even by guessing sessionId
    const res = await this.pool.query(
      `UPDATE user_sessions
       SET revoked_at = NOW()
       WHERE id = $1 AND user_id = $2 AND revoked_at IS NULL`,
      [sessionId, userId]
    );
    return (res.rowCount ?? 0) > 0;
  }

  async revokeAllSessionsForUser(userId: string): Promise<number> {
    const res = await this.pool.query(
      `UPDATE user_sessions
       SET revoked_at = NOW()
       WHERE user_id = $1 AND revoked_at IS NULL`,
      [userId]
    );
    return res.rowCount ?? 0;
  }

  async writeAuditLog(input: {
    actorUserId: string | null;
    action: string;
    outcome: 'ok' | 'denied' | 'error';
    metadataRedacted?: Record<string, string | number | boolean | null>;
  }): Promise<void> {
    await this.pool.query(
      `INSERT INTO audit_logs (actor_user_id, action, outcome, metadata_redacted)
       VALUES ($1, $2, $3, $4::jsonb)`,
      [input.actorUserId, input.action, input.outcome, JSON.stringify(input.metadataRedacted ?? {})]
    );
  }
}

/**
 * Multi-instance safe PostgreSQL sliding-window rate limiter.
 */
export class PostgresRateLimiter implements RateLimiter {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async consume(bucketKey: string, maxHits: number, windowSec: number): Promise<RateLimitResult> {
    const res = await this.pool.query<{ hit_count: number; expires_at: Date }>(
      `INSERT INTO rate_limit_buckets (bucket_key, window_start, hit_count, expires_at)
       VALUES ($1, NOW(), 1, NOW() + ($2 * INTERVAL '1 second'))
       ON CONFLICT (bucket_key) DO UPDATE SET
         hit_count = CASE
           WHEN rate_limit_buckets.expires_at <= NOW() THEN 1
           ELSE rate_limit_buckets.hit_count + 1
         END,
         window_start = CASE
           WHEN rate_limit_buckets.expires_at <= NOW() THEN NOW()
           ELSE rate_limit_buckets.window_start
         END,
         expires_at = CASE
           WHEN rate_limit_buckets.expires_at <= NOW() THEN NOW() + ($2 * INTERVAL '1 second')
           ELSE rate_limit_buckets.expires_at
         END
       RETURNING hit_count, expires_at`,
      [bucketKey, windowSec]
    );

    const hitCount = Number(res.rows[0]?.hit_count ?? 1);
    const expiresAt = new Date(res.rows[0]?.expires_at ?? Date.now() + windowSec * 1000);
    const retryAfterSec = Math.max(1, Math.ceil((expiresAt.getTime() - Date.now()) / 1000));
    const allowed = hitCount <= maxHits;
    return {
      allowed,
      remaining: Math.max(0, maxHits - hitCount),
      retryAfterSec: allowed ? 0 : retryAfterSec,
    };
  }
}
