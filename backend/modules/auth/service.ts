import type { BackendConfig } from '../../config/env.ts';
import type { MailTransport } from '../../infra/mail/transport.ts';
import { ApiHttpError } from '../../http/errors.ts';
import {
  generateOpaqueToken,
  getArgon2Options,
  hashPassword,
  sha256Buffer,
  verifyDummyPassword,
  verifyPassword,
} from './crypto.ts';
import type {
  AuthRepository,
  ProfilePatch,
  PublicSessionView,
  SessionRecord,
  UserProfileRecord,
  UserRecord,
} from './types.ts';

const EMAIL_VERIFY_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const PASSWORD_RESET_TTL_MS = 30 * 60 * 1000; // 30 minutes
const SESSION_TTL_MS = 14 * 24 * 60 * 60 * 1000; // 14 days

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export class AuthService {
  private readonly repo: AuthRepository;
  private readonly mail: MailTransport;
  private readonly config: Pick<BackendConfig, 'NODE_ENV' | 'APP_URL' | 'REQUIRE_EMAIL_VERIFICATION'>;

  constructor(deps: {
    repo: AuthRepository;
    mail: MailTransport;
    config: Pick<BackendConfig, 'NODE_ENV' | 'APP_URL' | 'REQUIRE_EMAIL_VERIFICATION'>;
  }) {
    this.repo = deps.repo;
    this.mail = deps.mail;
    this.config = deps.config;
  }

  async register(input: {
    email: string;
    password: string;
    displayName?: string;
  }): Promise<{ accepted: true }> {
    const email = normalizeEmail(input.email);
    const existing = await this.repo.findUserByEmail(email);

    if (existing) {
      // Equalize timing and never reveal whether this email already exists
      await verifyDummyPassword(input.password, this.config.NODE_ENV);
      await this.repo.writeAuditLog({
        actorUserId: existing.id,
        action: 'auth.register.duplicate_suppressed',
        outcome: 'denied',
      });
      return { accepted: true };
    }

    const passwordHash = await hashPassword(input.password, getArgon2Options(this.config.NODE_ENV));
    const displayName = (input.displayName ?? '').trim().slice(0, 80);

    let createdUser: UserRecord;
    try {
      const created = await this.repo.createUserWithProfile({
        email,
        passwordHash,
        displayName,
      });
      createdUser = created.user;
    } catch (err) {
      // Handle race condition on unique email constraint without enumerating
      if (err && typeof err === 'object' && (err as { code?: string }).code === '23505') {
        return { accepted: true };
      }
      throw err;
    }

    const rawVerifyToken = generateOpaqueToken(32);
    await this.repo.createAuthToken({
      userId: createdUser.id,
      purpose: 'email_verify',
      tokenHash: sha256Buffer(rawVerifyToken),
      expiresAt: new Date(Date.now() + EMAIL_VERIFY_TTL_MS),
    });

    const verifyUrl = `${this.config.APP_URL.replace(/\/$/, '')}/verify-email?token=${encodeURIComponent(rawVerifyToken)}`;
    await this.mail.send({
      to: email,
      category: 'email_verify',
      subject: 'تأیید ایمیل حساب کاربری — دانشگاه عمران',
      text: [
        'سلام،',
        'برای تأیید ایمیل خود در دانشگاه عمران، لینک زیر را باز کنید (اعتبار ۲۴ ساعت، یک‌بارمصرف):',
        verifyUrl,
        '',
        'اگر این درخواست از طرف شما نبوده است، این پیام را نادیده بگیرید.',
      ].join('\n'),
    });

    await this.repo.writeAuditLog({
      actorUserId: createdUser.id,
      action: 'auth.register',
      outcome: 'ok',
    });

    return { accepted: true };
  }

  async verifyEmail(rawToken: string): Promise<{ verified: true }> {
    const consumed = await this.repo.consumeAuthToken('email_verify', sha256Buffer(rawToken));
    if (!consumed) {
      throw new ApiHttpError(400, 'BAD_REQUEST', 'Verification link is invalid or expired');
    }
    await this.repo.markEmailVerified(consumed.userId);
    await this.repo.writeAuditLog({
      actorUserId: consumed.userId,
      action: 'auth.verify_email',
      outcome: 'ok',
    });
    return { verified: true };
  }

  async login(input: {
    email: string;
    password: string;
    deviceLabel: string;
    ipPrefix: string | null;
    priorSessionToken?: string;
  }): Promise<{ rawSessionToken: string; session: SessionRecord; user: UserRecord; profile: UserProfileRecord }> {
    const email = normalizeEmail(input.email);
    const user = await this.repo.findUserByEmail(email);

    if (!user || user.status !== 'active') {
      await verifyDummyPassword(input.password, this.config.NODE_ENV);
      await this.repo.writeAuditLog({
        actorUserId: user?.id ?? null,
        action: 'auth.login',
        outcome: 'denied',
        metadataRedacted: { reason: 'invalid_credentials' },
      });
      throw new ApiHttpError(401, 'UNAUTHORIZED', 'Invalid email or password');
    }

    const passwordOk = await verifyPassword(user.passwordHash, input.password);
    if (!passwordOk) {
      await this.repo.writeAuditLog({
        actorUserId: user.id,
        action: 'auth.login',
        outcome: 'denied',
        metadataRedacted: { reason: 'invalid_credentials' },
      });
      throw new ApiHttpError(401, 'UNAUTHORIZED', 'Invalid email or password');
    }

    if (this.config.REQUIRE_EMAIL_VERIFICATION && !user.emailVerifiedAt) {
      await this.repo.writeAuditLog({
        actorUserId: user.id,
        action: 'auth.login',
        outcome: 'denied',
        metadataRedacted: { reason: 'email_unverified' },
      });
      throw new ApiHttpError(
        403,
        'FORBIDDEN',
        'Please verify your email address before signing in'
      );
    }

    // Session rotation: revoke any prior active session cookie on this browser before issuing a new one
    if (input.priorSessionToken) {
      const prior = await this.repo.findActiveSessionByTokenHash(sha256Buffer(input.priorSessionToken));
      if (prior) {
        await this.repo.revokeSessionForUser(prior.user.id, prior.session.id);
      }
    }

    const rawSessionToken = generateOpaqueToken(32);
    const session = await this.repo.createSession({
      userId: user.id,
      tokenHash: sha256Buffer(rawSessionToken),
      deviceLabel: input.deviceLabel.slice(0, 120),
      ipPrefix: input.ipPrefix,
      expiresAt: new Date(Date.now() + SESSION_TTL_MS),
    });

    const profile =
      (await this.repo.getProfile(user.id)) ??
      (await this.repo.updateProfile(user.id, {}));

    await this.repo.writeAuditLog({
      actorUserId: user.id,
      action: 'auth.login',
      outcome: 'ok',
      metadataRedacted: { sessionId: session.id },
    });

    return { rawSessionToken, session, user, profile };
  }

  async resolveSession(rawSessionToken: string): Promise<{ session: SessionRecord; user: UserRecord } | null> {
    if (!rawSessionToken || rawSessionToken.length < 24) return null;
    const found = await this.repo.findActiveSessionByTokenHash(sha256Buffer(rawSessionToken));
    if (!found) return null;
    await this.repo.touchSession(found.session.id);
    return found;
  }

  async logout(userId: string, sessionId: string): Promise<void> {
    await this.repo.revokeSessionForUser(userId, sessionId);
    await this.repo.writeAuditLog({
      actorUserId: userId,
      action: 'auth.logout',
      outcome: 'ok',
      metadataRedacted: { sessionId },
    });
  }

  async logoutAll(userId: string): Promise<{ revokedCount: number }> {
    const revokedCount = await this.repo.revokeAllSessionsForUser(userId);
    await this.repo.writeAuditLog({
      actorUserId: userId,
      action: 'auth.logout_all',
      outcome: 'ok',
      metadataRedacted: { revokedCount },
    });
    return { revokedCount };
  }

  async requestPasswordReset(emailRaw: string): Promise<{ accepted: true }> {
    const email = normalizeEmail(emailRaw);
    const user = await this.repo.findUserByEmail(email);

    if (!user || user.status !== 'active') {
      // Never disclose whether the email exists
      return { accepted: true };
    }

    const rawResetToken = generateOpaqueToken(32);
    await this.repo.createAuthToken({
      userId: user.id,
      purpose: 'password_reset',
      tokenHash: sha256Buffer(rawResetToken),
      expiresAt: new Date(Date.now() + PASSWORD_RESET_TTL_MS),
    });

    const resetUrl = `${this.config.APP_URL.replace(/\/$/, '')}/reset-password?token=${encodeURIComponent(rawResetToken)}`;
    await this.mail.send({
      to: email,
      category: 'password_reset',
      subject: 'بازیابی گذرواژه — دانشگاه عمران',
      text: [
        'سلام،',
        'برای تعیین گذرواژهٔ جدید در دانشگاه عمران، لینک زیر را باز کنید (اعتبار ۳۰ دقیقه، یک‌بارمصرف):',
        resetUrl,
        '',
        'پس از تغییر گذرواژه، همهٔ نشست‌های فعال روی دستگاه‌های دیگر بسته می‌شوند.',
      ].join('\n'),
    });

    await this.repo.writeAuditLog({
      actorUserId: user.id,
      action: 'auth.forgot_password',
      outcome: 'ok',
    });

    return { accepted: true };
  }

  async resetPassword(rawToken: string, newPassword: string): Promise<{ reset: true }> {
    const consumed = await this.repo.consumeAuthToken('password_reset', sha256Buffer(rawToken));
    if (!consumed) {
      throw new ApiHttpError(400, 'BAD_REQUEST', 'Password reset token is invalid or expired');
    }

    const newHash = await hashPassword(newPassword, getArgon2Options(this.config.NODE_ENV));
    await this.repo.updatePasswordHashAndRevokeSessions(consumed.userId, newHash);

    await this.repo.writeAuditLog({
      actorUserId: consumed.userId,
      action: 'auth.reset_password',
      outcome: 'ok',
    });

    return { reset: true };
  }

  async getMe(user: UserRecord): Promise<{
    id: string;
    email: string;
    emailVerified: boolean;
    role: string;
    profile: {
      displayName: string;
      avatarUrl: string | null;
      preferredLang: string;
      preferredTheme: string;
      activeFacultyId: string | null;
      updatedAt: string;
    };
  }> {
    const profile =
      (await this.repo.getProfile(user.id)) ??
      (await this.repo.updateProfile(user.id, {}));

    return {
      id: user.id,
      email: user.email,
      emailVerified: Boolean(user.emailVerifiedAt),
      role: user.role,
      profile: {
        displayName: profile.displayName,
        avatarUrl: profile.avatarUrl ?? null,
        preferredLang: profile.preferredLang,
        preferredTheme: profile.preferredTheme,
        activeFacultyId: profile.activeFacultyId,
        updatedAt: profile.updatedAt.toISOString(),
      },
    };
  }

  async updateMe(userId: string, patch: ProfilePatch): Promise<{
    displayName: string;
    avatarUrl: string | null;
    preferredLang: string;
    preferredTheme: string;
    activeFacultyId: string | null;
    updatedAt: string;
  }> {
    const updated = await this.repo.updateProfile(userId, patch);
    await this.repo.writeAuditLog({
      actorUserId: userId,
      action: 'profile.update',
      outcome: 'ok',
    });
    return {
      displayName: updated.displayName,
      avatarUrl: updated.avatarUrl ?? null,
      preferredLang: updated.preferredLang,
      preferredTheme: updated.preferredTheme,
      activeFacultyId: updated.activeFacultyId,
      updatedAt: updated.updatedAt.toISOString(),
    };
  }

  async listSessions(userId: string, currentSessionId: string): Promise<PublicSessionView[]> {
    const sessions = await this.repo.listActiveSessionsForUser(userId);
    return sessions.map((s) => ({
      id: s.id,
      deviceLabel: s.deviceLabel,
      ipPrefix: s.ipPrefix,
      expiresAt: s.expiresAt.toISOString(),
      lastSeenAt: s.lastSeenAt.toISOString(),
      createdAt: s.createdAt.toISOString(),
      isCurrent: s.id === currentSessionId,
    }));
  }

  async revokeOwnSession(userId: string, targetSessionId: string): Promise<void> {
    const revoked = await this.repo.revokeSessionForUser(userId, targetSessionId);
    if (!revoked) {
      throw new ApiHttpError(404, 'NOT_FOUND', 'Session not found');
    }
    await this.repo.writeAuditLog({
      actorUserId: userId,
      action: 'auth.revoke_session',
      outcome: 'ok',
      metadataRedacted: { targetSessionId },
    });
  }

  async recordAuditEvent(input: {
    actorUserId: string | null;
    action: string;
    outcome: 'ok' | 'denied' | 'error';
    metadataRedacted?: Record<string, string | number | boolean | null>;
  }): Promise<void> {
    await this.repo.writeAuditLog(input);
  }
}
