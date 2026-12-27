export type UserRole = 'student' | 'admin';
export type UserStatus = 'active' | 'suspended' | 'deleted';
export type PreferredLang = 'fa' | 'bi' | 'en';
export type PreferredTheme = 'light' | 'dark' | 'sepia';
export type AuthTokenPurpose = 'email_verify' | 'password_reset';

export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  emailVerifiedAt: Date | null;
  role: UserRole;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfileRecord {
  userId: string;
  displayName: string;
  avatarUrl: string | null;
  preferredLang: PreferredLang;
  preferredTheme: PreferredTheme;
  activeFacultyId: string | null;
  updatedAt: Date;
}

export interface SessionRecord {
  id: string;
  userId: string;
  tokenHash: Buffer;
  deviceLabel: string;
  ipPrefix: string | null;
  expiresAt: Date;
  lastSeenAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
}

export interface PublicSessionView {
  id: string;
  deviceLabel: string;
  ipPrefix: string | null;
  expiresAt: string;
  lastSeenAt: string;
  createdAt: string;
  isCurrent: boolean;
}

export interface AuthTokenRecord {
  id: string;
  userId: string;
  purpose: AuthTokenPurpose;
  tokenHash: Buffer;
  expiresAt: Date;
  usedAt: Date | null;
  createdAt: Date;
}

export interface ProfilePatch {
  displayName?: string;
  avatarUrl?: string | null;
  preferredLang?: PreferredLang;
  preferredTheme?: PreferredTheme;
  activeFacultyId?: string | null;
}

export interface AuthRepository {
  findUserByEmail(normalizedEmail: string): Promise<UserRecord | null>;
  findUserById(userId: string): Promise<UserRecord | null>;
  createUserWithProfile(input: {
    email: string;
    passwordHash: string;
    displayName: string;
  }): Promise<{ user: UserRecord; profile: UserProfileRecord }>;
  markEmailVerified(userId: string): Promise<void>;
  updatePasswordHashAndRevokeSessions(userId: string, newPasswordHash: string): Promise<void>;

  getProfile(userId: string): Promise<UserProfileRecord | null>;
  updateProfile(userId: string, patch: ProfilePatch): Promise<UserProfileRecord>;

  createAuthToken(input: {
    userId: string;
    purpose: AuthTokenPurpose;
    tokenHash: Buffer;
    expiresAt: Date;
  }): Promise<AuthTokenRecord>;
  consumeAuthToken(purpose: AuthTokenPurpose, tokenHash: Buffer): Promise<{ userId: string } | null>;
  /** Invalidate outstanding (unused) tokens, optionally for one purpose. */
  revokeAuthTokensForUser(userId: string, purpose?: AuthTokenPurpose): Promise<number>;

  createSession(input: {
    userId: string;
    tokenHash: Buffer;
    deviceLabel: string;
    ipPrefix: string | null;
    expiresAt: Date;
  }): Promise<SessionRecord>;
  findActiveSessionByTokenHash(tokenHash: Buffer): Promise<{ session: SessionRecord; user: UserRecord } | null>;
  touchSession(sessionId: string): Promise<void>;
  listActiveSessionsForUser(userId: string): Promise<SessionRecord[]>;
  revokeSessionForUser(userId: string, sessionId: string): Promise<boolean>;
  revokeAllSessionsForUser(userId: string): Promise<number>;

  writeAuditLog(input: {
    actorUserId: string | null;
    action: string;
    outcome: 'ok' | 'denied' | 'error';
    metadataRedacted?: Record<string, string | number | boolean | null>;
  }): Promise<void>;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

export interface RateLimiter {
  consume(bucketKey: string, maxHits: number, windowSec: number): Promise<RateLimitResult>;
}
