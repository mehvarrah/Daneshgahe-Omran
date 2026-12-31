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
      avatarUrl: null,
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
      avatarUrl: null,
      preferredLang: 'fa',
      preferredTheme: 'light',
      activeFacultyId: null,
      updatedAt: now,
    };
    const updated: UserProfileRecord = {
      ...current,
      ...(patch.displayName !== undefined ? { displayName: patch.displayName } : {}),
      ...(Object.prototype.hasOwnProperty.call(patch, 'avatarUrl')
        ? { avatarUrl: patch.avatarUrl ?? null }
        : {}),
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

  async revokeAuthTokensForUser(
    userId: string,
    purpose?: AuthTokenPurpose
  ): Promise<number> {
    let count = 0;
    for (const token of this.tokens.values()) {
      if (
        token.userId === userId &&
        token.usedAt === null &&
        (purpose === undefined || token.purpose === purpose)
      ) {
        token.usedAt = new Date();
        count += 1;
      }
    }
    return count;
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

  async purgeUserAccount(userId: string): Promise<boolean> {
    if (!this.users.has(userId)) return false;
    this.users.delete(userId);
    this.profiles.delete(userId);
    for (const [id, session] of this.sessions.entries()) {
      if (session.userId === userId) this.sessions.delete(id);
    }
    for (const [hash, token] of this.tokens.entries()) {
      if (token.userId === userId) this.tokens.delete(hash);
    }
    for (const entry of this.auditLogs) {
      if (entry.actorUserId === userId) entry.actorUserId = null;
    }
    return true;
  }

  listAllUsersForAdmin(): UserRecord[] {
    return Array.from(this.users.values()).map((u) => ({ ...u }));
  }

  listAllProfilesForAdmin(): Map<string, UserProfileRecord> {
    const out = new Map<string, UserProfileRecord>();
    for (const [k, v] of this.profiles.entries()) {
      out.set(k, { ...v });
    }
    return out;
  }

  listAllSessionsForAdmin(): SessionRecord[] {
    return Array.from(this.sessions.values()).map((s) => ({ ...s }));
  }

  updateUserAdminRecord(
    userId: string,
    patch: {
      role?: UserRecord['role'];
      status?: UserRecord['status'];
      emailVerifiedAt?: Date | null;
    }
  ): UserRecord | null {
    const user = this.users.get(userId);
    if (!user) return null;
    if (patch.role !== undefined) user.role = patch.role;
    if (patch.status !== undefined) user.status = patch.status;
    if (Object.prototype.hasOwnProperty.call(patch, 'emailVerifiedAt')) {
      user.emailVerifiedAt = patch.emailVerifiedAt ?? null;
    }
    user.updatedAt = new Date();
    return { ...user };
  }

  exportSnapshot(): {
    users: Array<[string, UserRecord]>;
    profiles: Array<[string, UserProfileRecord]>;
    sessions: Array<[string, SessionRecord]>;
    tokens: Array<[string, AuthTokenRecord]>;
    auditLogs: InMemoryAuthRepository['auditLogs'];
  } {
    return {
      users: Array.from(this.users.entries()),
      profiles: Array.from(this.profiles.entries()),
      sessions: Array.from(this.sessions.entries()),
      tokens: Array.from(this.tokens.entries()),
      auditLogs: this.auditLogs.slice(-500),
    };
  }

  importSnapshot(snap: {
    users?: Array<[string, UserRecord]>;
    profiles?: Array<[string, UserProfileRecord]>;
    sessions?: Array<[string, SessionRecord]>;
    tokens?: Array<[string, AuthTokenRecord]>;
    auditLogs?: InMemoryAuthRepository['auditLogs'];
  }): void {
    this.users.clear();
    this.profiles.clear();
    this.sessions.clear();
    this.tokens.clear();
    this.auditLogs.length = 0;
    const reviveDate = (v: Date | string | null | undefined): Date | null =>
      v === null || v === undefined ? null : v instanceof Date ? v : new Date(v);
    const reviveBuffer = (v: Buffer | { type?: string; data?: number[] }): Buffer =>
      Buffer.isBuffer(v) ? v : Buffer.from(v?.data ?? []);
    for (const [k, v] of snap.users ?? []) {
      this.users.set(k, {
        ...v,
        emailVerifiedAt: reviveDate(v.emailVerifiedAt),
        createdAt: reviveDate(v.createdAt) ?? new Date(),
        updatedAt: reviveDate(v.updatedAt) ?? new Date(),
      });
    }
    for (const [k, v] of snap.profiles ?? []) {
      this.profiles.set(k, {
        ...v,
        avatarUrl: v.avatarUrl ?? null,
        updatedAt: reviveDate(v.updatedAt) ?? new Date(),
      });
    }
    for (const [k, v] of snap.sessions ?? []) {
      this.sessions.set(k, {
        ...v,
        tokenHash: reviveBuffer(v.tokenHash),
        expiresAt: reviveDate(v.expiresAt) ?? new Date(0),
        lastSeenAt: reviveDate(v.lastSeenAt) ?? new Date(),
        revokedAt: reviveDate(v.revokedAt),
        createdAt: reviveDate(v.createdAt) ?? new Date(),
      });
    }
    for (const [k, v] of snap.tokens ?? []) {
      this.tokens.set(k, {
        ...v,
        tokenHash: reviveBuffer(v.tokenHash),
        expiresAt: reviveDate(v.expiresAt) ?? new Date(0),
        usedAt: reviveDate(v.usedAt),
        createdAt: reviveDate(v.createdAt) ?? new Date(),
      });
    }
    for (const entry of snap.auditLogs ?? []) {
      this.auditLogs.push({ ...entry, createdAt: reviveDate(entry.createdAt) ?? new Date() });
    }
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
