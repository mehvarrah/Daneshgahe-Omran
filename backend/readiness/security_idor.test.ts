import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import type { AddressInfo } from 'node:net';
import test from 'node:test';
import express from 'express';
import { loadBackendConfig } from '../config/env.ts';
import {
  InMemoryApiMetrics,
  normalizeRouteForObservability,
  type StructuredHttpLogEntry,
} from '../http/observability.ts';
import { createApiV1Router } from '../http/router.ts';
import { InMemoryMailTransport } from '../infra/mail/transport.ts';
import { InMemoryAuthRepository, InMemoryRateLimiter } from '../modules/auth/memory_repo.ts';
import { AuthService } from '../modules/auth/service.ts';
import { InMemoryImportsRepository } from '../modules/imports/memory_repo.ts';
import { InMemoryLearningRepository } from '../modules/learning/memory_repo.ts';
import { InMemoryLibraryRepository } from '../modules/library/memory_repo.ts';
import { InMemoryPrivacyRepository } from '../modules/privacy/memory_repo.ts';
import { InMemoryProjectsRepository } from '../modules/projects/memory_repo.ts';
import { InMemorySyncRepository } from '../modules/sync/memory_repo.ts';

function createSessionClient(baseUrl: string) {
  const jar = new Map<string, string>();
  const ingest = (res: Response) => {
    for (const raw of res.headers.getSetCookie?.() ?? []) {
      const pair = raw.split(';')[0] ?? '';
      const eq = pair.indexOf('=');
      if (eq > 0) {
        const k = pair.slice(0, eq).trim();
        const v = pair.slice(eq + 1).trim();
        if (v) jar.set(k, v);
        else jar.delete(k);
      }
    }
  };
  const cookieHeader = () =>
    Array.from(jar.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');
  const csrfToken = () => jar.get('omran_csrf') ?? '';

  return {
    cookieHeader,
    csrfToken,
    async initCsrf() {
      const r = await fetch(`${baseUrl}/api/v1/auth/csrf`);
      ingest(r);
      return r;
    },
    async req(path: string, init: { method?: string; body?: unknown; headers?: Record<string, string> } = {}) {
      const method = init.method ?? 'GET';
      const headers: Record<string, string> = {
        ...(cookieHeader() ? { Cookie: cookieHeader() } : {}),
        ...(method !== 'GET'
          ? {
              Origin: baseUrl,
              'Content-Type': 'application/json',
              'X-CSRF-Token': csrfToken(),
            }
          : {}),
        ...(init.headers ?? {}),
      };
      const res = await fetch(`${baseUrl}${path}`, {
        method,
        headers,
        body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      });
      ingest(res);
      return res;
    },
  };
}

function sampleFrame2DPayload() {
  return {
    model: {
      id: 'sec_p11_frame',
      titleFa: 'قاب محرمانه قربانی',
      titleEn: 'Victim Private Frame',
      descFa: 'فقط متعلق به قربانی',
      descEn: 'Victim only',
      analysisMode: 'first_order',
      nodes: [
        { id: 'N1', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        { id: 'N2', label: 'B', x: 5, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: -12, mz_kNm: 0 },
      ],
      members: [
        {
          id: 'M1',
          label: 'B1',
          startId: 'N1',
          endId: 'N2',
          kind: 'frame',
          releaseStart: false,
          releaseEnd: false,
          E_GPa: 200,
          A_cm2: 40,
          I_cm4: 4000,
          wGrav_kNm: 6,
          pGrav_kN: 0,
          pRatio: 0.5,
        },
      ],
    },
  };
}

async function bootFullTestApp(options?: { authEnabled?: boolean }) {
  const authEnabled = options?.authEnabled ?? true;
  const authRepo = new InMemoryAuthRepository();
  const rateLimiter = new InMemoryRateLimiter();
  const libraryRepo = new InMemoryLibraryRepository();
  const learningRepo = new InMemoryLearningRepository({
    libraryCountsProvider: (uid) => ({
      bookmarksCount: Array.from(libraryRepo.bookmarks.values()).filter(
        (b) => b.userId === uid && !b.isDeleted
      ).length,
      notesCount: Array.from(libraryRepo.notes.values()).filter(
        (n) => n.userId === uid && !n.isDeleted && n.conflictParentId === null
      ).length,
    }),
  });
  const importsRepo = new InMemoryImportsRepository({ learningRepo, libraryRepo });
  const syncRepo = new InMemorySyncRepository({ learningRepo, libraryRepo });
  const projectsRepo = new InMemoryProjectsRepository();
  const privacyRepo = new InMemoryPrivacyRepository({
    authRepo,
    learningRepo,
    libraryRepo,
    projectsRepo,
  });
  const mail = new InMemoryMailTransport();
  const metrics = new InMemoryApiMetrics();
  const logs: StructuredHttpLogEntry[] = [];

  const app = express();
  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const port = (server.address() as AddressInfo).port;
  const baseUrl = `http://127.0.0.1:${port}`;

  const config = loadBackendConfig({
    NODE_ENV: 'test',
    AUTH_ENABLED: authEnabled ? 'true' : 'false',
    DATABASE_URL: authEnabled ? 'postgres://test:test@127.0.0.1:5432/omran_test' : undefined,
    REQUIRE_EMAIL_VERIFICATION: 'false',
    APP_URL: baseUrl,
  });

  const authService = new AuthService({ repo: authRepo, mail, config });
  app.use(
    '/api/v1',
    createApiV1Router({
      config,
      checkReadiness: async () => ({ ready: true, mode: authEnabled ? 'database' : 'guest_only' }),
      authService,
      rateLimiter,
      learningRepo,
      libraryRepo,
      importsRepo,
      syncRepo,
      projectsRepo,
      privacyRepo,
      metrics,
      onHttpLog: (entry) => logs.push(entry),
    })
  );

  return {
    baseUrl,
    metrics,
    logs,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

test('Phase 11 Observability: route normalization strips query strings, emails, and dynamic IDs', () => {
  assert.equal(
    normalizeRouteForObservability('/api/v1/projects/11111111-2222-4333-8444-555555555555?debug=1'),
    '/api/v1/projects/:id'
  );
  assert.equal(
    normalizeRouteForObservability('/api/v1/library/items?q=secret_persian_note_text&faculty=fac07'),
    '/api/v1/library/items'
  );
  assert.equal(
    normalizeRouteForObservability('/api/v1/learning/reviews/chopra_ch08/card_99?email=user@test.ir'),
    '/api/v1/learning/reviews/:id/:id'
  );
  assert.equal(
    normalizeRouteForObservability('/api/v1/me/sessions/aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee'),
    '/api/v1/me/sessions/:id'
  );
  assert.equal(
    normalizeRouteForObservability('/api/v1/admin/users/aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee/revoke-sessions'),
    '/api/v1/admin/users/:id/revoke-sessions'
  );
  assert.equal(
    normalizeRouteForObservability('/api/v1/notifications/unread-count?email=leak@test.ir'),
    '/api/v1/notifications/unread-count'
  );
});

test('Phase 11 Security & IDOR Regression Matrix: cross-user isolation, CSRF/Origin blocking, hardened headers & PII-free logs', async () => {
  const ctx = await bootFullTestApp({ authEnabled: true });
  try {
    const victimSecretNote = 'یادداشت بسیار خصوصی قربانی — نباید در لاگ یا حساب مهاجم دیده شود';
    const victimEmail = 'victim.student@omran.test';
    const attackerEmail = 'attacker.user@omran.test';
    const victimPass = 'VictimSecretPass#2026';
    const attackerPass = 'AttackerSecretPass#2026';

    const victim = createSessionClient(ctx.baseUrl);
    const attacker = createSessionClient(ctx.baseUrl);
    await victim.initCsrf();
    await attacker.initCsrf();

    // 1. Register & sign in Victim and Attacker
    const victimRegRes = await victim.req('/api/v1/auth/register', {
      method: 'POST',
      body: { email: victimEmail, password: victimPass, displayName: 'قربانی آزمون' },
    });
    assert.equal(victimRegRes.status, 202);
    const victimLoginRes = await victim.req('/api/v1/auth/login', {
      method: 'POST',
      body: { email: victimEmail, password: victimPass },
    });
    assert.equal(victimLoginRes.status, 200);

    // Verify hardened cookie & API response security headers
    const rawSetCookie = (victimLoginRes.headers.getSetCookie?.() ?? []).join('; ');
    assert.match(rawSetCookie, /omran_sid=/i);
    assert.match(rawSetCookie, /HttpOnly/i);
    assert.match(rawSetCookie, /SameSite=Lax/i);
    assert.equal(victimLoginRes.headers.get('cache-control'), 'private, no-store');
    assert.equal(victimLoginRes.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(victimLoginRes.headers.get('x-frame-options'), 'DENY');
    assert.equal(victimLoginRes.headers.get('referrer-policy'), 'no-referrer');
    assert.equal(victimLoginRes.headers.get('cross-origin-resource-policy'), 'same-origin');
    assert.ok(victimLoginRes.headers.get('x-request-id'));

    const attackerRegRes = await attacker.req('/api/v1/auth/register', {
      method: 'POST',
      body: { email: attackerEmail, password: attackerPass, displayName: 'مهاجم' },
    });
    assert.equal(attackerRegRes.status, 202);
    const attackerLoginRes = await attacker.req('/api/v1/auth/login', {
      method: 'POST',
      body: { email: attackerEmail, password: attackerPass },
    });
    assert.equal(attackerLoginRes.status, 200);

    // 2. Victim creates private resources across ALL modules
    const noteRes = await victim.req('/api/v1/library/notes/f7_ch08', {
      method: 'PUT',
      body: { body: victimSecretNote },
    });
    assert.equal(noteRes.status, 200);

    const projectRes = await victim.req('/api/v1/projects', {
      method: 'POST',
      body: {
        projectKind: 'frame2d',
        title: 'پروژه محرمانه قاب قربانی',
        payload: sampleFrame2DPayload(),
      },
    });
    assert.equal(projectRes.status, 201);
    const victimProject = (await projectRes.json()) as { project: { id: string } };
    const victimProjectId = victimProject.project.id;

    const victimSessionsRes = await victim.req('/api/v1/me/sessions');
    const victimSessions = (await victimSessionsRes.json()) as { sessions: Array<{ id: string }> };
    const victimSessionId = victimSessions.sessions[0].id;

    const victimOpId = crypto.randomUUID();
    const syncPushRes = await victim.req('/api/v1/sync/push', {
      method: 'POST',
      body: {
        operations: [
          {
            opId: victimOpId,
            entityType: 'lesson_progress',
            opKind: 'set_state',
            clientUpdatedAt: new Date().toISOString(),
            payload: { contentKind: 'lesson', contentId: 'f7_ch08', facultyId: 'fac07', status: 'completed' },
          },
        ],
      },
    });
    assert.equal(syncPushRes.status, 200);

    const importCommitRes = await victim.req('/api/v1/imports/backup-v1/commit', {
      method: 'POST',
      body: {
        sourceKind: 'json_backup_v1',
        payload: {
          schemaVersion: 1,
          completedLessonIds: ['f1_l01'],
        },
      },
    });
    assert.equal(importCommitRes.status, 200);
    const victimBatchId = ((await importCommitRes.json()) as { batch: { id: string } }).batch.id;

    const victimCookie = victim.cookieHeader();
    const attackerCookie = attacker.cookieHeader();
    const attackerHeaders = {
      Origin: ctx.baseUrl,
      'Content-Type': 'application/json',
      Cookie: attackerCookie,
      'X-CSRF-Token': attacker.csrfToken(),
    };

    // 3. Cross-User IDOR Attacks by Attacker MUST ALL FAIL cleanly
    // 3a. Read/Update/Delete victim Frame 2D project -> 404
    const idorGetProj = await fetch(`${ctx.baseUrl}/api/v1/projects/${victimProjectId}`, {
      headers: { Cookie: attackerCookie },
    });
    assert.equal(idorGetProj.status, 404);

    const idorPutProj = await fetch(`${ctx.baseUrl}/api/v1/projects/${victimProjectId}`, {
      method: 'PUT',
      headers: attackerHeaders,
      body: JSON.stringify({
        title: 'Hacked',
        expectedVersion: 1,
        payload: sampleFrame2DPayload(),
      }),
    });
    assert.equal(idorPutProj.status, 404);

    const idorDelProj = await fetch(`${ctx.baseUrl}/api/v1/projects/${victimProjectId}`, {
      method: 'DELETE',
      headers: attackerHeaders,
    });
    assert.equal(idorDelProj.status, 404);

    // 3b. Revoke victim session -> 404
    const idorRevokeSession = await fetch(`${ctx.baseUrl}/api/v1/me/sessions/${victimSessionId}`, {
      method: 'DELETE',
      headers: attackerHeaders,
    });
    assert.equal(idorRevokeSession.status, 404);

    // 3c. Replay victim sync op_id -> rejected
    const idorReplayOp = await fetch(`${ctx.baseUrl}/api/v1/sync/push`, {
      method: 'POST',
      headers: attackerHeaders,
      body: JSON.stringify({
        operations: [
          {
            opId: victimOpId,
            entityType: 'lesson_progress',
            opKind: 'set_state',
            clientUpdatedAt: new Date().toISOString(),
            payload: { contentKind: 'lesson', contentId: 'f7_ch08', facultyId: 'fac07', status: 'completed' },
          },
        ],
      }),
    });
    assert.equal(idorReplayOp.status, 200);
    const idorReplayBody = (await idorReplayOp.json()) as { results: Array<{ status: string }> };
    assert.equal(idorReplayBody.results[0].status, 'rejected');

    // 3d. Roll back victim import batch -> 404
    const idorRollback = await fetch(`${ctx.baseUrl}/api/v1/imports/${victimBatchId}/rollback`, {
      method: 'POST',
      headers: attackerHeaders,
    });
    assert.equal(idorRollback.status, 404);

    // 3e. Attacker search & export reveal ZERO victim data
    const attackerSearch = await fetch(
      `${ctx.baseUrl}/api/v1/library/items?q=${encodeURIComponent('محرمانه')}`,
      { headers: { Cookie: attackerCookie } }
    );
    const attackerSearchJson = (await attackerSearch.json()) as { items: unknown[] };
    assert.equal(attackerSearchJson.items.length, 0);

    const attackerExport = await fetch(`${ctx.baseUrl}/api/v1/me/export`, {
      headers: { Cookie: attackerCookie },
    });
    const attackerExportText = await attackerExport.text();
    assert.equal(attackerExportText.includes(victimSecretNote), false);
    assert.equal(attackerExportText.includes(victimProjectId), false);
    assert.equal(attackerExportText.includes(victimEmail), false);

    // 4. CSRF / Cross-Origin Mutation Guard across ALL private endpoints
    // 4a. Evil Origin MUST be blocked even if CSRF token is present
    const evilOriginHeaders = {
      Origin: 'https://evil-attacker.example',
      'Content-Type': 'application/json',
      Cookie: victimCookie,
      'X-CSRF-Token': victim.csrfToken(),
    };
    // 4b. Valid Origin WITHOUT X-CSRF-Token MUST also be blocked
    const missingCsrfHeaders = {
      Origin: ctx.baseUrl,
      'Content-Type': 'application/json',
      Cookie: victimCookie,
    };
    const csrfTargets: Array<{ method: string; path: string; body?: unknown }> = [
      { method: 'PATCH', path: '/api/v1/me', body: { displayName: 'CSRF' } },
      { method: 'PUT', path: '/api/v1/library/notes/f7_ch08', body: { body: 'CSRF' } },
      { method: 'POST', path: '/api/v1/projects', body: { projectKind: 'frame2d', title: 'CSRF', payload: sampleFrame2DPayload() } },
      { method: 'POST', path: '/api/v1/sync/push', body: { operations: [] } },
      { method: 'POST', path: '/api/v1/me/delete', body: { password: victimPass, confirmationText: 'DELETE' } },
    ];
    for (const t of csrfTargets) {
      const rEvil = await fetch(`${ctx.baseUrl}${t.path}`, {
        method: t.method,
        headers: evilOriginHeaders,
        body: t.body ? JSON.stringify(t.body) : undefined,
      });
      assert.equal(rEvil.status, 403, `Expected 403 evil-Origin CSRF denial on ${t.method} ${t.path}`);

      const rNoToken = await fetch(`${ctx.baseUrl}${t.path}`, {
        method: t.method,
        headers: missingCsrfHeaders,
        body: t.body ? JSON.stringify(t.body) : undefined,
      });
      assert.equal(rNoToken.status, 403, `Expected 403 missing-token CSRF denial on ${t.method} ${t.path}`);
    }

    // 5. PII-Free Observability Audit: ZERO emails, passwords, cookies, query terms, or private note text in logs!
    assert.ok(ctx.logs.length >= 10);
    const serializedLogs = JSON.stringify(ctx.logs);
    assert.equal(serializedLogs.includes(victimEmail), false);
    assert.equal(serializedLogs.includes(attackerEmail), false);
    assert.equal(serializedLogs.includes(victimPass), false);
    assert.equal(serializedLogs.includes(victimSecretNote), false);
    assert.equal(serializedLogs.includes('محرمانه'), false);
    assert.equal(serializedLogs.includes(victimProjectId), false);
    assert.equal(serializedLogs.includes(victimSessionId), false);
    assert.equal(serializedLogs.includes('omran_sid'), false);
    assert.equal(serializedLogs.includes('omran_csrf'), false);

    // Metrics recorded without leaking raw IDs
    const metricsSnapshot = ctx.metrics.snapshot();
    assert.ok(metricsSnapshot.length > 0);
    assert.equal(JSON.stringify(metricsSnapshot).includes(victimProjectId), false);
  } finally {
    await ctx.close();
  }
});

test('Phase 11 Guest-Only Lockdown: AUTH_ENABLED=false cleanly gates all 8 private API families with 503 while health/ready stay 200', async () => {
  const ctx = await bootFullTestApp({ authEnabled: false });
  try {
    const health = await fetch(`${ctx.baseUrl}/api/v1/health`);
    assert.equal(health.status, 200);
    const ready = await fetch(`${ctx.baseUrl}/api/v1/ready`);
    assert.equal(ready.status, 200);
    const readyJson = (await ready.json()) as { ready: boolean; mode: string };
    assert.equal(readyJson.ready, true);
    assert.equal(readyJson.mode, 'guest_only');

    const gatedPaths = [
      '/api/v1/auth/login',
      '/api/v1/me/export',
      '/api/v1/learning/reviews/today',
      '/api/v1/dashboard/summary',
      '/api/v1/library/items',
      '/api/v1/imports/batches',
      '/api/v1/sync/pull',
      '/api/v1/projects',
    ];
    for (const p of gatedPaths) {
      const r = await fetch(`${ctx.baseUrl}${p}`);
      assert.equal(r.status, 503, `Expected 503 guest-only lock on ${p}`);
    }
  } finally {
    await ctx.close();
  }
});
