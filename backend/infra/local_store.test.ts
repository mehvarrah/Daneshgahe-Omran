import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { Server } from 'node:http';
import express from 'express';
import { mountBackendOnExpress, type BackendRuntime } from '../index.ts';

class CookieJar {
  private map = new Map<string, string>();
  capture(res: Response): string[] {
    const raw =
      typeof res.headers.getSetCookie === 'function'
        ? res.headers.getSetCookie()
        : res.headers.get('set-cookie')
          ? [res.headers.get('set-cookie') as string]
          : [];
    for (const line of raw) {
      const first = line.split(';')[0] ?? '';
      const eq = first.indexOf('=');
      if (eq <= 0) continue;
      const name = first.slice(0, eq).trim();
      const val = first.slice(eq + 1).trim();
      if (!val || /Max-Age=0/i.test(line)) {
        this.map.delete(name);
      } else {
        this.map.set(name, val);
      }
    }
    return raw;
  }
  get(name: string): string {
    return this.map.get(name) ?? '';
  }
  header(): string {
    return Array.from(this.map.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');
  }
}

async function startLocalFileServer(
  dataDir: string,
  extraEnv: Record<string, string> = {}
): Promise<{
  baseUrl: string;
  runtime: BackendRuntime;
  close: () => Promise<void>;
}> {
  const app = express();
  const runtime = mountBackendOnExpress(app, {
    NODE_ENV: 'test',
    AUTH_ENABLED: 'true',
    STORAGE_MODE: 'local_file',
    LOCAL_DATA_DIR: dataDir,
    REQUIRE_EMAIL_VERIFICATION: 'false',
    TRUST_PROXY: 'true',
    APP_URL: 'http://localhost:3000',
    ...extraEnv,
  });

  const server = await new Promise<Server>((resolve) => {
    const srv = app.listen(0, '127.0.0.1', () => resolve(srv));
  });
  const addr = server.address();
  assert.ok(addr && typeof addr === 'object');
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  return {
    baseUrl,
    runtime,
    close: async () => {
      await runtime.shutdown();
      await new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve()))
      );
    },
  };
}

test('local_file storage persists accounts, sessions, progress, notes, projects, logout, and deletion across full server restarts', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'omran-local-store-'));
  const jar = new CookieJar();

  try {
    // ── Boot #1: Register, login, write progress + note + Frame 2D project ──
    const srv1 = await startLocalFileServer(tmpDir);
    try {
      const healthRes = await fetch(`${srv1.baseUrl}/api/v1/health`);
      assert.equal(healthRes.status, 200);
      const health = (await healthRes.json()) as {
        ok: boolean;
        authEnabled: boolean;
      };
      assert.equal(health.ok, true);
      assert.equal(health.authEnabled, true);

      const readyRes = await fetch(`${srv1.baseUrl}/api/v1/ready`);
      assert.equal(readyRes.status, 200);
      const ready = (await readyRes.json()) as {
        ready: boolean;
        mode: string;
      };
      assert.equal(ready.ready, true);
      assert.equal(ready.mode, 'local_file');

      const csrfRes = await fetch(`${srv1.baseUrl}/api/v1/auth/csrf`);
      assert.equal(csrfRes.status, 200);
      jar.capture(csrfRes);
      const { csrfToken } = (await csrfRes.json()) as { csrfToken: string };
      assert.ok(csrfToken.length >= 24);

      const regRes = await fetch(`${srv1.baseUrl}/api/v1/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'http://localhost:3000',
          Cookie: jar.header(),
          'X-CSRF-Token': csrfToken,
        },
        body: JSON.stringify({
          email: 'reza.omran@example.ir',
          password: 'StrongCivilPassword2026!',
          displayName: 'رضا عمرانی',
        }),
      });
      assert.equal(regRes.status, 202);

      const loginRes = await fetch(`${srv1.baseUrl}/api/v1/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'http://localhost:3000',
          Cookie: jar.header(),
          'X-CSRF-Token': csrfToken,
        },
        body: JSON.stringify({
          email: 'reza.omran@example.ir',
          password: 'StrongCivilPassword2026!',
        }),
      });
      assert.equal(loginRes.status, 200);
      jar.capture(loginRes);
      const loginBody = (await loginRes.json()) as {
        csrfToken: string;
        profile: { displayName: string; avatarUrl: string | null };
      };
      assert.equal(loginBody.profile.displayName, 'رضا عمرانی');
      assert.equal(loginBody.profile.avatarUrl, null);
      const activeCsrf = loginBody.csrfToken;

      // Reject malicious SVG data URL and untrusted external URL
      const badSvgRes = await fetch(`${srv1.baseUrl}/api/v1/me`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'http://localhost:3000',
          Cookie: jar.header(),
          'X-CSRF-Token': activeCsrf,
        },
        body: JSON.stringify({
          avatarUrl: 'data:image/svg+xml;base64,PHN2Zy8+',
        }),
      });
      assert.equal(badSvgRes.status, 400);

      const badExtRes = await fetch(`${srv1.baseUrl}/api/v1/me`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'http://localhost:3000',
          Cookie: jar.header(),
          'X-CSRF-Token': activeCsrf,
        },
        body: JSON.stringify({
          avatarUrl: 'https://evil.example/tracker.png',
        }),
      });
      assert.equal(badExtRes.status, 400);

      // Save built-in civil-engineering default avatar
      const avatarPatchRes = await fetch(`${srv1.baseUrl}/api/v1/me`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'http://localhost:3000',
          Cookie: jar.header(),
          'X-CSRF-Token': activeCsrf,
        },
        body: JSON.stringify({
          avatarUrl: '/images/avatars/structural_engineer.webp',
        }),
      });
      assert.equal(avatarPatchRes.status, 200);
      const avatarPatchBody = (await avatarPatchRes.json()) as {
        profile: { avatarUrl: string | null };
      };
      assert.equal(
        avatarPatchBody.profile.avatarUrl,
        '/images/avatars/structural_engineer.webp'
      );

      const progRes = await fetch(`${srv1.baseUrl}/api/v1/learning/progress/f7_ch08`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'http://localhost:3000',
          Cookie: jar.header(),
          'X-CSRF-Token': activeCsrf,
        },
        body: JSON.stringify({
          facultyId: 'fac07',
          contentKind: 'lesson',
          status: 'completed',
        }),
      });
      assert.equal(progRes.status, 200);

      const noteRes = await fetch(`${srv1.baseUrl}/api/v1/library/notes/f7_ch08`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'http://localhost:3000',
          Cookie: jar.header(),
          'X-CSRF-Token': activeCsrf,
        },
        body: JSON.stringify({
          body: 'نکتهٔ مهم مکانیک خاک: تحکیم یک‌بعدی ترزاقی',
        }),
      });
      assert.equal(noteRes.status, 200);

      const projRes = await fetch(`${srv1.baseUrl}/api/v1/projects`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'http://localhost:3000',
          Cookie: jar.header(),
          'X-CSRF-Token': activeCsrf,
        },
        body: JSON.stringify({
          projectKind: 'frame2d',
          title: 'قاب دوطبقه آزمایشی',
          payload: {
            model: {
              id: 'local_persist_frame_1',
              titleFa: 'قاب دوطبقه آزمایشی',
              titleEn: 'Local Persistence Frame',
              descFa: 'آزمون ذخیره محلی',
              descEn: 'Local persistence test',
              analysisMode: 'first_order',
              nodes: [
                { id: 'N1', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
                { id: 'N2', label: 'B', x: 0, y: 3.5, support: 'free', fx_kN: 15, fy_kN: 0, mz_kNm: 0 },
              ],
              members: [
                {
                  id: 'M1',
                  label: 'C1',
                  startId: 'N1',
                  endId: 'N2',
                  kind: 'frame',
                  releaseStart: false,
                  releaseEnd: false,
                  E_GPa: 200,
                  A_cm2: 78.1,
                  I_cm4: 5700,
                  wGrav_kNm: 0,
                  pGrav_kN: 0,
                  pRatio: 0.5,
                  sectionName: 'HEB200',
                  h_mm: 200,
                  fy_MPa: 240,
                  materialClass: 'homogeneous_isotropic',
                },
              ],
            },
          },
        }),
      });
      assert.equal(projRes.status, 201);

      // Verify state file exists on disk with restricted 0600 permissions
      const stateFile = path.join(tmpDir, 'omran_state_v1.json');
      assert.ok(fs.existsSync(stateFile));
      const mode = fs.statSync(stateFile).mode & 0o777;
      assert.equal(mode, 0o600);
    } finally {
      await srv1.close();
    }

    // ── Boot #2: Fresh server process using the SAME data directory ──
    const srv2 = await startLocalFileServer(tmpDir);
    try {
      // Existing session cookie must STILL authenticate without re-login!
      const meRes = await fetch(`${srv2.baseUrl}/api/v1/me`, {
        headers: { Cookie: jar.header() },
      });
      assert.equal(meRes.status, 200);
      const meBody = (await meRes.json()) as {
        email: string;
        profile: { displayName: string; avatarUrl: string | null };
        csrfToken: string;
      };
      assert.equal(meBody.email, 'reza.omran@example.ir');
      assert.equal(meBody.profile.displayName, 'رضا عمرانی');
      assert.equal(
        meBody.profile.avatarUrl,
        '/images/avatars/structural_engineer.webp'
      );

      // Clearing avatar back to initials (null) persists cleanly
      const clearAvatarRes = await fetch(`${srv2.baseUrl}/api/v1/me`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'http://localhost:3000',
          Cookie: jar.header(),
          'X-CSRF-Token': meBody.csrfToken,
        },
        body: JSON.stringify({ avatarUrl: null }),
      });
      assert.equal(clearAvatarRes.status, 200);
      const clearAvatarBody = (await clearAvatarRes.json()) as {
        profile: { avatarUrl: string | null };
      };
      assert.equal(clearAvatarBody.profile.avatarUrl, null);

      const summaryRes = await fetch(`${srv2.baseUrl}/api/v1/dashboard/summary`, {
        headers: { Cookie: jar.header() },
      });
      assert.equal(summaryRes.status, 200);
      const summary = (await summaryRes.json()) as {
        completedContentIds: string[];
        counts: { completedTotal: number; notesCount: number };
      };
      assert.ok(summary.completedContentIds.includes('f7_ch08'));
      assert.equal(summary.counts.completedTotal, 1);
      assert.equal(summary.counts.notesCount, 1);

      const listProjRes = await fetch(`${srv2.baseUrl}/api/v1/projects`, {
        headers: { Cookie: jar.header() },
      });
      assert.equal(listProjRes.status, 200);
      const listProj = (await listProjRes.json()) as { items: Array<{ title: string }> };
      assert.equal(listProj.items.length, 1);
      assert.equal(listProj.items[0]?.title, 'قاب دوطبقه آزمایشی');

      // Logout and confirm revocation persists across restart
      const savedSessionCookie = jar.header();
      const logoutRes = await fetch(`${srv2.baseUrl}/api/v1/auth/logout`, {
        method: 'POST',
        headers: {
          Origin: 'http://localhost:3000',
          Cookie: jar.header(),
          'X-CSRF-Token': meBody.csrfToken,
        },
      });
      assert.equal(logoutRes.status, 200);
      jar.capture(logoutRes);

      // Re-using old session cookie must return 401
      const staleRes = await fetch(`${srv2.baseUrl}/api/v1/me`, {
        headers: { Cookie: savedSessionCookie },
      });
      assert.equal(staleRes.status, 401);
    } finally {
      await srv2.close();
    }

    // ── Boot #3: Re-login, delete account, verify deletion persists across restart ──
    const srv3 = await startLocalFileServer(tmpDir);
    try {
      const csrfRes = await fetch(`${srv3.baseUrl}/api/v1/auth/csrf`);
      jar.capture(csrfRes);
      const { csrfToken } = (await csrfRes.json()) as { csrfToken: string };

      const reloginRes = await fetch(`${srv3.baseUrl}/api/v1/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'http://localhost:3000',
          Cookie: jar.header(),
          'X-CSRF-Token': csrfToken,
        },
        body: JSON.stringify({
          email: 'reza.omran@example.ir',
          password: 'StrongCivilPassword2026!',
        }),
      });
      assert.equal(reloginRes.status, 200);
      jar.capture(reloginRes);
      const reloginBody = (await reloginRes.json()) as { csrfToken: string };

      const delRes = await fetch(`${srv3.baseUrl}/api/v1/me/delete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'http://localhost:3000',
          Cookie: jar.header(),
          'X-CSRF-Token': reloginBody.csrfToken,
        },
        body: JSON.stringify({
          password: 'StrongCivilPassword2026!',
          confirmationText: 'حذف حساب',
        }),
      });
      assert.equal(delRes.status, 200);
      jar.capture(delRes);
    } finally {
      await srv3.close();
    }

    // ── Boot #4: Deleted user must NOT be able to sign in again ──
    const srv4 = await startLocalFileServer(tmpDir);
    try {
      const csrfRes = await fetch(`${srv4.baseUrl}/api/v1/auth/csrf`);
      jar.capture(csrfRes);
      const { csrfToken } = (await csrfRes.json()) as { csrfToken: string };

      const deniedRes = await fetch(`${srv4.baseUrl}/api/v1/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'http://localhost:3000',
          Cookie: jar.header(),
          'X-CSRF-Token': csrfToken,
        },
        body: JSON.stringify({
          email: 'reza.omran@example.ir',
          password: 'StrongCivilPassword2026!',
        }),
      });
      assert.equal(deniedRes.status, 401);

      // Verify cascading account deletion also purged persisted notifications
      const postDeleteState = JSON.parse(
        fs.readFileSync(path.join(tmpDir, 'omran_state_v1.json'), 'utf8')
      ) as { notifications?: { records?: unknown[] } };
      assert.equal(postDeleteState.notifications?.records?.length ?? 0, 0);
    } finally {
      await srv4.close();
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('HTTPS preview iframe host (*.run.app) receives SameSite=None; Secure; Partitioned cookies while foreign Origin stays 403', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'omran-iframe-cookies-'));
  const jar = new CookieJar();
  const previewHost = 'ais-dev-preview-test.us-east1.run.app';
  const previewOrigin = `https://${previewHost}`;

  const srv = await startLocalFileServer(tmpDir);
  try {
    // 1. CSRF endpoint on HTTPS preview host emits Partitioned SameSite=None Secure cookie
    const csrfRes = await fetch(`${srv.baseUrl}/api/v1/auth/csrf`, {
      headers: {
        'X-Forwarded-Proto': 'https',
        'X-Forwarded-Host': previewHost,
      },
    });
    assert.equal(csrfRes.status, 200);
    const csrfCookies = jar.capture(csrfRes);
    assert.ok(
      csrfCookies.some(
        (c) =>
          c.startsWith('omran_csrf=') &&
          /SameSite=None/i.test(c) &&
          /;\s*Secure\b/i.test(c) &&
          /;\s*Partitioned\b/i.test(c) &&
          !/HttpOnly/i.test(c)
      ),
      `Expected partitioned CSRF cookie, got: ${csrfCookies.join(' | ')}`
    );
    const { csrfToken } = (await csrfRes.json()) as { csrfToken: string };

    // 2. Foreign Origin against preview host MUST still be rejected with 403
    const evilRes = await fetch(`${srv.baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Forwarded-Proto': 'https',
        'X-Forwarded-Host': previewHost,
        Origin: 'https://evil-attacker.example',
        Cookie: jar.header(),
        'X-CSRF-Token': csrfToken,
      },
      body: JSON.stringify({
        email: 'evil@example.com',
        password: 'StrongCivilPassword2026!',
      }),
    });
    assert.equal(evilRes.status, 403);

    // 3. Matching preview Origin succeeds and login emits HttpOnly; Secure; SameSite=None; Partitioned session cookie
    const regRes = await fetch(`${srv.baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Forwarded-Proto': 'https',
        'X-Forwarded-Host': previewHost,
        Origin: previewOrigin,
        Cookie: jar.header(),
        'X-CSRF-Token': csrfToken,
      },
      body: JSON.stringify({
        email: 'iframe.student@example.ir',
        password: 'StrongCivilPassword2026!',
        displayName: 'مهندس سارا',
      }),
    });
    assert.equal(regRes.status, 202);

    const loginRes = await fetch(`${srv.baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Forwarded-Proto': 'https',
        'X-Forwarded-Host': previewHost,
        Origin: previewOrigin,
        Cookie: jar.header(),
        'X-CSRF-Token': csrfToken,
      },
      body: JSON.stringify({
        email: 'iframe.student@example.ir',
        password: 'StrongCivilPassword2026!',
      }),
    });
    assert.equal(loginRes.status, 200);
    const loginCookies = jar.capture(loginRes);
    assert.ok(
      loginCookies.some(
        (c) =>
          c.startsWith('omran_sid=') &&
          /;\s*HttpOnly\b/i.test(c) &&
          /;\s*Secure\b/i.test(c) &&
          /SameSite=None/i.test(c) &&
          /;\s*Partitioned\b/i.test(c)
      ),
      `Expected partitioned HttpOnly session cookie, got: ${loginCookies.join(' | ')}`
    );
  } finally {
    await srv.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('mutating requests return 503 SERVICE_UNAVAILABLE without leaking paths when local_file persistence fails', async () => {
  const { loadBackendConfig } = await import('../config/env.ts');
  const { createApiV1Router } = await import('../http/router.ts');
  const { InMemoryAuthRepository, InMemoryRateLimiter } = await import('../modules/auth/memory_repo.ts');
  const { AuthService } = await import('../modules/auth/service.ts');
  const { InMemoryMailTransport } = await import('../infra/mail/transport.ts');

  const config = loadBackendConfig({
    NODE_ENV: 'test',
    AUTH_ENABLED: 'true',
    STORAGE_MODE: 'local_file',
    REQUIRE_EMAIL_VERIFICATION: 'false',
    APP_URL: 'http://localhost:3000',
  });
  const authRepo = new InMemoryAuthRepository();
  const rateLimiter = new InMemoryRateLimiter();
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
      onAfterMutation: () => {
        throw new Error('ENOSPC: no space left on device, write /secret/private/omran_state_v1.json');
      },
    })
  );

  const server = await new Promise<Server>((resolve) => {
    const srv = app.listen(0, '127.0.0.1', () => resolve(srv));
  });
  const addr = server.address();
  assert.ok(addr && typeof addr === 'object');
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  const jar = new CookieJar();

  try {
    const csrfRes = await fetch(`${baseUrl}/api/v1/auth/csrf`);
    assert.equal(csrfRes.status, 200);
    jar.capture(csrfRes);
    const { csrfToken } = (await csrfRes.json()) as { csrfToken: string };

    const regRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'http://localhost:3000',
        Cookie: jar.header(),
        'X-CSRF-Token': csrfToken,
      },
      body: JSON.stringify({
        email: 'diskfail@example.ir',
        password: 'StrongCivilPassword2026!',
        displayName: 'آزمون خطای دیسک',
      }),
    });
    assert.equal(regRes.status, 503);
    const body = (await regRes.json()) as { error: { code: string; message: string } };
    assert.equal(body.error.code, 'SERVICE_UNAVAILABLE');
    assert.equal(body.error.message.includes('/secret/private'), false);
    assert.equal(body.error.message.includes('ENOSPC'), false);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
  }
});

