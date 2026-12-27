import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import express from 'express';
import { runEncryptedPgRestore } from '../backup/pg_restore.ts';
import { loadBackendConfig } from '../config/env.ts';
import { createApiV1Router } from '../http/router.ts';
import { createLocalFileBackendStore } from '../infra/local_store.ts';
import type { MailTransport, OutboundEmail } from '../infra/mail/transport.ts';
import { InMemoryAuthRepository, InMemoryRateLimiter } from '../modules/auth/memory_repo.ts';
import { AuthService } from '../modules/auth/service.ts';

class FlakyMailTransport implements MailTransport {
  readonly sent: OutboundEmail[] = [];
  failNext = 0;

  async send(message: OutboundEmail): Promise<void> {
    if (this.failNext > 0) {
      this.failNext -= 1;
      throw new Error('SMTP connection refused (simulated)');
    }
    this.sent.push({ ...message });
  }
}

function extractToken(text: string): string {
  const match = /token=([A-Za-z0-9_-]+)/.exec(text);
  assert.ok(match, 'mail text must contain a token link');
  return decodeURIComponent(match[1]);
}

async function startAuthServer(mail: FlakyMailTransport) {
  const config = loadBackendConfig({
    NODE_ENV: 'test',
    AUTH_ENABLED: 'true',
    DATABASE_URL: 'postgresql://omran_app:unused@127.0.0.1:5432/omran_test',
    REQUIRE_EMAIL_VERIFICATION: 'true',
    APP_URL: 'http://127.0.0.1:3000',
  });
  const authRepo = new InMemoryAuthRepository();
  const authService = new AuthService({ repo: authRepo, mail, config });
  const app = express();
  app.set('trust proxy', 1);
  app.use(
    '/api/v1',
    createApiV1Router({
      config,
      checkReadiness: async () => ({ ready: true, mode: 'database' }),
      authService,
      rateLimiter: new InMemoryRateLimiter(),
    })
  );
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const { port } = server.address() as AddressInfo;
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    authRepo,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

async function postJson(
  baseUrl: string,
  pathName: string,
  body: unknown,
  opts?: { csrf?: string; cookie?: string; forwardedFor?: string }
): Promise<{ status: number; data: Record<string, unknown>; setCookie: string[] }> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Origin: 'http://127.0.0.1:3000',
  };
  if (opts?.csrf) headers['X-CSRF-Token'] = opts.csrf;
  if (opts?.cookie) headers.Cookie = opts.cookie;
  if (opts?.forwardedFor) headers['X-Forwarded-For'] = opts.forwardedFor;
  const res = await fetch(`${baseUrl}${pathName}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
  return {
    status: res.status,
    data: (await res.json().catch(() => ({}))) as Record<string, unknown>,
    setCookie: res.headers.getSetCookie?.() ?? [],
  };
}

async function csrfCookie(baseUrl: string): Promise<{ csrf: string; cookie: string }> {
  const res = await fetch(`${baseUrl}/api/v1/auth/csrf`);
  const setCookie = res.headers.getSetCookie?.() ?? [];
  const csrfPair = setCookie.find((c) => c.startsWith('omran_csrf='));
  assert.ok(csrfPair);
  const cookie = csrfPair.split(';')[0];
  const { csrfToken } = (await res.json()) as { csrfToken: string };
  return { csrf: csrfToken, cookie };
}

test('Hardening: SMTP failure on register does not strand the account; resend-verification recovers and invalidates the old token', async () => {
  const mail = new FlakyMailTransport();
  const srv = await startAuthServer(mail);
  try {
    const { csrf, cookie } = await csrfCookie(srv.baseUrl);
    mail.failNext = 1;
    const reg = await postJson(
      srv.baseUrl,
      '/api/v1/auth/register',
      { email: 'smtp.fail@omran.test', password: 'StrongPass#2026', displayName: 'تست' },
      { csrf, cookie }
    );
    assert.equal(reg.status, 202, 'register stays anti-enumeration 202 even when SMTP fails');
    assert.equal(mail.sent.length, 0);
    const user = await srv.authRepo.findUserByEmail('smtp.fail@omran.test');
    assert.ok(user, 'account was still created');

    // Resend for unknown / already-verified emails is indistinguishable.
    const resendUnknown = await postJson(
      srv.baseUrl,
      '/api/v1/auth/resend-verification',
      { email: 'nobody@omran.test' },
      { csrf, cookie }
    );
    assert.equal(resendUnknown.status, 202);
    assert.equal(mail.sent.length, 0);

    const resend = await postJson(
      srv.baseUrl,
      '/api/v1/auth/resend-verification',
      { email: 'smtp.fail@omran.test' },
      { csrf, cookie }
    );
    assert.equal(resend.status, 202);
    assert.equal(mail.sent.length, 1);
    const firstToken = extractToken(mail.sent[0].text);

    // A second resend invalidates the first token.
    const resend2 = await postJson(
      srv.baseUrl,
      '/api/v1/auth/resend-verification',
      { email: 'smtp.fail@omran.test' },
      { csrf, cookie }
    );
    assert.equal(resend2.status, 202);
    assert.equal(mail.sent.length, 2);
    const secondToken = extractToken(mail.sent[1].text);
    assert.notEqual(firstToken, secondToken);

    const verifyOld = await postJson(
      srv.baseUrl,
      '/api/v1/auth/verify-email',
      { token: firstToken },
      { csrf, cookie }
    );
    assert.equal(verifyOld.status, 400, 'superseded verification token must be invalid');

    const verifyNew = await postJson(
      srv.baseUrl,
      '/api/v1/auth/verify-email',
      { token: secondToken },
      { csrf, cookie }
    );
    assert.equal(verifyNew.status, 200);

    const login = await postJson(
      srv.baseUrl,
      '/api/v1/auth/login',
      { email: 'smtp.fail@omran.test', password: 'StrongPass#2026' },
      { csrf, cookie }
    );
    assert.equal(login.status, 200);
  } finally {
    await srv.close();
  }
});

test('Hardening: forgot-password SMTP failure stays 202, newer reset token invalidates older, reset verifies email', async () => {
  const mail = new FlakyMailTransport();
  const srv = await startAuthServer(mail);
  try {
    const { csrf, cookie } = await csrfCookie(srv.baseUrl);
    await postJson(
      srv.baseUrl,
      '/api/v1/auth/register',
      { email: 'reset.lock@omran.test', password: 'StrongPass#2026' },
      { csrf, cookie }
    );
    assert.equal(mail.sent.length, 1);
    mail.sent.length = 0;

    // Account is still unverified; forgot with SMTP down must not leak.
    mail.failNext = 1;
    const forgotDown = await postJson(
      srv.baseUrl,
      '/api/v1/auth/forgot-password',
      { email: 'reset.lock@omran.test' },
      { csrf, cookie }
    );
    assert.equal(forgotDown.status, 202);
    const forgotUnknown = await postJson(
      srv.baseUrl,
      '/api/v1/auth/forgot-password',
      { email: 'ghost@omran.test' },
      { csrf, cookie }
    );
    assert.equal(forgotUnknown.status, 202);
    assert.equal(forgotDown.data.message, forgotUnknown.data.message);

    await postJson(
      srv.baseUrl,
      '/api/v1/auth/forgot-password',
      { email: 'reset.lock@omran.test' },
      { csrf, cookie }
    );
    const firstReset = extractToken(mail.sent[mail.sent.length - 1].text);
    await postJson(
      srv.baseUrl,
      '/api/v1/auth/forgot-password',
      { email: 'reset.lock@omran.test' },
      { csrf, cookie }
    );
    const secondReset = extractToken(mail.sent[mail.sent.length - 1].text);

    const resetOld = await postJson(
      srv.baseUrl,
      '/api/v1/auth/reset-password',
      { token: firstReset, newPassword: 'BrandNewPass#2027' },
      { csrf, cookie }
    );
    assert.equal(resetOld.status, 400, 'superseded reset token must be invalid');

    const resetNew = await postJson(
      srv.baseUrl,
      '/api/v1/auth/reset-password',
      { token: secondReset, newPassword: 'BrandNewPass#2027' },
      { csrf, cookie }
    );
    assert.equal(resetNew.status, 200);

    // Reset proved mailbox ownership: login works despite never verifying.
    const login = await postJson(
      srv.baseUrl,
      '/api/v1/auth/login',
      { email: 'reset.lock@omran.test', password: 'BrandNewPass#2027' },
      { csrf, cookie }
    );
    assert.equal(login.status, 200);
  } finally {
    await srv.close();
  }
});

test('Hardening: per-account login limit caps distributed credential stuffing across IPs', async () => {
  const mail = new FlakyMailTransport();
  const srv = await startAuthServer(mail);
  try {
    const { csrf, cookie } = await csrfCookie(srv.baseUrl);
    await postJson(
      srv.baseUrl,
      '/api/v1/auth/register',
      { email: 'victim@omran.test', password: 'StrongPass#2026' },
      { csrf, cookie }
    );

    let lastStatus = 0;
    for (let i = 0; i < 21; i += 1) {
      const attempt = await postJson(
        srv.baseUrl,
        '/api/v1/auth/login',
        { email: 'victim@omran.test', password: 'WrongPassword#999' },
        { csrf, cookie, forwardedFor: `198.51.100.${i + 1}` }
      );
      lastStatus = attempt.status;
      if (i < 20) assert.equal(attempt.status, 401, `attempt ${i + 1} should be 401`);
    }
    assert.equal(lastStatus, 429, '21st attempt against one account must be rate limited');
  } finally {
    await srv.close();
  }
});

test('Hardening: production config guards reject unsafe defaults', () => {
  assert.throws(
    () =>
      loadBackendConfig({
        NODE_ENV: 'production',
        AUTH_ENABLED: 'true',
        STORAGE_MODE: 'local_file',
        REQUIRE_EMAIL_VERIFICATION: 'false',
        APP_URL: 'https://example.ir',
      }),
    /REQUIRE_EMAIL_VERIFICATION|ALLOW_UNVERIFIED_LOCAL_FILE/
  );
  const explicit = loadBackendConfig({
    NODE_ENV: 'production',
    AUTH_ENABLED: 'true',
    STORAGE_MODE: 'local_file',
    REQUIRE_EMAIL_VERIFICATION: 'false',
    ALLOW_UNVERIFIED_LOCAL_FILE: 'true',
    APP_URL: 'https://example.ir',
  });
  assert.equal(explicit.ALLOW_UNVERIFIED_LOCAL_FILE, true);

  assert.throws(
    () =>
      loadBackendConfig({
        NODE_ENV: 'production',
        AUTH_ENABLED: 'true',
        DATABASE_URL: 'postgresql://omran_app:secret@db.example.com:5432/omran',
        DATABASE_SSL: 'disable',
        APP_URL: 'https://example.ir',
      }),
    /DATABASE_SSL/
  );
  assert.throws(
    () =>
      loadBackendConfig({
        NODE_ENV: 'production',
        AUTH_ENABLED: 'true',
        DATABASE_URL: 'postgresql://omran_app:secret@db.example.com:5432/omran',
        DATABASE_SSL: 'require',
        APP_URL: 'http://localhost:3000',
      }),
    /APP_URL/
  );
});

test('Hardening: restore without tombstone ledger is refused before touching the target', async () => {
  await assert.rejects(
    runEncryptedPgRestore({
      targetDatabaseUrl: 'postgresql://omran_migrator:secret@127.0.0.1:5432/omran_restore',
      archivePath: '/nonexistent/backup.enc',
      encryptionKey: 'a'.repeat(64),
    }),
    /tombstone ledger/i
  );
});

test('Hardening: corrupt local state file fails loudly instead of emptying accounts', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'omran-corrupt-state-'));
  try {
    fs.writeFileSync(path.join(tmpDir, 'omran_state_v1.json'), '{not json', 'utf8');
    assert.throws(() => createLocalFileBackendStore(tmpDir), /corrupt/i);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
