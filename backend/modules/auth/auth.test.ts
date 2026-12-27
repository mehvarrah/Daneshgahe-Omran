import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import express from 'express';
import { loadBackendConfig, redactConfigForLog } from '../../config/env.ts';
import { createApiV1Router } from '../../http/router.ts';
import { InMemoryMailTransport } from '../../infra/mail/transport.ts';
import { minimizeIpAddress } from './crypto.ts';
import { shouldUseSecureCookie } from './http_security.ts';
import { InMemoryAuthRepository, InMemoryRateLimiter } from './memory_repo.ts';
import { AuthService } from './service.ts';

class CookieJar {
  private cookies = new Map<string, string>();
  public lastSetCookies: string[] = [];

  capture(res: Response): void {
    const getSetCookie = (res.headers as Headers & { getSetCookie?: () => string[] }).getSetCookie;
    const rawList = typeof getSetCookie === 'function' ? getSetCookie.call(res.headers) : [];
    this.lastSetCookies = rawList;
    for (const raw of rawList) {
      const firstPart = raw.split(';', 1)[0] ?? '';
      const eq = firstPart.indexOf('=');
      if (eq <= 0) continue;
      const name = firstPart.slice(0, eq).trim();
      const value = firstPart.slice(eq + 1).trim();
      if (!value || /max-age=0/i.test(raw) || /expires=thu, 01 jan 1970/i.test(raw)) {
        this.cookies.delete(name);
      } else {
        this.cookies.set(name, value);
      }
    }
  }

  get(name: string): string | undefined {
    return this.cookies.get(name);
  }

  set(name: string, value: string): void {
    this.cookies.set(name, value);
  }

  header(): string {
    return [...this.cookies.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
  }
}

function extractTokenFromMailText(text: string): string {
  const match = text.match(/[?&]token=([A-Za-z0-9_-]{20,})/);
  assert.ok(match && match[1], `Expected token link in mail body, got: ${text}`);
  return match[1];
}

async function startTestServer(authEnabled = true) {
  const config = loadBackendConfig({
    NODE_ENV: 'test',
    APP_URL: 'http://127.0.0.1:3000',
    AUTH_ENABLED: authEnabled ? 'true' : 'false',
    REQUIRE_EMAIL_VERIFICATION: 'true',
    DATABASE_URL: authEnabled ? 'postgresql://omran_app:test_only@127.0.0.1:5432/omran_test' : undefined,
    SMTP_HOST: '127.0.0.1',
    SMTP_PORT: 1025,
    SMTP_USER: 'test_smtp_user',
    SMTP_PASS: 'super_secret_smtp_pass_must_never_log',
  });

  const repo = new InMemoryAuthRepository();
  const rateLimiter = new InMemoryRateLimiter();
  const mail = new InMemoryMailTransport();
  const authService = authEnabled ? new AuthService({ repo, mail, config }) : undefined;

  const app = express();
  app.use(
    '/api/v1',
    createApiV1Router({
      config,
      checkReadiness: async () => ({ ready: true, mode: authEnabled ? 'database' : 'guest_only' }),
      authService,
      rateLimiter: authEnabled ? rateLimiter : undefined,
    })
  );

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;

  return {
    baseUrl,
    config,
    repo,
    rateLimiter,
    mail,
    close: () => new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve()))),
  };
}

async function apiJson(
  baseUrl: string,
  jar: CookieJar,
  method: string,
  path: string,
  opts?: {
    body?: unknown;
    csrf?: string | null;
    origin?: string | null;
    referer?: string | null;
    userAgent?: string;
  }
) {
  const headers: Record<string, string> = {};
  const cookieHeader = jar.header();
  if (cookieHeader) headers['cookie'] = cookieHeader;
  if (opts?.body !== undefined) headers['content-type'] = 'application/json';
  if (opts?.origin !== undefined) {
    if (opts.origin !== null) headers['origin'] = opts.origin;
  } else if (method !== 'GET') {
    headers['origin'] = 'http://127.0.0.1:3000';
  }
  if (opts?.referer) headers['referer'] = opts.referer;
  if (opts?.userAgent) headers['user-agent'] = opts.userAgent;

  if (opts?.csrf !== undefined) {
    if (opts.csrf !== null) headers['x-csrf-token'] = opts.csrf;
  } else if (method !== 'GET') {
    const cookieCsrf = jar.get('omran_csrf');
    if (cookieCsrf) headers['x-csrf-token'] = cookieCsrf;
  }

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: opts?.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  jar.capture(res);
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  return { res, data };
}

test('Phase 3 config defaults, log redaction, Secure cookie flag, and IP minimization', () => {
  const defaultCfg = loadBackendConfig({ NODE_ENV: 'test' });
  assert.equal(defaultCfg.REQUIRE_EMAIL_VERIFICATION, true);
  assert.equal(defaultCfg.SMTP_SECURE, false);

  const prodCfg = loadBackendConfig({
    NODE_ENV: 'production',
    APP_URL: 'https://daneshgaheomran.ai.studio',
    AUTH_ENABLED: 'true',
    DATABASE_URL: 'postgresql://omran_app:strong_real_pw@127.0.0.1:5432/omran_prod',
    SMTP_USER: 'mailer',
    SMTP_PASS: 'top_secret_pass_999',
  });
  assert.equal(shouldUseSecureCookie(prodCfg), true);
  assert.equal(
    shouldUseSecureCookie({ NODE_ENV: 'development', APP_URL: 'http://localhost:3000' }),
    false
  );
  assert.equal(
    shouldUseSecureCookie({ NODE_ENV: 'development', APP_URL: 'https://dev.omran.local' }),
    true
  );

  const redacted = JSON.stringify(redactConfigForLog(prodCfg));
  assert.ok(!redacted.includes('top_secret_pass_999'), 'SMTP_PASS must never appear in logs');
  assert.ok(!redacted.includes('strong_real_pw'), 'DATABASE_URL password must never appear in logs');

  assert.equal(minimizeIpAddress('192.168.42.199'), '192.168.42.0/24');
  assert.equal(minimizeIpAddress('::ffff:10.20.30.40'), '10.20.30.0/24');
  assert.equal(minimizeIpAddress('2001:db8:85a3:0:0:8a2e:370:7334'), '2001:db8:85a3::/48');
});

test('Phase 3 guest-only mode returns structured 503 for /api/v1/auth/* and /api/v1/me*', async () => {
  const srv = await startTestServer(false);
  try {
    const jar = new CookieJar();
    const csrfRes = await apiJson(srv.baseUrl, jar, 'GET', '/api/v1/auth/csrf');
    assert.equal(csrfRes.res.status, 503);
    assert.equal(csrfRes.data.error.code, 'SERVICE_UNAVAILABLE');

    const meRes = await apiJson(srv.baseUrl, jar, 'GET', '/api/v1/me');
    assert.equal(meRes.res.status, 503);
    assert.equal(meRes.data.error.code, 'SERVICE_UNAVAILABLE');
  } finally {
    await srv.close();
  }
});

test('Phase 3 two-user end-to-end auth, Argon2id, sessions, profile, IDOR, CSRF, password reset & rate limits', async () => {
  const srv = await startTestServer(true);
  try {
    const jarA1 = new CookieJar();
    const jarA2 = new CookieJar();
    const jarB = new CookieJar();

    // 1. Fetch CSRF cookie & register studentA
    const csrfA = await apiJson(srv.baseUrl, jarA1, 'GET', '/api/v1/auth/csrf');
    assert.equal(csrfA.res.status, 200);
    assert.ok(typeof csrfA.data.csrfToken === 'string' && csrfA.data.csrfToken.length >= 24);
    assert.equal(jarA1.get('omran_csrf'), csrfA.data.csrfToken);

    const regA = await apiJson(srv.baseUrl, jarA1, 'POST', '/api/v1/auth/register', {
      body: {
        email: 'StudentA@Example.Test',
        password: 'OmranStrongPassword#2026',
        displayName: 'سارا',
      },
    });
    assert.equal(regA.res.status, 202);
    assert.equal(srv.mail.sent.length, 1);
    assert.equal(srv.mail.sent[0].to, 'studenta@example.test');

    // Duplicate registration returns identical anti-enumeration 202 without sending a second email
    const dupA = await apiJson(srv.baseUrl, jarA1, 'POST', '/api/v1/auth/register', {
      body: {
        email: 'studenta@example.test',
        password: 'AnotherDifferentPassword#99',
      },
    });
    assert.equal(dupA.res.status, 202);
    assert.equal(dupA.data.message, regA.data.message);
    assert.equal(srv.mail.sent.length, 1, 'Duplicate registration must not leak or dispatch a duplicate email');

    // 2. Unverified login is blocked with 403
    const unverifiedLogin = await apiJson(srv.baseUrl, jarA1, 'POST', '/api/v1/auth/login', {
      body: {
        email: 'studenta@example.test',
        password: 'OmranStrongPassword#2026',
      },
    });
    assert.equal(unverifiedLogin.res.status, 403);
    assert.equal(unverifiedLogin.data.error.code, 'FORBIDDEN');
    assert.match(unverifiedLogin.data.error.message, /verify/i);

    // 3. Verify email using single-use token; replay must fail
    const verifyTokenA = extractTokenFromMailText(srv.mail.sent[0].text);
    const verifyOk = await apiJson(srv.baseUrl, jarA1, 'POST', '/api/v1/auth/verify-email', {
      body: { token: verifyTokenA },
    });
    assert.equal(verifyOk.res.status, 200);
    assert.equal(verifyOk.data.verified, true);

    const verifyReplay = await apiJson(srv.baseUrl, jarA1, 'POST', '/api/v1/auth/verify-email', {
      body: { token: verifyTokenA },
    });
    assert.equal(verifyReplay.res.status, 400);
    assert.equal(verifyReplay.data.error.code, 'BAD_REQUEST');

    // 4. Wrong password returns 401; valid password logs in and sets HttpOnly SameSite=Lax cookie
    const badLogin = await apiJson(srv.baseUrl, jarA1, 'POST', '/api/v1/auth/login', {
      body: {
        email: 'studenta@example.test',
        password: 'WrongPassword#0000',
      },
    });
    assert.equal(badLogin.res.status, 401);
    assert.equal(badLogin.data.error.code, 'UNAUTHORIZED');

    const loginA1 = await apiJson(srv.baseUrl, jarA1, 'POST', '/api/v1/auth/login', {
      body: {
        email: 'studenta@example.test',
        password: 'OmranStrongPassword#2026',
      },
      userAgent: 'Mozilla/5.0 (X11; Linux x86_64) Chrome/130.0',
    });
    assert.equal(loginA1.res.status, 200);
    assert.equal(loginA1.data.user.email, 'studenta@example.test');
    const sidCookieHeader = jarA1.lastSetCookies.find((c) => c.startsWith('omran_sid='));
    assert.ok(sidCookieHeader, 'Expected omran_sid Set-Cookie header');
    assert.match(sidCookieHeader, /HttpOnly/i);
    assert.match(sidCookieHeader, /SameSite=Lax/i);
    const firstSessionTokenA1 = jarA1.get('omran_sid')!;
    assert.ok(firstSessionTokenA1.length >= 32);

    // 5. GET /api/v1/me & PATCH /api/v1/me (UTF-8 Persian displayName + strict field allowlist)
    const meA = await apiJson(srv.baseUrl, jarA1, 'GET', '/api/v1/me');
    assert.equal(meA.res.status, 200);
    assert.match(meA.res.headers.get('cache-control') ?? '', /no-store/i);
    const serializedMe = JSON.stringify(meA.data);
    assert.ok(!serializedMe.includes('passwordHash') && !serializedMe.includes('$argon2'));
    assert.ok(!serializedMe.includes('tokenHash'));
    assert.equal(meA.data.profile.displayName, 'سارا');

    const patchA = await apiJson(srv.baseUrl, jarA1, 'PATCH', '/api/v1/me', {
      body: {
        displayName: 'سارا مهندسی عمران',
        preferredLang: 'bi',
        preferredTheme: 'dark',
        activeFacultyId: 'fac07',
      },
    });
    assert.equal(patchA.res.status, 200);
    assert.equal(patchA.data.profile.displayName, 'سارا مهندسی عمران');
    assert.equal(patchA.data.profile.preferredLang, 'bi');
    assert.equal(patchA.data.profile.preferredTheme, 'dark');
    assert.equal(patchA.data.profile.activeFacultyId, 'fac07');

    // Reject privileged/unknown keys in PATCH /api/v1/me
    const patchEscalation = await apiJson(srv.baseUrl, jarA1, 'PATCH', '/api/v1/me', {
      body: { role: 'admin', displayName: 'Hacker' },
    });
    assert.equal(patchEscalation.res.status, 400);
    assert.equal(patchEscalation.data.error.code, 'VALIDATION_ERROR');

    // 6. Session rotation on re-login (old cookie immediately becomes invalid)
    const reloginA1 = await apiJson(srv.baseUrl, jarA1, 'POST', '/api/v1/auth/login', {
      body: {
        email: 'studenta@example.test',
        password: 'OmranStrongPassword#2026',
      },
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X) Safari/18',
    });
    assert.equal(reloginA1.res.status, 200);
    assert.notEqual(jarA1.get('omran_sid'), firstSessionTokenA1, 'Login must rotate session cookie');

    const staleJar = new CookieJar();
    staleJar.set('omran_sid', firstSessionTokenA1);
    const staleMe = await apiJson(srv.baseUrl, staleJar, 'GET', '/api/v1/me');
    assert.equal(staleMe.res.status, 401, 'Rotated prior session cookie must be revoked');

    // 7. Device 2 login for studentA -> GET /api/v1/me/sessions lists 2 active sessions
    await apiJson(srv.baseUrl, jarA2, 'GET', '/api/v1/auth/csrf');
    const loginA2 = await apiJson(srv.baseUrl, jarA2, 'POST', '/api/v1/auth/login', {
      body: {
        email: 'studenta@example.test',
        password: 'OmranStrongPassword#2026',
      },
      userAgent: 'Mozilla/5.0 (Linux; Android 14) Mobile',
    });
    assert.equal(loginA2.res.status, 200);

    const sessionsA = await apiJson(srv.baseUrl, jarA1, 'GET', '/api/v1/me/sessions');
    assert.equal(sessionsA.res.status, 200);
    assert.equal(sessionsA.data.sessions.length, 2);
    assert.ok(!JSON.stringify(sessionsA.data).includes('tokenHash'));
    const device2Session = sessionsA.data.sessions.find((s: { isCurrent: boolean }) => !s.isCurrent);
    assert.ok(device2Session?.id, 'Expected non-current device 2 session id');
    assert.equal(device2Session.deviceLabel, 'Android Browser');

    // 8. Register, verify, and log in studentB
    await apiJson(srv.baseUrl, jarB, 'GET', '/api/v1/auth/csrf');
    await apiJson(srv.baseUrl, jarB, 'POST', '/api/v1/auth/register', {
      body: {
        email: 'studentb@example.test',
        password: 'StudentBStrongPassword#2026',
        displayName: 'امیرحسین',
      },
    });
    const verifyTokenB = extractTokenFromMailText(srv.mail.sent[srv.mail.sent.length - 1].text);
    await apiJson(srv.baseUrl, jarB, 'POST', '/api/v1/auth/verify-email', {
      body: { token: verifyTokenB },
    });
    const loginB = await apiJson(srv.baseUrl, jarB, 'POST', '/api/v1/auth/login', {
      body: {
        email: 'studentb@example.test',
        password: 'StudentBStrongPassword#2026',
      },
    });
    assert.equal(loginB.res.status, 200);

    // 9. IDOR Attack Checks: studentB cannot view studentA profile or revoke studentA's session
    const meB = await apiJson(srv.baseUrl, jarB, 'GET', '/api/v1/me');
    assert.equal(meB.res.status, 200);
    assert.equal(meB.data.email, 'studentb@example.test');
    assert.equal(meB.data.profile.displayName, 'امیرحسین');

    const idorRevoke = await apiJson(
      srv.baseUrl,
      jarB,
      'DELETE',
      `/api/v1/me/sessions/${device2Session.id}`
    );
    assert.equal(idorRevoke.res.status, 404, 'Cross-user session revocation must return 404');

    const device2StillAlive = await apiJson(srv.baseUrl, jarA2, 'GET', '/api/v1/me');
    assert.equal(device2StillAlive.res.status, 200, 'studentA Device 2 session must remain intact after IDOR attempt');

    // 10. CSRF & Origin Defense Checks
    const missingCsrf = await apiJson(srv.baseUrl, jarA1, 'PATCH', '/api/v1/me', {
      body: { displayName: 'CSRF Attack' },
      csrf: null,
    });
    assert.equal(missingCsrf.res.status, 403);
    assert.equal(missingCsrf.data.error.code, 'FORBIDDEN');

    const wrongCsrf = await apiJson(srv.baseUrl, jarA1, 'PATCH', '/api/v1/me', {
      body: { displayName: 'CSRF Attack' },
      csrf: '0'.repeat(32),
    });
    assert.equal(wrongCsrf.res.status, 403);

    const evilOrigin = await apiJson(srv.baseUrl, jarA1, 'POST', '/api/v1/auth/logout', {
      origin: 'https://evil-attacker.example',
    });
    assert.equal(evilOrigin.res.status, 403);

    const evilReferer = await apiJson(srv.baseUrl, jarA1, 'POST', '/api/v1/auth/logout', {
      origin: null,
      referer: 'https://evil-attacker.example/phish',
    });
    assert.equal(evilReferer.res.status, 403);

    // 11. Forgot password anti-enumeration & reset-password revoking ALL existing sessions
    const mailCountBeforeUnknownForgot = srv.mail.sent.length;
    const unknownForgot = await apiJson(srv.baseUrl, jarA1, 'POST', '/api/v1/auth/forgot-password', {
      body: { email: 'does-not-exist@example.test' },
    });
    assert.equal(unknownForgot.res.status, 202);
    assert.equal(srv.mail.sent.length, mailCountBeforeUnknownForgot, 'Unknown email must not send reset mail');

    const realForgot = await apiJson(srv.baseUrl, jarA1, 'POST', '/api/v1/auth/forgot-password', {
      body: { email: 'studenta@example.test' },
    });
    assert.equal(realForgot.res.status, 202);
    assert.equal(srv.mail.sent.length, mailCountBeforeUnknownForgot + 1);
    const resetTokenA = extractTokenFromMailText(srv.mail.sent[srv.mail.sent.length - 1].text);

    const resetOk = await apiJson(srv.baseUrl, jarA1, 'POST', '/api/v1/auth/reset-password', {
      body: {
        token: resetTokenA,
        newPassword: 'OmranBrandNewPassword#2027',
      },
    });
    assert.equal(resetOk.res.status, 200);
    assert.equal(resetOk.data.reset, true);

    // Replay reset token fails
    const resetReplay = await apiJson(srv.baseUrl, jarA1, 'POST', '/api/v1/auth/reset-password', {
      body: {
        token: resetTokenA,
        newPassword: 'AnotherPassword#2028',
      },
    });
    assert.equal(resetReplay.res.status, 400);

    // Both Device 1 and Device 2 of studentA are now revoked (401); studentB is unaffected (200)
    assert.equal((await apiJson(srv.baseUrl, jarA1, 'GET', '/api/v1/me')).res.status, 401);
    assert.equal((await apiJson(srv.baseUrl, jarA2, 'GET', '/api/v1/me')).res.status, 401);
    assert.equal((await apiJson(srv.baseUrl, jarB, 'GET', '/api/v1/me')).res.status, 200);

    // Old password fails; new password works
    const oldPwLogin = await apiJson(srv.baseUrl, jarA1, 'POST', '/api/v1/auth/login', {
      body: {
        email: 'studenta@example.test',
        password: 'OmranStrongPassword#2026',
      },
    });
    assert.equal(oldPwLogin.res.status, 401);

    const newPwLoginA1 = await apiJson(srv.baseUrl, jarA1, 'POST', '/api/v1/auth/login', {
      body: {
        email: 'studenta@example.test',
        password: 'OmranBrandNewPassword#2027',
      },
    });
    assert.equal(newPwLoginA1.res.status, 200);

    const newPwLoginA2 = await apiJson(srv.baseUrl, jarA2, 'POST', '/api/v1/auth/login', {
      body: {
        email: 'studenta@example.test',
        password: 'OmranBrandNewPassword#2027',
      },
    });
    assert.equal(newPwLoginA2.res.status, 200);

    // 12. logout-all revokes all active devices for studentA
    const logoutAllRes = await apiJson(srv.baseUrl, jarA1, 'POST', '/api/v1/auth/logout-all');
    assert.equal(logoutAllRes.res.status, 200);
    assert.equal(logoutAllRes.data.revokedCount, 2);
    assert.equal((await apiJson(srv.baseUrl, jarA1, 'GET', '/api/v1/me')).res.status, 401);
    assert.equal((await apiJson(srv.baseUrl, jarA2, 'GET', '/api/v1/me')).res.status, 401);

    // 13. Rate limiting triggers 429 with Retry-After header
    const bruteJar = new CookieJar();
    await apiJson(srv.baseUrl, bruteJar, 'GET', '/api/v1/auth/csrf');
    let hit429 = false;
    let retryAfterHeader: string | null = null;
    for (let i = 0; i < 20; i++) {
      const attempt = await apiJson(srv.baseUrl, bruteJar, 'POST', '/api/v1/auth/login', {
        body: { email: 'studentb@example.test', password: `WrongAttempt#${i}` },
      });
      if (attempt.res.status === 429) {
        hit429 = true;
        retryAfterHeader = attempt.res.headers.get('retry-after');
        assert.equal(attempt.data.error.code, 'RATE_LIMITED');
        break;
      }
    }
    assert.equal(hit429, true, 'Excessive login attempts must trigger 429 RATE_LIMITED');
    assert.ok(retryAfterHeader && Number(retryAfterHeader) > 0, '429 response must include Retry-After');
  } finally {
    await srv.close();
  }
});
