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
import { InMemoryLearningRepository } from '../learning/memory_repo.ts';
import { InMemoryLibraryRepository } from './memory_repo.ts';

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

async function startLibraryServer(opts?: { authEnabled?: boolean }) {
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
    })
  );

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;

  return {
    baseUrl,
    libraryRepo,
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

test('Phase 5 Library guest-only mode returns structured 503', async () => {
  const srv = await startLibraryServer({ authEnabled: false });
  try {
    const jar = new CookieJar();
    const res = await reqJson(srv.baseUrl, jar, 'GET', '/api/v1/library/items');
    assert.equal(res.res.status, 503);
    assert.equal(res.data.error.code, 'SERVICE_UNAVAILABLE');
  } finally {
    await srv.close();
  }
});

test('Phase 5 Library: bookmarks tombstone, Persian-normalized search, faculty filter, pagination, conflict copy & two-user isolation', async () => {
  const srv = await startLibraryServer();
  try {
    const jarA = await registerAndLogin(srv.baseUrl, 'lib_a@omran.test', 'OmranLibPassA#1', 'سارا');
    const jarB = await registerAndLogin(srv.baseUrl, 'lib_b@omran.test', 'OmranLibPassB#1', 'نیما');

    // 1. CSRF & Origin checks on bookmark mutation
    const noCsrf = await reqJson(srv.baseUrl, jarA, 'PUT', '/api/v1/library/bookmarks/f7_ch08', {
      body: { contentKind: 'lesson', label: 'فصل ۸ چوپرا', saved: true },
      csrf: null,
    });
    assert.equal(noCsrf.res.status, 403);

    const evilOrigin = await reqJson(srv.baseUrl, jarA, 'PUT', '/api/v1/library/bookmarks/f7_ch08', {
      body: { contentKind: 'lesson', label: 'فصل ۸ چوپرا', saved: true },
      origin: 'https://evil.example',
    });
    assert.equal(evilOrigin.res.status, 403);

    // 2. Save bookmarks & Persian UTF-8 notes across fac07 and fac04
    const bm1 = await reqJson(srv.baseUrl, jarA, 'PUT', '/api/v1/library/bookmarks/f7_ch08', {
      body: { contentKind: 'lesson', label: 'فصل ۸ چوپرا — روش ریلی', saved: true },
    });
    assert.equal(bm1.res.status, 200);
    assert.equal(bm1.data.bookmark.isDeleted, false);

    const bm2 = await reqJson(srv.baseUrl, jarA, 'PUT', '/api/v1/library/bookmarks/f4_geom', {
      body: { contentKind: 'lesson', label: 'طراحی هندسی قوس افقی', saved: true },
    });
    assert.equal(bm2.res.status, 200);

    const note1 = await reqJson(srv.baseUrl, jarA, 'PUT', '/api/v1/library/notes/f7_ch08', {
      body: {
        body: 'یادداشت فصل ۸: شکل مودی دودکش ۳۰ متری و فرکانس طبیعی تیر طره‌ای',
      },
    });
    assert.equal(note1.res.status, 200);
    assert.equal(note1.data.conflictPreserved, false);
    assert.equal(note1.data.note.version, 1);
    const primaryNoteId: string = note1.data.note.id;

    // Update note cleanly with matching expectedVersion (version 1 -> 2)
    const note1Update = await reqJson(srv.baseUrl, jarA, 'PUT', '/api/v1/library/notes/f7_ch08', {
      body: {
        body: 'یادداشت ویرایش‌شده فصل ۸: فرمول ریلی برای تیر طره‌ای با جرم گسترده',
        expectedVersion: 1,
      },
    });
    assert.equal(note1Update.res.status, 200);
    assert.equal(note1Update.data.conflictPreserved, false);
    assert.equal(note1Update.data.note.version, 2);

    // Stale expectedVersion (1 instead of 2) preserves BOTH primary note and a conflict copy (never silent overwrite!)
    const noteConflict = await reqJson(srv.baseUrl, jarA, 'PUT', '/api/v1/library/notes/f7_ch08', {
      body: {
        body: 'ویرایش همزمان از دستگاه دوم: نکتهٔ ضریب میرایی',
        expectedVersion: 1,
      },
    });
    assert.equal(noteConflict.res.status, 200);
    assert.equal(noteConflict.data.conflictPreserved, true);
    assert.equal(noteConflict.data.note.id, primaryNoteId);
    assert.ok(noteConflict.data.conflictCopy);
    assert.equal(noteConflict.data.conflictCopy.conflictParentId, primaryNoteId);

    // 3. Dashboard summary reflects live active bookmark & note counts
    const dashA = await reqJson(srv.baseUrl, jarA, 'GET', '/api/v1/dashboard/summary');
    assert.equal(dashA.res.status, 200);
    assert.equal(dashA.data.counts.bookmarksCount, 2);
    assert.equal(dashA.data.counts.notesCount, 2);

    // 4. Persian-normalized search (Arabic ي/ك, Latin digit 8 vs Persian ۸, ZWNJ)
    const searchRes = await reqJson(
      srv.baseUrl,
      jarA,
      'GET',
      `/api/v1/library/items?q=${encodeURIComponent('تير 8')}`
    );
    assert.equal(searchRes.res.status, 200);
    assert.equal(searchRes.data.items.length, 1);
    assert.equal(searchRes.data.items[0].contentId, 'f7_ch08');

    // Faculty filter (fac04) returns only fac04 item
    const fac04Res = await reqJson(srv.baseUrl, jarA, 'GET', '/api/v1/library/items?faculty=fac04');
    assert.equal(fac04Res.res.status, 200);
    assert.equal(fac04Res.data.items.length, 1);
    assert.equal(fac04Res.data.items[0].contentId, 'f4_geom');

    // Cursor pagination (limit=2 across 4 items -> 2 pages)
    const page1 = await reqJson(srv.baseUrl, jarA, 'GET', '/api/v1/library/items?limit=2');
    assert.equal(page1.res.status, 200);
    assert.equal(page1.data.items.length, 2);
    assert.ok(page1.data.nextCursor);

    const page2 = await reqJson(
      srv.baseUrl,
      jarA,
      'GET',
      `/api/v1/library/items?limit=2&cursor=${encodeURIComponent(page1.data.nextCursor)}`
    );
    assert.equal(page2.res.status, 200);
    assert.equal(page2.data.items.length, 2);
    assert.equal(page2.data.nextCursor, null);

    // 5. Tombstoned bookmark delete (saved: false)
    const delBm = await reqJson(srv.baseUrl, jarA, 'PUT', '/api/v1/library/bookmarks/f4_geom', {
      body: { contentKind: 'lesson', label: 'طراحی هندسی قوس افقی', saved: false },
    });
    assert.equal(delBm.res.status, 200);
    assert.equal(delBm.data.bookmark.isDeleted, true);
    const afterDelBm = await reqJson(srv.baseUrl, jarA, 'GET', '/api/v1/library/items?kind=bookmark');
    assert.equal(afterDelBm.data.items.length, 1);
    assert.equal(afterDelBm.data.items[0].contentId, 'f7_ch08');

    // 6. Strict two-user isolation (studentB sees 0 items & cannot delete studentA's note)
    const listB = await reqJson(srv.baseUrl, jarB, 'GET', '/api/v1/library/items');
    assert.equal(listB.res.status, 200);
    assert.equal(listB.data.items.length, 0);

    const idorDel = await reqJson(srv.baseUrl, jarB, 'DELETE', `/api/v1/library/notes/${primaryNoteId}`);
    assert.equal(idorDel.res.status, 404);

    // Owner deletes conflict copy cleanly
    const conflictId: string = noteConflict.data.conflictCopy.id;
    const ownerDel = await reqJson(srv.baseUrl, jarA, 'DELETE', `/api/v1/library/notes/${conflictId}`);
    assert.equal(ownerDel.res.status, 200);
    assert.equal(ownerDel.data.note.isDeleted, true);
  } finally {
    await srv.close();
  }
});
