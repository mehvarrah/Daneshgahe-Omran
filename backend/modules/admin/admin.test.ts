import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import http from 'node:http';
import { loadBackendConfig } from '../../config/env.ts';
import { createApiV1Router } from '../../http/router.ts';
import { InMemoryMailTransport } from '../../infra/mail/transport.ts';
import { InMemoryAdminRepository } from './memory_repo.ts';
import { InMemoryAuthRepository, InMemoryRateLimiter } from '../auth/memory_repo.ts';
import { AuthService } from '../auth/service.ts';
import { InMemoryJourneyRepository } from '../journey/memory_repo.ts';
import { InMemoryLearningRepository } from '../learning/memory_repo.ts';
import { InMemoryLibraryRepository } from '../library/memory_repo.ts';
import { InMemoryProjectsRepository } from '../projects/memory_repo.ts';

class TestCookieJar {
  private cookies = new Map<string, string>();
  capture(res: Response): void {
    const raw =
      typeof (res.headers as unknown as { getSetCookie?: () => string[] }).getSetCookie === 'function'
        ? (res.headers as unknown as { getSetCookie: () => string[] }).getSetCookie()
        : [];
    for (const line of raw) {
      const [pair] = line.split(';');
      const idx = pair.indexOf('=');
      if (idx <= 0) continue;
      const key = pair.slice(0, idx).trim();
      const val = pair.slice(idx + 1).trim();
      if (!val || /Max-Age=0/i.test(line)) this.cookies.delete(key);
      else this.cookies.set(key, val);
    }
  }
  get(name: string): string {
    return this.cookies.get(name) ?? '';
  }
  header(): string {
    return [...this.cookies.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
  }
}

async function startAdminTestServer(extraEnv: Record<string, string> = {}) {
  const config = loadBackendConfig({
    NODE_ENV: 'test',
    APP_URL: 'http://localhost:3000',
    AUTH_ENABLED: 'true',
    STORAGE_MODE: 'local_file',
    REQUIRE_EMAIL_VERIFICATION: 'false',
    ...extraEnv,
  });
  const authRepo = new InMemoryAuthRepository();
  const rateLimiter = new InMemoryRateLimiter();
  const libraryRepo = new InMemoryLibraryRepository();
  const learningRepo = new InMemoryLearningRepository({
    libraryCountsProvider: (uid) => libraryRepo.getActiveCounts(uid),
  });
  const journeyRepo = new InMemoryJourneyRepository();
  const projectsRepo = new InMemoryProjectsRepository();
  const adminRepo = new InMemoryAdminRepository({
    authRepo,
    learningRepo,
    journeyRepo,
    libraryRepo,
    projectsRepo,
  });
  const mail = new InMemoryMailTransport();
  const authService = new AuthService({ repo: authRepo, mail, config });

  const app = express();
  app.use(
    '/api/v1',
    createApiV1Router({
      config,
      checkReadiness: async () => ({ ready: true, mode: 'local_file' }),
      authService,
      rateLimiter,
      learningRepo,
      journeyRepo,
      libraryRepo,
      projectsRepo,
      adminRepo,
    })
  );

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const addr = server.address();
  assert(addr && typeof addr === 'object');
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  const req = async (
    jar: TestCookieJar,
    method: string,
    path: string,
    body?: unknown
  ): Promise<{ status: number; json: Record<string, unknown> }> => {
    const headers: Record<string, string> = {
      origin: 'http://localhost:3000',
    };
    const cookie = jar.header();
    if (cookie) headers.cookie = cookie;
    if (method !== 'GET' && method !== 'HEAD') {
      headers['content-type'] = 'application/json';
      const csrf = jar.get('omran_csrf');
      if (csrf) headers['x-csrf-token'] = csrf;
    }
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    jar.capture(res);
    const json = (await res.json()) as Record<string, unknown>;
    return { status: res.status, json };
  };

  const registerAndLogin = async (email: string, password: string, displayName: string) => {
    const jar = new TestCookieJar();
    const csrfRes = await req(jar, 'GET', '/api/v1/auth/csrf');
    assert.equal(csrfRes.status, 200);
    const reg = await req(jar, 'POST', '/api/v1/auth/register', { email, password, displayName });
    assert.equal(reg.status, 202);
    const login = await req(jar, 'POST', '/api/v1/auth/login', { email, password });
    assert.equal(login.status, 200);
    const me = await req(jar, 'GET', '/api/v1/me');
    assert.equal(me.status, 200);
    return { jar, userId: String(me.json.id) };
  };

  return {
    server,
    req,
    registerAndLogin,
    learningRepo,
    journeyRepo,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

test('Admin RBAC enforces strict 403 for students, locks bootstrap after first admin, and guards last-admin & self-lockout', async () => {
  const ctx = await startAdminTestServer();
  try {
    const alice = await ctx.registerAndLogin('alice-admin@example.com', 'CivilEngPass2026!', 'مهندس آلیس');
    const bob = await ctx.registerAndLogin('bob-student@example.com', 'StudentPass2026!', 'دانشجو باب');

    // Seed real learning progress for Bob so analytics verify cross-user counts
    await ctx.learningRepo.upsertProgress(bob.userId, {
      contentKind: 'lesson',
      contentId: 'f7_ch08',
      facultyId: 'fac07',
      status: 'completed',
    });

    // 1. Non-admin gets strict 403 on all management endpoints
    const forbiddenOverview = await ctx.req(bob.jar, 'GET', '/api/v1/admin/overview');
    assert.equal(forbiddenOverview.status, 403);
    const forbiddenUsers = await ctx.req(bob.jar, 'GET', '/api/v1/admin/users');
    assert.equal(forbiddenUsers.status, 403);
    const forbiddenAudit = await ctx.req(bob.jar, 'GET', '/api/v1/admin/audit-logs');
    assert.equal(forbiddenAudit.status, 403);

    // 2. Before any admin exists, status reports bootstrapAvailable=true
    const statusBefore = await ctx.req(alice.jar, 'GET', '/api/v1/admin/status');
    assert.equal(statusBefore.status, 200);
    assert.equal(statusBefore.json.isAdmin, false);
    assert.equal(statusBefore.json.bootstrapAvailable, true);

    // Wrong password on bootstrap is rejected with 401
    const badPw = await ctx.req(alice.jar, 'POST', '/api/v1/admin/bootstrap', {
      password: 'WrongPassword123!',
    });
    assert.equal(badPw.status, 401);

    // Valid password claims initial admin atomically
    const claimed = await ctx.req(alice.jar, 'POST', '/api/v1/admin/bootstrap', {
      password: 'CivilEngPass2026!',
    });
    assert.equal(claimed.status, 200);
    assert.equal(claimed.json.role, 'admin');

    // Bootstrap is now permanently locked for Bob
    const bobStatus = await ctx.req(bob.jar, 'GET', '/api/v1/admin/status');
    assert.equal(bobStatus.json.bootstrapAvailable, false);
    const bobBootstrap = await ctx.req(bob.jar, 'POST', '/api/v1/admin/bootstrap', {
      password: 'StudentPass2026!',
    });
    assert.equal(bobBootstrap.status, 403);

    // 3. Alice (admin) sees real overview metrics & user list
    const overview = await ctx.req(alice.jar, 'GET', '/api/v1/admin/overview');
    assert.equal(overview.status, 200);
    const totals = overview.json.totals as Record<string, number>;
    assert.equal(totals.totalUsers, 2);
    assert.equal(totals.adminUsers, 1);
    assert.equal(totals.totalCompletedLessons, 1);
    assert.equal((overview.json.dailyTrend14d as unknown[]).length, 14);

    const listRes = await ctx.req(alice.jar, 'GET', '/api/v1/admin/users?search=bob');
    assert.equal(listRes.status, 200);
    assert.equal(listRes.json.total, 1);
    const listedUsers = listRes.json.users as Array<Record<string, unknown>>;
    assert.equal(listedUsers[0].email, 'bob-student@example.com');
    assert.equal('passwordHash' in listedUsers[0], false);

    // 4. Self-demotion & self-suspension are strictly blocked (409)
    const selfDemote = await ctx.req(alice.jar, 'PATCH', `/api/v1/admin/users/${alice.userId}`, {
      role: 'student',
    });
    assert.equal(selfDemote.status, 409);
    const selfSuspend = await ctx.req(alice.jar, 'PATCH', `/api/v1/admin/users/${alice.userId}`, {
      status: 'suspended',
    });
    assert.equal(selfSuspend.status, 409);

    // 5. Suspending Bob immediately invalidates Bob's active session cookie
    const suspendBob = await ctx.req(alice.jar, 'PATCH', `/api/v1/admin/users/${bob.userId}`, {
      status: 'suspended',
    });
    assert.equal(suspendBob.status, 200);
    assert.equal(suspendBob.json.revokedSessions, 1);
    const bobAfterSuspend = await ctx.req(bob.jar, 'GET', '/api/v1/me');
    assert.equal(bobAfterSuspend.status, 401);

    // 6. Reactivating & promoting Bob works, and audit log captures admin events
    const reactivateBob = await ctx.req(alice.jar, 'PATCH', `/api/v1/admin/users/${bob.userId}`, {
      status: 'active',
      role: 'admin',
      emailVerified: true,
    });
    assert.equal(reactivateBob.status, 200);

    const auditRes = await ctx.req(alice.jar, 'GET', '/api/v1/admin/audit-logs?limit=20');
    assert.equal(auditRes.status, 200);
    const logs = auditRes.json.logs as Array<{ action: string }>;
    assert.ok(logs.some((l) => l.action === 'admin.bootstrap.claimed'));
    assert.ok(logs.some((l) => l.action === 'admin.user.updated'));
  } finally {
    await ctx.close();
  }
});

test('POST /api/v1/me/change-password verifies current password, updates hash, and rotates session safely', async () => {
  const ctx = await startAdminTestServer();
  try {
    const user = await ctx.registerAndLogin('pw-change@example.com', 'InitialPass2026!', 'مهندس رمز');

    // Wrong current password rejected
    const wrong = await ctx.req(user.jar, 'POST', '/api/v1/me/change-password', {
      currentPassword: 'NotMyPassword123!',
      newPassword: 'UpdatedPass2026!',
    });
    assert.equal(wrong.status, 401);

    // Same password rejected
    const same = await ctx.req(user.jar, 'POST', '/api/v1/me/change-password', {
      currentPassword: 'InitialPass2026!',
      newPassword: 'InitialPass2026!',
    });
    assert.equal(same.status, 400);

    // Valid password change rotates session and keeps current jar authenticated
    const changed = await ctx.req(user.jar, 'POST', '/api/v1/me/change-password', {
      currentPassword: 'InitialPass2026!',
      newPassword: 'UpdatedStrongPass2026!',
    });
    assert.equal(changed.status, 200);
    assert.equal(changed.json.ok, true);

    const meStillAuthed = await ctx.req(user.jar, 'GET', '/api/v1/me');
    assert.equal(meStillAuthed.status, 200);

    // Fresh login works ONLY with new password
    const freshJar = new TestCookieJar();
    await ctx.req(freshJar, 'GET', '/api/v1/auth/csrf');
    const oldLogin = await ctx.req(freshJar, 'POST', '/api/v1/auth/login', {
      email: 'pw-change@example.com',
      password: 'InitialPass2026!',
    });
    assert.equal(oldLogin.status, 401);
    const newLogin = await ctx.req(freshJar, 'POST', '/api/v1/auth/login', {
      email: 'pw-change@example.com',
      password: 'UpdatedStrongPass2026!',
    });
    assert.equal(newLogin.status, 200);
  } finally {
    await ctx.close();
  }
});

test('ADMIN_EMAILS config is preserved by loadBackendConfig for allowlisted bootstrap, and PATCH /api/v1/me accepts fac14', async () => {
  const ctx = await startAdminTestServer({
    ADMIN_EMAILS: 'allowlisted-co-admin@example.com, owner@example.com',
  });
  try {
    const first = await ctx.registerAndLogin('first-admin@example.com', 'FirstAdminPass2026!', 'مدیر اول');
    const second = await ctx.registerAndLogin(
      'allowlisted-co-admin@example.com',
      'CoAdminPass2026!',
      'مدیر همکار'
    );
    const outsider = await ctx.registerAndLogin('student@example.com', 'StudentPass2026!', 'دانشجو');

    // First admin claims initial bootstrap
    const firstClaim = await ctx.req(first.jar, 'POST', '/api/v1/admin/bootstrap', {
      password: 'FirstAdminPass2026!',
    });
    assert.equal(firstClaim.status, 200);

    // Outsider is locked out, whereas ADMIN_EMAILS allowlisted user can still self-claim
    const outsiderStatus = await ctx.req(outsider.jar, 'GET', '/api/v1/admin/status');
    assert.equal(outsiderStatus.json.bootstrapAvailable, false);

    const secondStatus = await ctx.req(second.jar, 'GET', '/api/v1/admin/status');
    assert.equal(secondStatus.json.bootstrapAvailable, true);
    assert.equal(secondStatus.json.bootstrapReason, 'allowlisted_email');

    const secondClaim = await ctx.req(second.jar, 'POST', '/api/v1/admin/bootstrap', {
      password: 'CoAdminPass2026!',
    });
    assert.equal(secondClaim.status, 200);
    assert.equal(secondClaim.json.role, 'admin');

    // Faculty 14 (Basic Sciences) is accepted as activeFacultyId
    const fac14Patch = await ctx.req(outsider.jar, 'PATCH', '/api/v1/me', {
      activeFacultyId: 'fac14',
    });
    assert.equal(fac14Patch.status, 200);
    assert.equal((fac14Patch.json.profile as { activeFacultyId?: string }).activeFacultyId, 'fac14');
  } finally {
    await ctx.close();
  }
});
