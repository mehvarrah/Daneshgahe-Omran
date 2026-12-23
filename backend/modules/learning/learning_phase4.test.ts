import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import express from 'express';
import { loadBackendConfig } from '../../config/env.ts';
import { createApiV1Router } from '../../http/router.ts';
import { InMemoryMailTransport } from '../../infra/mail/transport.ts';
import { InMemoryAuthRepository, InMemoryRateLimiter } from '../auth/memory_repo.ts';
import { AuthService } from '../auth/service.ts';
import { InMemoryLearningRepository } from './memory_repo.ts';
import type { LearningRepository } from './types.ts';

class CookieJar {
  private cookies = new Map<string, string>();

  capture(res: Response): void {
    const getSetCookie = (res.headers as Headers & { getSetCookie?: () => string[] }).getSetCookie;
    const rawList = typeof getSetCookie === 'function' ? getSetCookie.call(res.headers) : [];
    for (const raw of rawList) {
      const firstPart = raw.split(';', 1)[0] ?? '';
      const eq = firstPart.indexOf('=');
      if (eq <= 0) continue;
      const name = firstPart.slice(0, eq).trim();
      const value = firstPart.slice(eq + 1).trim();
      if (!value || /max-age=0/i.test(raw)) this.cookies.delete(name);
      else this.cookies.set(name, value);
    }
  }

  get(name: string): string | undefined {
    return this.cookies.get(name);
  }

  header(): string {
    return [...this.cookies.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
  }
}

async function startPhase4Server(opts?: { authEnabled?: boolean; learningRepo?: LearningRepository }) {
  const authEnabled = opts?.authEnabled ?? true;
  const config = loadBackendConfig({
    NODE_ENV: 'test',
    APP_URL: 'http://127.0.0.1:3000',
    AUTH_ENABLED: authEnabled ? 'true' : 'false',
    REQUIRE_EMAIL_VERIFICATION: 'false',
    DATABASE_URL: authEnabled ? 'postgresql://omran_app:test_only@127.0.0.1:5432/omran_test' : undefined,
  });

  const authRepo = new InMemoryAuthRepository();
  const rateLimiter = new InMemoryRateLimiter();
  const mail = new InMemoryMailTransport();
  const learningRepo = opts?.learningRepo ?? new InMemoryLearningRepository();
  const authService = authEnabled ? new AuthService({ repo: authRepo, mail, config }) : undefined;

  const app = express();
  app.use(
    '/api/v1',
    createApiV1Router({
      config,
      checkReadiness: async () => ({ ready: true, mode: authEnabled ? 'database' : 'guest_only' }),
      authService,
      rateLimiter: authEnabled ? rateLimiter : undefined,
      learningRepo: authEnabled ? learningRepo : undefined,
    })
  );

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;

  return {
    baseUrl,
    close: () => new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve()))),
  };
}

async function reqJson(
  baseUrl: string,
  jar: CookieJar,
  method: string,
  path: string,
  opts?: { body?: unknown; csrf?: string | null; origin?: string | null }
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
  if (opts?.csrf !== undefined) {
    if (opts.csrf !== null) headers['x-csrf-token'] = opts.csrf;
  } else if (method !== 'GET') {
    const token = jar.get('omran_csrf');
    if (token) headers['x-csrf-token'] = token;
  }

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: opts?.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  jar.capture(res);
  const text = await res.text();
  return { res, data: text ? JSON.parse(text) : null };
}

async function registerAndLogin(baseUrl: string, email: string, password: string, displayName: string) {
  const jar = new CookieJar();
  await reqJson(baseUrl, jar, 'GET', '/api/v1/auth/csrf');
  const reg = await reqJson(baseUrl, jar, 'POST', '/api/v1/auth/register', {
    body: { email, password, displayName },
  });
  assert.equal(reg.res.status, 202);
  const login = await reqJson(baseUrl, jar, 'POST', '/api/v1/auth/login', {
    body: { email, password },
  });
  assert.equal(login.res.status, 200);
  return jar;
}

test('Phase 4 guest-only mode returns structured 503 for /learning/* and /dashboard/summary', async () => {
  const srv = await startPhase4Server({ authEnabled: false });
  try {
    const jar = new CookieJar();
    const dash = await reqJson(srv.baseUrl, jar, 'GET', '/api/v1/dashboard/summary');
    assert.equal(dash.res.status, 503);
    assert.equal(dash.data.error.code, 'SERVICE_UNAVAILABLE');

    const prog = await reqJson(srv.baseUrl, jar, 'GET', '/api/v1/learning/progress');
    assert.equal(prog.res.status, 503);
    assert.equal(prog.data.error.code, 'SERVICE_UNAVAILABLE');
  } finally {
    await srv.close();
  }
});

test('Phase 4 end-to-end: visit-vs-completion separation, two-device sync, two-user isolation & CSRF guard', async () => {
  const srv = await startPhase4Server();
  try {
    // Student A logs in on Device 1 and Device 2 (independent cookie jars)
    const jarA1 = await registerAndLogin(srv.baseUrl, 'a@omran.test', 'OmranPhase4Pass#1', 'مهسا');
    const jarA2 = new CookieJar();
    await reqJson(srv.baseUrl, jarA2, 'GET', '/api/v1/auth/csrf');
    const loginA2 = await reqJson(srv.baseUrl, jarA2, 'POST', '/api/v1/auth/login', {
      body: { email: 'a@omran.test', password: 'OmranPhase4Pass#1' },
    });
    assert.equal(loginA2.res.status, 200);

    // Student B logs in separately
    const jarB = await registerAndLogin(srv.baseUrl, 'b@omran.test', 'OmranPhase4Pass#2', 'کاوه');

    // 1. Visiting Chopra Ch. 8 part 3/6 updates resume position WITHOUT inflating explicit completed count
    const posRes = await reqJson(srv.baseUrl, jarA1, 'PUT', '/api/v1/learning/positions/f7_ch08', {
      body: {
        facultyId: 'fac07',
        sectionKey: 'reading_part_3',
        sectionIndex: 3,
        sectionTotal: 6,
        readerProgressPct: 50,
      },
    });
    assert.equal(posRes.res.status, 200);
    assert.equal(posRes.data.position.contentId, 'f7_ch08');
    assert.equal(posRes.data.position.sectionIndex, 3);
    assert.equal(posRes.data.position.sectionTotal, 6);

    // Device 2 reads /dashboard/summary -> sees resume at part 3/6 AND 0 explicitly completed lessons!
    const sumAfterVisitA2 = await reqJson(srv.baseUrl, jarA2, 'GET', '/api/v1/dashboard/summary');
    assert.equal(sumAfterVisitA2.res.status, 200);
    assert.match(sumAfterVisitA2.res.headers.get('cache-control') ?? '', /no-store/i);
    assert.equal(sumAfterVisitA2.data.resume.contentId, 'f7_ch08');
    assert.equal(sumAfterVisitA2.data.resume.sectionIndex, 3);
    assert.equal(sumAfterVisitA2.data.resume.sectionTotal, 6);
    assert.equal(sumAfterVisitA2.data.counts.completedTotal, 0, 'Visiting part 3/6 must NEVER inflate completed count');
    assert.deepEqual(sumAfterVisitA2.data.completedContentIds, []);
    assert.equal(sumAfterVisitA2.data.transparency.completionRule, 'explicit_completed_only');

    // 2. Explicit completion on Device 1 -> immediately visible identically on Device 2
    const doneRes = await reqJson(srv.baseUrl, jarA1, 'PUT', '/api/v1/learning/progress/f7_ch08', {
      body: { facultyId: 'fac07', contentKind: 'lesson', status: 'completed' },
    });
    assert.equal(doneRes.res.status, 200);
    assert.equal(doneRes.data.progress.status, 'completed');
    assert.equal(doneRes.data.progress.completionSource, 'explicit_user');

    // Repeating explicit set_state('completed') is idempotent (still 1 completed, not 2)
    const repeatDone = await reqJson(srv.baseUrl, jarA1, 'PUT', '/api/v1/learning/progress/f7_ch08', {
      body: { facultyId: 'fac07', contentKind: 'lesson', status: 'completed' },
    });
    assert.equal(repeatDone.res.status, 200);

    const sumA2 = await reqJson(srv.baseUrl, jarA2, 'GET', '/api/v1/dashboard/summary');
    assert.equal(sumA2.res.status, 200);
    assert.equal(sumA2.data.counts.completedTotal, 1);
    assert.deepEqual(sumA2.data.completedContentIds, ['f7_ch08']);
    assert.deepEqual(sumA2.data.completedByFaculty, [
      { facultyId: 'fac07', completedCount: 1, inProgressCount: 0 },
    ]);

    // 3. Student B is strictly isolated (sees 0 progress & null resume)
    const sumB = await reqJson(srv.baseUrl, jarB, 'GET', '/api/v1/dashboard/summary');
    assert.equal(sumB.res.status, 200);
    assert.equal(sumB.data.resume, null);
    assert.equal(sumB.data.counts.completedTotal, 0);
    assert.deepEqual(sumB.data.completedContentIds, []);

    // 4. CSRF & Origin enforcement on state-changing learning endpoints
    const noCsrf = await reqJson(srv.baseUrl, jarA1, 'PUT', '/api/v1/learning/progress/f7_ch08', {
      body: { facultyId: 'fac07', status: 'not_started' },
      csrf: null,
    });
    assert.equal(noCsrf.res.status, 403);

    const evilOrigin = await reqJson(srv.baseUrl, jarA1, 'PUT', '/api/v1/learning/positions/f7_ch08', {
      body: { facultyId: 'fac07', sectionKey: 'x' },
      origin: 'https://attacker.example',
    });
    assert.equal(evilOrigin.res.status, 403);

    // 5. Explicit un-complete sets completedTotal back to 0 cleanly
    const undoRes = await reqJson(srv.baseUrl, jarA2, 'PUT', '/api/v1/learning/progress/f7_ch08', {
      body: { facultyId: 'fac07', status: 'not_started' },
    });
    assert.equal(undoRes.res.status, 200);
    const sumAfterUndo = await reqJson(srv.baseUrl, jarA1, 'GET', '/api/v1/dashboard/summary');
    assert.equal(sumAfterUndo.data.counts.completedTotal, 0);
  } finally {
    await srv.close();
  }
});

test('Phase 4 DB failure surfaces honest 500 JSON error (never fake 200 Saved)', async () => {
  const failingRepo: LearningRepository = {
    upsertProgress: async () => {
      throw new Error('simulated postgres connection refused');
    },
    listProgress: async () => {
      throw new Error('simulated postgres connection refused');
    },
    upsertPosition: async () => {
      throw new Error('simulated postgres connection refused');
    },
    getDashboardSummary: async () => {
      throw new Error('simulated postgres connection refused');
    },
    upsertFlashcardReview: async () => {
      throw new Error('simulated postgres connection refused');
    },
    listFlashcardReviews: async () => {
      throw new Error('simulated postgres connection refused');
    },
    createExamAttempt: async () => {
      throw new Error('simulated postgres connection refused');
    },
    listExamAttempts: async () => {
      throw new Error('simulated postgres connection refused');
    },
    getTodayReviewQueue: async () => {
      throw new Error('simulated postgres connection refused');
    },
  };

  const srv = await startPhase4Server({ learningRepo: failingRepo });
  try {
    const jar = await registerAndLogin(srv.baseUrl, 'fail@omran.test', 'OmranFailPass#123', 'آرش');

    const saveRes = await reqJson(srv.baseUrl, jar, 'PUT', '/api/v1/learning/progress/f7_ch08', {
      body: { facultyId: 'fac07', status: 'completed' },
    });
    assert.equal(saveRes.res.status, 500);
    assert.equal(saveRes.data.error.code, 'INTERNAL_ERROR');
    // Must never leak raw SQL/connection details to client
    assert.ok(!JSON.stringify(saveRes.data).includes('simulated postgres'));

    const dashRes = await reqJson(srv.baseUrl, jar, 'GET', '/api/v1/dashboard/summary');
    assert.equal(dashRes.res.status, 500);
    assert.equal(dashRes.data.error.code, 'INTERNAL_ERROR');
  } finally {
    await srv.close();
  }
});
