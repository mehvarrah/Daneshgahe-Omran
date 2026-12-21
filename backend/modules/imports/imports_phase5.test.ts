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
import { InMemoryLibraryRepository } from '../library/memory_repo.ts';
import { InMemoryImportsRepository } from './memory_repo.ts';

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

async function startImportsServer(opts?: { authEnabled?: boolean }) {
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
  const importsRepo = new InMemoryImportsRepository({ learningRepo, libraryRepo });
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
      importsRepo: authEnabled ? importsRepo : undefined,
    })
  );

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;

  return {
    baseUrl,
    learningRepo,
    libraryRepo,
    importsRepo,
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

function buildSyntheticLegacyBackupV1() {
  return {
    schemaVersion: 1,
    exportedAt: '2026-12-20T10:00:00.000Z',
    completedLessonIds: ['f7_ch08', 'f1_equilibrium', 'f3_soil_phase', 'f4_geom'],
    lessonBookmarks: ['f7_ch08', 'f4_geom'],
    lessonNotes: {
      f7_ch08: 'یادداشت چوپرا فصل ۸: روش ریلی و تخمین بسامد طبیعی دودکش',
      f1_equilibrium: 'نکتهٔ تعادل لنگر در تیر دو سر ساده',
    },
    lastLesson: {
      facultyId: 'fac07',
      lessonId: 'f7_ch08',
    },
    legacyFac04Bookmarks: ['f4_flex_pave'],
    legacyFac04Notes: {
      f4_geom: 'یادداشت قوس افقی با ضریب اصطکاک جانبی f = 0.14',
    },
    chopraReadingParts: {
      '8': 3,
      '6': 2,
    },
    chopraFlashcards: {
      ch08_rayleigh_01: { easeFactor: 2.5, intervalDays: 4, repetitions: 2, lapses: 0 },
      ch06_spectrum_01: { easeFactor: 2.3, intervalDays: 1, repetitions: 1, lapses: 1 },
    },
    chopraExamScores: {
      chopra_ch08_quiz: { score: 9, total: 10, updatedAt: '2026-12-19T12:00:00.000Z' },
    },
    readerProgress: {
      f7_ch06: { progressPct: 65 },
    },
    readerBookmarks: [
      { docId: 'f7_ch06', headingId: 'sec-6-3', label: 'طیف پاسخ الاستیک' },
    ],
    unexpectedFutureField: { ignored: true },
  };
}

test('Phase 5 Imports guest-only mode returns structured 503', async () => {
  const srv = await startImportsServer({ authEnabled: false });
  try {
    const jar = new CookieJar();
    const res = await reqJson(srv.baseUrl, jar, 'GET', '/api/v1/imports/batches');
    assert.equal(res.res.status, 503);
    assert.equal(res.data.error.code, 'SERVICE_UNAVAILABLE');
  } finally {
    await srv.close();
  }
});

test('Phase 5 Imports: preview, transactional commit, idempotent re-import, corrupt diagnostics, atomic mid-import abort & edit-preserving rollback', async () => {
  const srv = await startImportsServer();
  try {
    const jarA = await registerAndLogin(srv.baseUrl, 'imp_a@omran.test', 'OmranImpPassA#1', 'الهام');
    const jarB = await registerAndLogin(srv.baseUrl, 'imp_b@omran.test', 'OmranImpPassB#1', 'پویا');
    const backup = buildSyntheticLegacyBackupV1();

    // 1. Corrupt JSON fails gracefully with actionable Persian & English diagnostics and zero mutation
    const badPreview = await reqJson(srv.baseUrl, jarA, 'POST', '/api/v1/imports/backup-v1/preview', {
      body: { sourceKind: 'json_backup_v1', rawJson: '{broken_json_here' },
    });
    assert.equal(badPreview.res.status, 200);
    assert.equal(badPreview.data.valid, false);
    assert.ok(badPreview.data.diagnostics.length >= 1);
    assert.ok(badPreview.data.diagnostics[0].messageFa.length > 5);
    assert.ok(badPreview.data.diagnostics[0].messageEn.length > 5);

    const badCommit = await reqJson(srv.baseUrl, jarA, 'POST', '/api/v1/imports/backup-v1/commit', {
      body: { sourceKind: 'json_backup_v1', rawJson: '{broken_json_here' },
    });
    assert.equal(badCommit.res.status, 400);
    assert.equal(badCommit.data.error.code, 'CORRUPT_BACKUP_PAYLOAD');
    assert.equal(srv.importsRepo.batches.size, 0);

    // 2. Preview valid payload: reports exact counts, target email, unknown-key warning, and zero DB mutation
    const preview = await reqJson(srv.baseUrl, jarA, 'POST', '/api/v1/imports/backup-v1/preview', {
      body: { sourceKind: 'json_backup_v1', payload: backup },
    });
    assert.equal(preview.res.status, 200);
    assert.equal(preview.data.valid, true);
    assert.equal(preview.data.targetAccountEmail, 'imp_a@omran.test');
    assert.equal(preview.data.sourceLocalStorageUntouched, true);
    assert.equal(preview.data.counts.completedLessons, 4); // f7_ch08, f1_equilibrium, f3_soil_phase, f4_geom
    assert.equal(preview.data.counts.bookmarks, 4); // f7_ch08, f4_geom, f4_flex_pave, reader anchor f7_ch06#sec-6-3
    assert.equal(preview.data.counts.notes, 3); // f7_ch08, f1_equilibrium, f4_geom
    assert.equal(preview.data.counts.studyPositions, 2); // f7_ch08 (merged lastStudied + part 3), f7_ch06 (merged part 2 + 65%)
    assert.equal(preview.data.counts.examAttempts, 1);
    assert.equal(preview.data.counts.flashcards, 2);
    assert.ok(
      preview.data.diagnostics.some((d: { code: string }) => d.code === 'UNKNOWN_KEY'),
      'Unknown future field should be reported transparently as an ignored-key diagnostic'
    );
    assert.equal(srv.learningRepo.progress.size, 0, 'Preview must never mutate DB');

    // 3. Simulated mid-import DB failure aborts atomically leaving ZERO partial records
    srv.importsRepo.failAfterStep = 4;
    const midFail = await reqJson(srv.baseUrl, jarA, 'POST', '/api/v1/imports/backup-v1/commit', {
      body: { sourceKind: 'json_backup_v1', payload: backup },
    });
    assert.equal(midFail.res.status, 500);
    assert.equal(srv.learningRepo.progress.size, 0, 'Aborted import must leave zero progress rows');
    assert.equal(srv.libraryRepo.bookmarks.size, 0, 'Aborted import must leave zero bookmark rows');
    assert.equal(srv.libraryRepo.notes.size, 0, 'Aborted import must leave zero note rows');
    assert.equal(srv.importsRepo.batches.size, 0, 'Aborted import must leave zero batch rows');
    srv.importsRepo.failAfterStep = undefined;

    // 4. Clean commit persists exact counts & exact Persian UTF-8 notes
    const commit1 = await reqJson(srv.baseUrl, jarA, 'POST', '/api/v1/imports/backup-v1/commit', {
      body: { sourceKind: 'json_backup_v1', payload: backup },
    });
    assert.equal(commit1.res.status, 200);
    assert.equal(commit1.data.ok, true);
    assert.equal(commit1.data.imported.progress, 4);
    assert.equal(commit1.data.imported.bookmarks, 4);
    assert.equal(commit1.data.imported.notes, 3);
    assert.equal(commit1.data.imported.positions, 2);
    assert.equal(commit1.data.imported.exams, 1);
    assert.equal(commit1.data.imported.flashcards, 2);
    const batchId: string = commit1.data.batch.id;

    // Verify dashboard summary counts match exact explicit completions (Chopra reading parts did NOT inflate completedTotal)
    const dashAfterCommit = await reqJson(srv.baseUrl, jarA, 'GET', '/api/v1/dashboard/summary');
    assert.equal(dashAfterCommit.res.status, 200);
    assert.equal(dashAfterCommit.data.counts.completedTotal, 4);
    assert.equal(dashAfterCommit.data.counts.bookmarksCount, 4);
    assert.equal(dashAfterCommit.data.counts.notesCount, 3);

    // Verify Persian UTF-8 note text matches verbatim
    const libItems = await reqJson(srv.baseUrl, jarA, 'GET', '/api/v1/library/items?kind=note');
    const ch08Note = libItems.data.items.find((i: { contentId: string }) => i.contentId === 'f7_ch08');
    assert.equal(ch08Note.body, backup.lessonNotes.f7_ch08);

    // 5. Re-importing the exact same backup is strictly IDEMPOTENT (zero duplicates!)
    const commit2 = await reqJson(srv.baseUrl, jarA, 'POST', '/api/v1/imports/backup-v1/commit', {
      body: { sourceKind: 'json_backup_v1', payload: backup },
    });
    assert.equal(commit2.res.status, 200);
    assert.equal(commit2.data.imported.progress, 0);
    assert.equal(commit2.data.imported.bookmarks, 0);
    assert.equal(commit2.data.imported.notes, 0);
    assert.equal(commit2.data.imported.positions, 0);
    assert.equal(commit2.data.imported.exams, 0);
    assert.equal(commit2.data.imported.flashcards, 0);
    assert.equal(commit2.data.skippedDuplicates, 16);

    // 6. Edit one imported note (version 1 -> 2), then rollback batch:
    //    untouched items revert, edited note is PRESERVED!
    const editNote = await reqJson(srv.baseUrl, jarA, 'PUT', '/api/v1/library/notes/f7_ch08', {
      body: {
        body: 'یادداشت ویرایش‌شده پس از انتقال — نباید با بازگردانی حذف شود',
        expectedVersion: 1,
      },
    });
    assert.equal(editNote.res.status, 200);
    assert.equal(editNote.data.note.version, 2);

    // Student B cannot rollback Student A's batch (IDOR check -> 404)
    const idorRollback = await reqJson(srv.baseUrl, jarB, 'POST', `/api/v1/imports/${batchId}/rollback`);
    assert.equal(idorRollback.res.status, 404);

    // Student A safely rolls back batch 1
    const rollback = await reqJson(srv.baseUrl, jarA, 'POST', `/api/v1/imports/${batchId}/rollback`);
    assert.equal(rollback.res.status, 200);
    assert.equal(rollback.data.rollback.status, 'rolled_back');
    assert.equal(rollback.data.rollback.reverted.progress, 4);
    assert.equal(rollback.data.rollback.reverted.bookmarks, 4);
    assert.equal(rollback.data.rollback.reverted.notes, 2); // 2 untouched notes reverted
    assert.equal(rollback.data.rollback.reverted.exams, 1);
    assert.equal(rollback.data.rollback.reverted.flashcards, 2);
    assert.ok(rollback.data.rollback.preservedNewerEdits >= 1, 'Edited note must be preserved on rollback');

    const libAfterRollback = await reqJson(srv.baseUrl, jarA, 'GET', '/api/v1/library/items');
    assert.equal(libAfterRollback.data.items.length, 1);
    assert.equal(libAfterRollback.data.items[0].contentId, 'f7_ch08');
    assert.equal(
      libAfterRollback.data.items[0].body,
      'یادداشت ویرایش‌شده پس از انتقال — نباید با بازگردانی حذف شود'
    );
  } finally {
    await srv.close();
  }
});
