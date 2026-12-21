import crypto from 'node:crypto';
import type {
  AuthRepository,
  AuthTokenPurpose,
  AuthTokenRecord,
  ProfilePatch,
  RateLimiter,
  RateLimitResult,
  SessionRecord,
  UserProfileRecord,
  UserRecord,
} from './types.ts';

/**
 * Deterministic in-memory AuthRepository strictly for unit/HTTP tests when PostgreSQL is unavailable.
 * Mirrors the exact constraints, owner scoping, and single-use token rules of PostgresAuthRepository.
 */
export class InMemoryAuthRepository implements AuthRepository {
  private readonly users = new Map<string, UserRecord>();
  private readonly profiles = new Map<string, UserProfileRecord>();
  private readonly sessions = new Map<string, SessionRecord>();
  private readonly tokens = new Map<string, AuthTokenRecord>();
  readonly auditLogs: Array<{
    actorUserId: string | null;
    action: string;
    outcome: 'ok' | 'denied' | 'error';
    metadataRedacted: Record<string, string | number | boolean | null>;
    createdAt: Date;
  }> = [];

  async findUserByEmail(normalizedEmail: string): Promise<UserRecord | null> {
    const target = normalizedEmail.toLowerCase();
    for (const user of this.users.values()) {
      if (user.email.toLowerCase() === target) return { ...user };
    }
    return null;
  }

  async findUserById(userId: string): Promise<UserRecord | null> {
    const user = this.users.get(userId);
    return user ? { ...user } : null;
  }

  async createUserWithProfile(input: {
    email: string;
    passwordHash: string;
    displayName: string;
  }): Promise<{ user: UserRecord; profile: UserProfileRecord }> {
    const existing = await this.findUserByEmail(input.email);
    if (existing) {
      const err = new Error('duplicate key value violates unique constraint "ux_users_email_lower"');
      (err as { code?: string }).code = '23505';
      throw err;
    }
    const now = new Date();
    const id = crypto.randomUUID();
    const user: UserRecord = {
      id,
      email: input.email.toLowerCase().trim(),
      passwordHash: input.passwordHash,
      emailVerifiedAt: null,
      role: 'student',
      status: 'active',
      createdAt: now,
      updatedAt: now,
    };
    const profile: UserProfileRecord = {
      userId: id,
      displayName: input.displayName,
      preferredLang: 'fa',
      preferredTheme: 'light',
      activeFacultyId: null,
      updatedAt: now,
    };
    this.users.set(id, user);
    this.profiles.set(id, profile);
    return { user: { ...user }, profile: { ...profile } };
  }

  async markEmailVerified(userId: string): Promise<void> {
    const user = this.users.get(userId);
    if (user && user.status === 'active') {
      user.emailVerifiedAt = user.emailVerifiedAt ?? new Date();
      user.updatedAt = new Date();
    }
  }

  async updatePasswordHashAndRevokeSessions(
    userId: string,
    newPasswordHash: string
  ): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.passwordHash = newPasswordHash;
      user.updatedAt = new Date();
    }
    await this.revokeAllSessionsForUser(userId);
  }

  async getProfile(userId: string): Promise<UserProfileRecord | null> {
    const p = this.profiles.get(userId);
    return p ? { ...p } : null;
  }

  async updateProfile(userId: string, patch: ProfilePatch): Promise<UserProfileRecord> {
    const now = new Date();
    const current: UserProfileRecord = this.profiles.get(userId) ?? {
      userId,
      displayName: '',
      preferredLang: 'fa',
      preferredTheme: 'light',
      activeFacultyId: null,
      updatedAt: now,
    };
    const updated: UserProfileRecord = {
      ...current,
      ...(patch.displayName !== undefined ? { displayName: patch.displayName } : {}),
      ...(patch.preferredLang !== undefined ? { preferredLang: patch.preferredLang } : {}),
      ...(patch.preferredTheme !== undefined ? { preferredTheme: patch.preferredTheme } : {}),
      ...(Object.prototype.hasOwnProperty.call(patch, 'activeFacultyId')
        ? { activeFacultyId: patch.activeFacultyId ?? null }
        : {}),
      updatedAt: now,
    };
    this.profiles.set(userId, updated);
    return { ...updated };
  }

  async createAuthToken(input: {
    userId: string;
    purpose: AuthTokenPurpose;
    tokenHash: Buffer;
    expiresAt: Date;
  }): Promise<AuthTokenRecord> {
    const rec: AuthTokenRecord = {
      id: crypto.randomUUID(),
      userId: input.userId,
      purpose: input.purpose,
      tokenHash: Buffer.from(input.tokenHash),
      expiresAt: input.expiresAt,
      usedAt: null,
      createdAt: new Date(),
    };
    this.tokens.set(rec.tokenHash.toString('hex'), rec);
    return { ...rec };
  }

  async consumeAuthToken(
    purpose: AuthTokenPurpose,
    tokenHash: Buffer
  ): Promise<{ userId: string } | null> {
    const rec = this.tokens.get(tokenHash.toString('hex'));
    if (!rec || rec.purpose !== purpose || rec.usedAt !== null || rec.expiresAt.getTime() <= Date.now()) {
      return null;
    }
    rec.usedAt = new Date();
    return { userId: rec.userId };
  }

  async createSession(input: {
    userId: string;
    tokenHash: Buffer;
    deviceLabel: string;
    ipPrefix: string | null;
    expiresAt: Date;
  }): Promise<SessionRecord> {
    const now = new Date();
    const rec: SessionRecord = {
      id: crypto.randomUUID(),
      userId: input.userId,
      tokenHash: Buffer.from(input.tokenHash),
      deviceLabel: input.deviceLabel,
      ipPrefix: input.ipPrefix,
      expiresAt: input.expiresAt,
      lastSeenAt: now,
      revokedAt: null,
      createdAt: now,
    };
    this.sessions.set(rec.id, rec);
    return { ...rec };
  }

  async findActiveSessionByTokenHash(
    tokenHash: Buffer
  ): Promise<{ session: SessionRecord; user: UserRecord } | null> {
    const targetHex = tokenHash.toString('hex');
    const now = Date.now();
    for (const session of this.sessions.values()) {
      if (
        session.tokenHash.toString('hex') === targetHex &&
        session.revokedAt === null &&
        session.expiresAt.getTime() > now
      ) {
        const user = this.users.get(session.userId);
        if (user && user.status === 'active') {
          return { session: { ...session }, user: { ...user } };
        }
      }
    }
    return null;
  }

  async touchSession(sessionId: string): Promise<void> {
    const s = this.sessions.get(sessionId);
    if (s && s.revokedAt === null) {
      s.lastSeenAt = new Date();
    }
  }

  async listActiveSessionsForUser(userId: string): Promise<SessionRecord[]> {
    const now = Date.now();
    return Array.from(this.sessions.values())
      .filter((s) => s.userId === userId && s.revokedAt === null && s.expiresAt.getTime() > now)
      .sort((a, b) => b.lastSeenAt.getTime() - a.lastSeenAt.getTime())
      .map((s) => ({ ...s }));
  }

  async revokeSessionForUser(userId: string, sessionId: string): Promise<boolean> {
    const s = this.sessions.get(sessionId);
    if (!s || s.userId !== userId || s.revokedAt !== null) return false;
    s.revokedAt = new Date();
    return true;
  }

  async revokeAllSessionsForUser(userId: string): Promise<number> {
    let count = 0;
    const now = new Date();
    for (const s of this.sessions.values()) {
      if (s.userId === userId && s.revokedAt === null) {
        s.revokedAt = now;
        count++;
      }
    }
    return count;
  }

  async writeAuditLog(input: {
    actorUserId: string | null;
    action: string;
    outcome: 'ok' | 'denied' | 'error';
    metadataRedacted?: Record<string, string | number | boolean | null>;
  }): Promise<void> {
    this.auditLogs.push({
      actorUserId: input.actorUserId,
      action: input.action,
      outcome: input.outcome,
      metadataRedacted: { ...(input.metadataRedacted ?? {}) },
      createdAt: new Date(),
    });
  }
}

export class InMemoryRateLimiter implements RateLimiter {
  private readonly buckets = new Map<string, { count: number; expiresAt: number }>();

  async consume(bucketKey: string, maxHits: number, windowSec: number): Promise<RateLimitResult> {
    const now = Date.now();
    const prev = this.buckets.get(bucketKey);
    if (!prev || prev.expiresAt <= now) {
      this.buckets.set(bucketKey, { count: 1, expiresAt: now + windowSec * 1000 });
      return { allowed: true, remaining: Math.max(0, maxHits - 1), retryAfterSec: 0 };
    }
    prev.count += 1;
    const allowed = prev.count <= maxHits;
    return {
      allowed,
      remaining: Math.max(0, maxHits - prev.count),
      retryAfterSec: allowed ? 0 : Math.max(1, Math.ceil((prev.expiresAt - now) / 1000)),
    };
  }
}
