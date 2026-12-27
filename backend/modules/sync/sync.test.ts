import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import crypto from 'node:crypto';
import express from 'express';
import { loadBackendConfig } from '../../config/env.ts';
import { createApiV1Router } from '../../http/router.ts';
import { InMemoryMailTransport } from '../../infra/mail/transport.ts';
import { InMemoryAuthRepository, InMemoryRateLimiter } from '../auth/memory_repo.ts';
import { AuthService } from '../auth/service.ts';
import { InMemoryLearningRepository } from '../learning/memory_repo.ts';
import { InMemoryLibraryRepository } from '../library/memory_repo.ts';
import { InMemorySyncRepository } from './memory_repo.ts';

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

async function startSyncServer(opts?: { authEnabled?: boolean }) {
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
  const libraryRepo = new InMemoryLibraryRepository();
  const learningRepo = new InMemoryLearningRepository({
    libraryCountsProvider: (userId) => libraryRepo.getActiveCounts(userId),
  });
  const syncRepo = new InMemorySyncRepository({ learningRepo, libraryRepo });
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
      libraryRepo: authEnabled ? libraryRepo : undefined,
      syncRepo: authEnabled ? syncRepo : undefined,
    })
  );

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;

  return {
    baseUrl,
    syncRepo,
    learningRepo,
    libraryRepo,
    close: () =>
      new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve()))),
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

test('Phase 6 Sync: guest-only mode returns 503 on /sync/push and /sync/pull', async () => {
  const srv = await startSyncServer({ authEnabled: false });
  try {
    const jar = new CookieJar();
    const pushRes = await reqJson(srv.baseUrl, jar, 'POST', '/api/v1/sync/push', {
      body: { operations: [] },
    });
    assert.equal(pushRes.res.status, 503);

    const pullRes = await reqJson(srv.baseUrl, jar, 'GET', '/api/v1/sync/pull?cursor=0');
    assert.equal(pullRes.res.status, 503);
  } finally {
    await srv.close();
  }
});

test('Phase 6 Sync: CSRF/Origin guard blocks invalid /sync/push and unauthenticated requests get 401', async () => {
  const srv = await startSyncServer();
  try {
    const anonJar = new CookieJar();
    const unauthPull = await reqJson(srv.baseUrl, anonJar, 'GET', '/api/v1/sync/pull?cursor=0');
    assert.equal(unauthPull.res.status, 401);

    const jar = await registerAndLogin(srv.baseUrl, 'sync_csrf@example.test', 'SyncPass#2026', 'امیر');
    const badCsrf = await reqJson(srv.baseUrl, jar, 'POST', '/api/v1/sync/push', {
      csrf: 'wrong-csrf-token',
      body: {
        operations: [
          {
            opId: crypto.randomUUID(),
            entityType: 'lesson_progress',
            opKind: 'set_state',
            clientUpdatedAt: new Date().toISOString(),
            payload: {
              contentKind: 'lesson',
              contentId: 'f7_ch08',
              facultyId: 'fac07',
              status: 'completed',
            },
          },
        ],
      },
    });
    assert.equal(badCsrf.res.status, 403);
  } finally {
    await srv.close();
  }
});

test('Phase 6 Sync: op_id idempotency & strict cross-user op_id isolation', async () => {
  const srv = await startSyncServer();
  try {
    const jarA = await registerAndLogin(srv.baseUrl, 'sync_idem_a@example.test', 'SyncPassA#2026', 'نگار');
    const jarB = await registerAndLogin(srv.baseUrl, 'sync_idem_b@example.test', 'SyncPassB#2026', 'سعید');

    const sharedOpId = crypto.randomUUID();
    const op = {
      opId: sharedOpId,
      entityType: 'lesson_note',
      opKind: 'upsert',
      clientUpdatedAt: new Date().toISOString(),
      payload: {
        contentId: 'f7_ch08',
        body: 'یادداشت آفلاین یکتا با op_id ثابت',
      },
    };

    // First push by User A applies cleanly
    const first = await reqJson(srv.baseUrl, jarA, 'POST', '/api/v1/sync/push', {
      body: { operations: [op] },
    });
    assert.equal(first.res.status, 200);
    assert.equal(first.data.results[0].status, 'applied');
    assert.equal(first.data.results[0].duplicate, false);
    const firstSeq = first.data.results[0].serverSeq;

    // Duplicate retry of the exact same op_id returns duplicate: true with same serverSeq & zero duplicate notes
    const retry = await reqJson(srv.baseUrl, jarA, 'POST', '/api/v1/sync/push', {
      body: { operations: [op] },
    });
    assert.equal(retry.res.status, 200);
    assert.equal(retry.data.results[0].duplicate, true);
    assert.equal(retry.data.results[0].serverSeq, firstSeq);

    const itemsA = await reqJson(srv.baseUrl, jarA, 'GET', '/api/v1/library/items');
    assert.equal(itemsA.data.counts.notes, 1);

    // Cross-user isolation: User B trying to replay User A's opId is rejected & never sees User A's ops/notes
    const crossPush = await reqJson(srv.baseUrl, jarB, 'POST', '/api/v1/sync/push', {
      body: { operations: [op] },
    });
    assert.equal(crossPush.res.status, 200);
    assert.equal(crossPush.data.results[0].status, 'rejected');
    assert.equal(crossPush.data.results[0].reason, 'OP_ID_UNAVAILABLE');

    const pullB = await reqJson(srv.baseUrl, jarB, 'GET', '/api/v1/sync/pull?cursor=0');
    assert.equal(pullB.res.status, 200);
    assert.equal(pullB.data.operations.length, 0);
    assert.equal(pullB.data.snapshot.notes.length, 0);
  } finally {
    await srv.close();
  }
});

test('Phase 6 Sync: monotonic resume guard prevents older offline device from rewinding newer position', async () => {
  const srv = await startSyncServer();
  try {
    const jar = await registerAndLogin(srv.baseUrl, 'sync_resume@example.test', 'SyncPass#2026', 'پریسا');

    // Device 1 pushes a newer study position (section 5 of 6)
    const newerAt = new Date(Date.now() + 60_000).toISOString();
    const pushNewer = await reqJson(srv.baseUrl, jar, 'POST', '/api/v1/sync/push', {
      body: {
        operations: [
          {
            opId: crypto.randomUUID(),
            entityType: 'study_position',
            opKind: 'upsert',
            clientUpdatedAt: newerAt,
            payload: {
              contentId: 'f7_ch08',
              facultyId: 'fac07',
              sectionKey: 'reading_part_5',
              sectionIndex: 5,
              sectionTotal: 6,
              readerProgressPct: 84,
              mediaPositionSec: 420,
              baseServerSeq: 0,
            },
          },
        ],
      },
    });
    assert.equal(pushNewer.res.status, 200);
    assert.equal(pushNewer.data.results[0].staleIgnored, false);
    assert.equal(pushNewer.data.results[0].position.sectionIndex, 5);

    // Older Device 2 comes back online later with stale baseServerSeq=0 and older timestamp (section 2 of 6)
    const olderAt = new Date(Date.now() - 300_000).toISOString();
    const pushStale = await reqJson(srv.baseUrl, jar, 'POST', '/api/v1/sync/push', {
      body: {
        operations: [
          {
            opId: crypto.randomUUID(),
            entityType: 'study_position',
            opKind: 'upsert',
            clientUpdatedAt: olderAt,
            payload: {
              contentId: 'f7_ch08',
              facultyId: 'fac07',
              sectionKey: 'reading_part_2',
              sectionIndex: 2,
              sectionTotal: 6,
              readerProgressPct: 33,
              mediaPositionSec: 90,
              baseServerSeq: 0,
            },
          },
        ],
      },
    });
    assert.equal(pushStale.res.status, 200);
    assert.equal(pushStale.data.results[0].staleIgnored, true);
    assert.equal(pushStale.data.results[0].position.sectionIndex, 5);

    // Confirm dashboard summary keeps section 5 (never silently rewound to 2)
    const summary = await reqJson(srv.baseUrl, jar, 'GET', '/api/v1/dashboard/summary');
    assert.equal(summary.data.resume.sectionIndex, 5);
  } finally {
    await srv.close();
  }
});

test('Phase 6 Sync: simultaneous conflicting note edits preserve both copies & offline delete tombstones persist', async () => {
  const srv = await startSyncServer();
  try {
    const jar = await registerAndLogin(srv.baseUrl, 'sync_conflict@example.test', 'SyncPass#2026', 'کیان');

    // Create initial bookmark & note v1 online
    const bmCreate = await reqJson(srv.baseUrl, jar, 'PUT', '/api/v1/library/bookmarks/f4_geom', {
      body: { contentKind: 'lesson', label: 'قوس افقی راه', saved: true },
    });
    assert.equal(bmCreate.res.status, 200);

    const noteV1 = await reqJson(srv.baseUrl, jar, 'PUT', '/api/v1/library/notes/f7_ch08', {
      body: { body: 'نسخه اول یادداشت فصل ۸' },
    });
    assert.equal(noteV1.res.status, 200);
    assert.equal(noteV1.data.note.version, 1);

    // Device B edits note online -> v2
    const noteV2 = await reqJson(srv.baseUrl, jar, 'PUT', '/api/v1/library/notes/f7_ch08', {
      body: { body: 'ویرایش همزمان دستگاه دوم روی سرور', expectedVersion: 1 },
    });
    assert.equal(noteV2.res.status, 200);
    assert.equal(noteV2.data.note.version, 2);

    // Offline Device A reconnects and pushes:
    //  1) note edit based on expectedVersion: 1 -> must preserve BOTH versions as conflict
    //  2) bookmark delete tombstone for f4_geom -> must stay deleted!
    const syncPush = await reqJson(srv.baseUrl, jar, 'POST', '/api/v1/sync/push', {
      body: {
        operations: [
          {
            opId: crypto.randomUUID(),
            entityType: 'lesson_note',
            opKind: 'upsert',
            clientUpdatedAt: new Date().toISOString(),
            payload: {
              contentId: 'f7_ch08',
              body: 'ویرایش آفلاین دستگاه اول',
              expectedVersion: 1,
            },
          },
          {
            opId: crypto.randomUUID(),
            entityType: 'lesson_bookmark',
            opKind: 'delete',
            clientUpdatedAt: new Date().toISOString(),
            payload: {
              contentKind: 'lesson',
              contentId: 'f4_geom',
              anchorId: '',
              label: '',
              saved: false,
            },
          },
        ],
      },
    });
    assert.equal(syncPush.res.status, 200);
    assert.equal(syncPush.data.results[0].status, 'conflict');
    assert.ok(syncPush.data.results[0].conflictCopy);
    assert.equal(
      syncPush.data.results[0].conflictCopy.conflictParentId,
      noteV2.data.note.id
    );
    assert.equal(syncPush.data.results[1].status, 'applied');
    assert.equal(syncPush.data.results[1].bookmark.isDeleted, true);

    // Active library shows 0 bookmarks (tombstone stays deleted) and 2 notes (primary + preserved conflict copy)
    const items = await reqJson(srv.baseUrl, jar, 'GET', '/api/v1/library/items');
    assert.equal(items.data.counts.bookmarks, 0);
    assert.equal(items.data.counts.notes, 2);

    // Pull cursor returns the recorded ops and snapshot including deleted tombstone
    const pull = await reqJson(srv.baseUrl, jar, 'GET', '/api/v1/sync/pull?cursor=0');
    assert.equal(pull.res.status, 200);
    assert.equal(pull.data.operations.length, 2);
    assert.equal(pull.data.snapshot.bookmarks[0].isDeleted, true);

    // Incremental pull from nextCursor returns 0 new operations
    const pullNext = await reqJson(
      srv.baseUrl,
      jar,
      'GET',
      `/api/v1/sync/pull?cursor=${pull.data.nextCursor}`
    );
    assert.equal(pullNext.data.operations.length, 0);
  } finally {
    await srv.close();
  }
});
