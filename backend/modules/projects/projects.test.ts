import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import express from 'express';
import { loadBackendConfig } from '../../config/env.ts';
import { createApiV1Router } from '../../http/router.ts';
import { InMemoryMailTransport } from '../../infra/mail/transport.ts';
import { InMemoryAuthRepository, InMemoryRateLimiter } from '../auth/memory_repo.ts';
import { AuthService } from '../auth/service.ts';
import {
  extractFrame2DSummaryMetadata,
  frame2dProjectPayloadSchema,
  MAX_FRAME2D_PAYLOAD_BYTES,
} from './frame2d_schema.ts';
import { InMemoryProjectsRepository } from './memory_repo.ts';

function buildSampleFrame2DPayload(overrides?: {
  titleFa?: string;
  analysisMode?: 'first_order' | 'p_delta';
  extraFy?: number;
}) {
  return {
    model: {
      id: 'portal_exam_1',
      titleFa: overrides?.titleFa ?? 'قاب خمشی تک‌دهانه امتحان',
      titleEn: 'Single-Bay Exam Portal Frame',
      descFa: 'مدل قاب دوبعدی با بار گسترده و جانبی',
      descEn: '2D portal frame with gravity UDL and lateral load',
      analysisMode: overrides?.analysisMode ?? 'first_order',
      nodes: [
        { id: 'N1', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        { id: 'N2', label: 'B', x: 0, y: 4, support: 'free', fx_kN: 25, fy_kN: overrides?.extraFy ?? 0, mz_kNm: 0 },
        { id: 'N3', label: 'C', x: 6, y: 4, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        { id: 'N4', label: 'D', x: 6, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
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
        {
          id: 'M2',
          label: 'B1',
          startId: 'N2',
          endId: 'N3',
          kind: 'frame',
          releaseStart: false,
          releaseEnd: false,
          E_GPa: 200,
          A_cm2: 39.1,
          I_cm4: 3890,
          wGrav_kNm: 18,
          wEnd_kNm: 18,
          wDir: 'gravity',
          pGrav_kN: 0,
          pRatio: 0.5,
          distLoads: [
            { id: 'W1', w1_kNm: 18, w2_kNm: 18, dir: 'gravity', startRatio: 0, endRatio: 1 },
          ],
          sectionName: 'IPE240',
          h_mm: 240,
          fy_MPa: 240,
          materialClass: 'homogeneous_isotropic',
        },
        {
          id: 'M3',
          label: 'C2',
          startId: 'N4',
          endId: 'N3',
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
  };
}

class CookieClient {
  private cookies = new Map<string, string>();
  readonly baseUrl: string;
  readonly origin: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
    this.origin = 'http://127.0.0.1:3000';
  }

  private cookieHeader(): string {
    return [...this.cookies.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
  }

  private storeSetCookies(res: Response) {
    const raw =
      typeof res.headers.getSetCookie === 'function'
        ? res.headers.getSetCookie()
        : [];
    for (const line of raw) {
      const pair = line.split(';')[0];
      const idx = pair.indexOf('=');
      if (idx <= 0) continue;
      const name = pair.slice(0, idx).trim();
      const value = pair.slice(idx + 1).trim();
      if (!value) {
        this.cookies.delete(name);
      } else {
        this.cookies.set(name, value);
      }
    }
  }

  async req(
    method: string,
    path: string,
    body?: unknown,
    opts?: { omitCsrf?: boolean; rawBody?: string }
  ) {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      Origin: this.origin,
    };
    const cookieStr = this.cookieHeader();
    if (cookieStr) headers.Cookie = cookieStr;
    if (!opts?.omitCsrf) {
      const csrf = this.cookies.get('omran_csrf');
      if (csrf) headers['X-CSRF-Token'] = csrf;
    }
    let payloadStr: string | undefined;
    if (opts?.rawBody !== undefined) {
      headers['Content-Type'] = 'application/json';
      payloadStr = opts.rawBody;
    } else if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
      payloadStr = JSON.stringify(body);
    }

    const res = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers,
      body: payloadStr,
    });
    this.storeSetCookies(res);
    const data = await res.json().catch(() => null);
    return { status: res.status, data };
  }

  async registerAndLogin(email: string, password: string, displayName: string) {
    await this.req('GET', '/api/v1/auth/csrf');
    const reg = await this.req('POST', '/api/v1/auth/register', {
      email,
      password,
      displayName,
    });
    assert.equal(reg.status, 202);
    const login = await this.req('POST', '/api/v1/auth/login', { email, password });
    assert.equal(login.status, 200);
    return login.data as { user: { id: string; email: string } };
  }
}

async function startTestServer(authEnabled: boolean) {
  const config = loadBackendConfig({
    NODE_ENV: 'test',
    AUTH_ENABLED: authEnabled ? 'true' : 'false',
    DATABASE_URL: authEnabled ? 'postgres://test:test@127.0.0.1:5432/omran_test' : undefined,
    SESSION_SECRET: 'phase8-test-secret-with-at-least-thirty-two-characters',
    REQUIRE_EMAIL_VERIFICATION: 'false',
    APP_URL: 'http://127.0.0.1:3000',
  });

  const authRepo = new InMemoryAuthRepository();
  const rateLimiter = new InMemoryRateLimiter();
  const projectsRepo = new InMemoryProjectsRepository();
  const mail = new InMemoryMailTransport();
  const authService = new AuthService({ repo: authRepo, mail, config });

  const app = express();
  app.use(
    '/api/v1',
    createApiV1Router({
      config,
      checkReadiness: async () => ({ ready: true, mode: authEnabled ? 'database' : 'guest_only' }),
      authService: authEnabled ? authService : undefined,
      rateLimiter: authEnabled ? rateLimiter : undefined,
      projectsRepo: authEnabled ? projectsRepo : undefined,
    })
  );

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const addr = server.address();
  assert.ok(addr && typeof addr === 'object');
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  return {
    baseUrl,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

test('Phase 8 Frame 2D schema rejects dangling member node references, self-loops, and NaN/non-positive stiffness', () => {
  const valid = buildSampleFrame2DPayload();
  const ok = frame2dProjectPayloadSchema.safeParse(valid);
  assert.equal(ok.success, true);

  const summary = extractFrame2DSummaryMetadata(valid);
  assert.equal(summary.nodeCount, 4);
  assert.equal(summary.memberCount, 3);
  assert.equal(summary.loadCount, 2); // 1 nodal Fx + 1 distributed load

  // Dangling node reference
  const badRef = buildSampleFrame2DPayload();
  badRef.model.members[0].endId = 'NO_SUCH_NODE';
  assert.equal(frame2dProjectPayloadSchema.safeParse(badRef).success, false);

  // Self-loop member
  const selfLoop = buildSampleFrame2DPayload();
  selfLoop.model.members[0].endId = selfLoop.model.members[0].startId;
  assert.equal(frame2dProjectPayloadSchema.safeParse(selfLoop).success, false);

  // Non-positive E_GPa
  const badE = buildSampleFrame2DPayload();
  badE.model.members[0].E_GPa = 0;
  assert.equal(frame2dProjectPayloadSchema.safeParse(badE).success, false);

  // Unknown injected fields blocked (.strict())
  const extraField = {
    model: { ...valid.model, injectedEvilScript: '<script>alert(1)</script>' },
  };
  assert.equal(frame2dProjectPayloadSchema.safeParse(extraField).success, false);
});

test('Phase 8 Projects guest-only mode returns structured 503', async () => {
  const srv = await startTestServer(false);
  try {
    const res = await fetch(`${srv.baseUrl}/api/v1/projects`);
    assert.equal(res.status, 503);
    const body = (await res.json()) as { error: { code: string } };
    assert.equal(body.error.code, 'SERVICE_UNAVAILABLE');
  } finally {
    await srv.close();
  }
});

test('Phase 8 Projects: CRUD, 400/413 guards, 409 optimistic version conflict, CSRF & strict 2-user IDOR isolation', async () => {
  const srv = await startTestServer(true);
  try {
    const anon = new CookieClient(srv.baseUrl);
    const unauth = await anon.req('GET', '/api/v1/projects');
    assert.equal(unauth.status, 401);

    const userA = new CookieClient(srv.baseUrl);
    const userB = new CookieClient(srv.baseUrl);
    await userA.registerAndLogin('frame.a@example.test', 'StrongPassA#8', 'مهندس الف');
    await userB.registerAndLogin('frame.b@example.test', 'StrongPassB#8', 'مهندس ب');

    const payloadA = buildSampleFrame2DPayload();

    // Missing CSRF header blocked with 403
    const noCsrf = await userA.req(
      'POST',
      '/api/v1/projects',
      { projectKind: 'frame2d', title: 'بدون توکن', schemaVersion: 1, payload: payloadA },
      { omitCsrf: true }
    );
    assert.equal(noCsrf.status, 403);

    // Malformed payload rejected with 400
    const badMemberPayload = buildSampleFrame2DPayload();
    badMemberPayload.model.members[1].endId = 'GHOST_NODE';
    const invalidRes = await userA.req('POST', '/api/v1/projects', {
      projectKind: 'frame2d',
      title: 'مدل خراب',
      schemaVersion: 1,
      payload: badMemberPayload,
    });
    assert.equal(invalidRes.status, 400);
    assert.equal((invalidRes.data as { error: { code: string } }).error.code, 'VALIDATION_ERROR');

    // Oversized payload (> 256 KB but under express 300 KB body limit) rejected with 413 PAYLOAD_TOO_LARGE
    const bloatedPayload = {
      model: {
        ...payloadA.model,
        descEn: 'x'.repeat(MAX_FRAME2D_PAYLOAD_BYTES + 2_000),
      },
    };
    const tooLargeSchema = await userA.req('POST', '/api/v1/projects', {
      projectKind: 'frame2d',
      title: 'مدل خیلی بزرگ',
      schemaVersion: 1,
      payload: bloatedPayload,
    });
    assert.equal(tooLargeSchema.status, 413);
    assert.equal((tooLargeSchema.data as { error: { code: string } }).error.code, 'PAYLOAD_TOO_LARGE');

    // Also oversized raw HTTP body (> 300 KB) rejected cleanly as JSON 413 PAYLOAD_TOO_LARGE
    const hugeRaw = JSON.stringify({
      projectKind: 'frame2d',
      title: 'خیلی بزرگ‌تر از ۳۰۰ کیلوبایت',
      schemaVersion: 1,
      payload: { pad: 'y'.repeat(330_000) },
    });
    const tooLargeRaw = await userA.req('POST', '/api/v1/projects', undefined, { rawBody: hugeRaw });
    assert.equal(tooLargeRaw.status, 413);
    assert.equal((tooLargeRaw.data as { error: { code: string } }).error.code, 'PAYLOAD_TOO_LARGE');

    // Valid create succeeds with 201 and version 1
    const created = await userA.req('POST', '/api/v1/projects', {
      projectKind: 'frame2d',
      title: 'قاب امتحان تحلیل سازه ۱',
      schemaVersion: 1,
      payload: payloadA,
    });
    assert.equal(created.status, 201);
    const createdProject = (created.data as { project: { id: string; version: number; title: string; summary: { nodeCount: number; memberCount: number } } }).project;
    assert.equal(createdProject.version, 1);
    assert.equal(createdProject.title, 'قاب امتحان تحلیل سازه ۱');
    assert.equal(createdProject.summary.nodeCount, 4);
    assert.equal(createdProject.summary.memberCount, 3);

    // List returns summary without full payload
    const listA = await userA.req('GET', '/api/v1/projects?kind=frame2d');
    assert.equal(listA.status, 200);
    const itemsA = (listA.data as { items: Array<Record<string, unknown>> }).items;
    assert.equal(itemsA.length, 1);
    assert.equal('payload' in itemsA[0], false);

    // Get by id returns exact model
    const fetchedA = await userA.req('GET', `/api/v1/projects/${createdProject.id}`);
    assert.equal(fetchedA.status, 200);
    assert.deepEqual(
      (fetchedA.data as { project: { payload: unknown } }).project.payload,
      payloadA
    );

    // User B cannot list, read, update, or delete User A's project (strict IDOR protection)
    const listB = await userB.req('GET', '/api/v1/projects?kind=frame2d');
    assert.equal(listB.status, 200);
    assert.equal((listB.data as { items: unknown[] }).items.length, 0);

    const readByB = await userB.req('GET', `/api/v1/projects/${createdProject.id}`);
    assert.equal(readByB.status, 404);

    const updateByB = await userB.req('PUT', `/api/v1/projects/${createdProject.id}`, {
      title: 'تلاش غیرمجاز',
      schemaVersion: 1,
      expectedVersion: 1,
      payload: payloadA,
    });
    assert.equal(updateByB.status, 404);

    const deleteByB = await userB.req('DELETE', `/api/v1/projects/${createdProject.id}`);
    assert.equal(deleteByB.status, 404);

    // Optimistic versioning: update v1 -> v2 succeeds
    const payloadV2 = buildSampleFrame2DPayload({ analysisMode: 'p_delta', extraFy: -15 });
    const updatedV2 = await userA.req('PUT', `/api/v1/projects/${createdProject.id}`, {
      title: 'قاب امتحان — نسخه P-Delta',
      schemaVersion: 1,
      expectedVersion: 1,
      payload: payloadV2,
    });
    assert.equal(updatedV2.status, 200);
    assert.equal((updatedV2.data as { project: { version: number } }).project.version, 2);

    // Stale v1 update fails with 409 VERSION_CONFLICT (never silently overwrites v2)
    const staleUpdate = await userA.req('PUT', `/api/v1/projects/${createdProject.id}`, {
      title: 'نسخه قدیمی',
      schemaVersion: 1,
      expectedVersion: 1,
      payload: payloadA,
    });
    assert.equal(staleUpdate.status, 409);
    assert.equal((staleUpdate.data as { error: { code: string } }).error.code, 'VERSION_CONFLICT');

    // Soft delete hides project from list & get
    const deleted = await userA.req('DELETE', `/api/v1/projects/${createdProject.id}`);
    assert.equal(deleted.status, 200);
    const afterDelGet = await userA.req('GET', `/api/v1/projects/${createdProject.id}`);
    assert.equal(afterDelGet.status, 404);
    const afterDelList = await userA.req('GET', '/api/v1/projects?kind=frame2d');
    assert.equal((afterDelList.data as { items: unknown[] }).items.length, 0);
  } finally {
    await srv.close();
  }
});
