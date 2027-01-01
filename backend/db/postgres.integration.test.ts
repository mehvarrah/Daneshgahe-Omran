import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import path from 'node:path';
import { loadBackendConfig } from '../config/env.ts';
import { InMemoryMailTransport } from '../infra/mail/transport.ts';
import { PostgresAuthRepository, PostgresRateLimiter } from '../modules/auth/postgres_repo.ts';
import { AuthService } from '../modules/auth/service.ts';
import { PostgresLearningRepository } from '../modules/learning/postgres_repo.ts';
import { PostgresLibraryRepository } from '../modules/library/postgres_repo.ts';
import { PostgresImportsRepository } from '../modules/imports/postgres_repo.ts';
import { PostgresProjectsRepository } from '../modules/projects/postgres_repo.ts';
import { PostgresSyncRepository } from '../modules/sync/postgres_repo.ts';
import { parseAndNormalizeImportPayload } from '../modules/imports/parser.ts';
import { DEFAULT_IMPORT_CATEGORIES } from '../modules/imports/types.ts';
import { checkDatabaseReadiness, createDatabasePool } from './pool.ts';
import { loadMigrationFiles, runMigrations } from './migrator.ts';

function assertNotProductionDatabase(url: string): void {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Safety guard: PostgreSQL integration tests refuse to run with NODE_ENV=production.');
  }
  const lower = url.toLowerCase();
  if (/\bprod(uction)?\b/.test(lower) || lower.includes('_prod') || lower.includes('-prod')) {
    throw new Error('Safety guard: TEST_DATABASE_URL appears to target a production database.');
  }
}

const TEST_APP_URL = process.env.TEST_DATABASE_URL;
const TEST_MIGRATOR_URL = process.env.TEST_DATABASE_MIGRATOR_URL ?? TEST_APP_URL;
const REQUIRE_PG_TESTS = process.env.REQUIRE_PG_TESTS === 'true';

test('PostgreSQL 16 Integration: migrations, least-privilege app role, UTF-8 persistence across pool restart', async (t) => {
  if (!TEST_APP_URL || !TEST_MIGRATOR_URL) {
    if (REQUIRE_PG_TESTS) {
      assert.fail('REQUIRE_PG_TESTS=true but TEST_DATABASE_URL is not set.');
    }
    t.skip('TEST_DATABASE_URL not configured in this environment (runs in Docker/CI with real PostgreSQL 16).');
    return;
  }

  assertNotProductionDatabase(TEST_APP_URL);
  assertNotProductionDatabase(TEST_MIGRATOR_URL);

  const config = loadBackendConfig({
    NODE_ENV: 'test',
    AUTH_ENABLED: 'true',
    DATABASE_URL: TEST_APP_URL,
    DATABASE_MIGRATOR_URL: TEST_MIGRATOR_URL,
  });

  const migrationsDir = path.resolve(process.cwd(), 'backend/db/migrations');
  const expectedCount = loadMigrationFiles(migrationsDir).length;

  // 1. Run migrations with migrator role (twice to prove idempotency + checksum stability)
  const migratorPool = createDatabasePool(config, TEST_MIGRATOR_URL);
  try {
    const first = await runMigrations(migratorPool, migrationsDir);
    assert.equal(first.totalAvailable, expectedCount);

    const second = await runMigrations(migratorPool, migrationsDir);
    assert.equal(second.appliedNow.length, 0, 'Second migration run must be a no-op');
    assert.equal(second.alreadyApplied.length, expectedCount);
  } finally {
    await migratorPool.end();
  }

  // 2. Connect with runtime app_user role, verify readiness, insert Persian UTF-8 note, and test DDL denial
  const uniqueEmail = `phase2_smoke_${Date.now()}@example.test`;
  const persianNote = 'یادداشت آزمایشی فصل ۸ چوپرا — روش ریلی و دودکش ۳۰ متری (ψ = 1 - cos(πx/2L))';
  let insertedUserId = '';

  const appPoolBeforeRestart = createDatabasePool(config, TEST_APP_URL);
  try {
    const readiness = await checkDatabaseReadiness(appPoolBeforeRestart, expectedCount);
    assert.equal(readiness.ready, true, `Expected DB ready, got: ${JSON.stringify(readiness)}`);
    assert.equal(readiness.appliedMigrations, expectedCount);

    const userRes = await appPoolBeforeRestart.query<{ id: string }>(
      `INSERT INTO users (email, password_hash)
       VALUES ($1, $2)
       RETURNING id`,
      [uniqueEmail, 'synthetic_argon2id_placeholder_not_real']
    );
    insertedUserId = userRes.rows[0].id;
    assert.ok(insertedUserId);

    await appPoolBeforeRestart.query(
      `INSERT INTO lesson_notes (user_id, content_id, body)
       VALUES ($1, $2, $3)`,
      [insertedUserId, 'f7_ch08', persianNote]
    );

    // If separate app_user role is used, verify least privilege (cannot DROP TABLE)
    if (TEST_APP_URL !== TEST_MIGRATOR_URL) {
      await assert.rejects(
        () => appPoolBeforeRestart.query('DROP TABLE lesson_notes'),
        /permission denied|must be owner/i,
        'Least-privilege app role must not be allowed to execute DDL'
      );
    }
  } finally {
    await appPoolBeforeRestart.end();
  }

  // 3. Reconnect with a brand-new pool (simulating server process restart) and confirm persistence
  const appPoolAfterRestart = createDatabasePool(config, TEST_APP_URL);
  try {
    const noteRes = await appPoolAfterRestart.query<{ body: string }>(
      `SELECT body FROM lesson_notes WHERE user_id = $1 AND content_id = $2`,
      [insertedUserId, 'f7_ch08']
    );
    assert.equal(noteRes.rows.length, 1);
    assert.equal(noteRes.rows[0].body, persianNote, 'Persian UTF-8 note must survive reconnection/restart');

    // Clean up synthetic test user (cascades cleanly)
    await appPoolAfterRestart.query('DELETE FROM users WHERE id = $1', [insertedUserId]);
  } finally {
    await appPoolAfterRestart.end();
  }
});

test('PostgreSQL 16 Integration (Phase 3): Argon2id auth, single-use tokens, IDOR denial, reset revocation & rate limits', async (t) => {
  if (!TEST_APP_URL || !TEST_MIGRATOR_URL) {
    if (REQUIRE_PG_TESTS) {
      assert.fail('REQUIRE_PG_TESTS=true but TEST_DATABASE_URL is not set.');
    }
    t.skip('TEST_DATABASE_URL not configured in this environment (runs in Docker/CI with real PostgreSQL 16).');
    return;
  }

  assertNotProductionDatabase(TEST_APP_URL);
  const config = loadBackendConfig({
    NODE_ENV: 'test',
    AUTH_ENABLED: 'true',
    REQUIRE_EMAIL_VERIFICATION: 'true',
    DATABASE_URL: TEST_APP_URL,
  });

  const pool = createDatabasePool(config, TEST_APP_URL);
  const repo = new PostgresAuthRepository(pool);
  const rateLimiter = new PostgresRateLimiter(pool);
  const mail = new InMemoryMailTransport();
  const auth = new AuthService({ repo, mail, config });

  const suffix = `${Date.now()}_${Math.floor(Math.random() * 10_000)}`;
  const emailA = `pg_student_a_${suffix}@example.test`;
  const emailB = `pg_student_b_${suffix}@example.test`;
  const bucketKey = `pg_test_rl_${suffix}`;

  try {
    // Register & verify studentA and studentB
    await auth.register({ email: emailA, password: 'PgStudentAPassword#2026', displayName: 'زهرا' });
    const verifyTokenA = mail.sent[0].text.match(/[?&]token=([A-Za-z0-9_-]{20,})/)?.[1] ?? '';
    assert.ok(verifyTokenA);
    await auth.verifyEmail(verifyTokenA);
    await assert.rejects(() => auth.verifyEmail(verifyTokenA), /invalid|expired/i);

    await auth.register({ email: emailB, password: 'PgStudentBPassword#2026', displayName: 'رضا' });
    const verifyTokenB = mail.sent[1].text.match(/[?&]token=([A-Za-z0-9_-]{20,})/)?.[1] ?? '';
    assert.ok(verifyTokenB);
    await auth.verifyEmail(verifyTokenB);

    // Login both users & update Persian profile
    const sessionA = await auth.login({
      email: emailA,
      password: 'PgStudentAPassword#2026',
      deviceLabel: 'Linux Browser',
      ipPrefix: '127.0.0.0/24',
    });
    const sessionB = await auth.login({
      email: emailB,
      password: 'PgStudentBPassword#2026',
      deviceLabel: 'Android Browser',
      ipPrefix: '127.0.0.0/24',
    });

    const updatedA = await auth.updateMe(sessionA.user.id, {
      displayName: 'زهرا — سازه و زلزله',
      activeFacultyId: 'fac07',
      preferredLang: 'fa',
    });
    assert.equal(updatedA.displayName, 'زهرا — سازه و زلزله');
    assert.equal(updatedA.activeFacultyId, 'fac07');

    // IDOR guard: studentB cannot revoke studentA's session
    await assert.rejects(
      () => auth.revokeOwnSession(sessionB.user.id, sessionA.session.id),
      /not found/i
    );
    assert.ok(await auth.resolveSession(sessionA.rawSessionToken));

    // Password reset revokes studentA's existing sessions
    await auth.requestPasswordReset(emailA);
    const resetTokenA = mail.sent[2].text.match(/[?&]token=([A-Za-z0-9_-]{20,})/)?.[1] ?? '';
    assert.ok(resetTokenA);
    await auth.resetPassword(resetTokenA, 'PgStudentANewPassword#2027');
    assert.equal(await auth.resolveSession(sessionA.rawSessionToken), null);

    // Multi-instance PostgreSQL rate_limit_buckets verification
    const hit1 = await rateLimiter.consume(bucketKey, 2, 60);
    const hit2 = await rateLimiter.consume(bucketKey, 2, 60);
    const hit3 = await rateLimiter.consume(bucketKey, 2, 60);
    assert.equal(hit1.allowed, true);
    assert.equal(hit2.allowed, true);
    assert.equal(hit3.allowed, false);
    assert.ok(hit3.retryAfterSec >= 1);
  } finally {
    await pool.query('DELETE FROM users WHERE email = ANY($1::text[])', [[emailA, emailB]]);
    await pool.query('DELETE FROM rate_limit_buckets WHERE bucket_key = $1', [bucketKey]);
    await pool.end();
  }
});

test('PostgreSQL 16 Integration (Phase 4): learning progress, study positions, visit-vs-completion & user isolation', async (t) => {
  if (!TEST_APP_URL || !TEST_MIGRATOR_URL) {
    if (REQUIRE_PG_TESTS) {
      assert.fail('REQUIRE_PG_TESTS=true but TEST_DATABASE_URL is not set.');
    }
    t.skip('TEST_DATABASE_URL not configured in this environment (runs in Docker/CI with real PostgreSQL 16).');
    return;
  }

  assertNotProductionDatabase(TEST_APP_URL);
  const config = loadBackendConfig({
    NODE_ENV: 'test',
    AUTH_ENABLED: 'true',
    REQUIRE_EMAIL_VERIFICATION: 'false',
    DATABASE_URL: TEST_APP_URL,
  });

  const pool = createDatabasePool(config, TEST_APP_URL);
  const authRepo = new PostgresAuthRepository(pool);
  const learningRepo = new PostgresLearningRepository(pool);
  const mail = new InMemoryMailTransport();
  const auth = new AuthService({ repo: authRepo, mail, config });

  const suffix = `${Date.now()}_${Math.floor(Math.random() * 10_000)}`;
  const emailA = `pg_p4_a_${suffix}@example.test`;
  const emailB = `pg_p4_b_${suffix}@example.test`;

  try {
    await auth.register({ email: emailA, password: 'PgPhase4PasswordA#1', displayName: 'مریم' });
    await auth.register({ email: emailB, password: 'PgPhase4PasswordB#1', displayName: 'سینا' });
    const loginA = await auth.login({
      email: emailA,
      password: 'PgPhase4PasswordA#1',
      deviceLabel: 'Test A',
      ipPrefix: '127.0.0.0/24',
    });
    const loginB = await auth.login({
      email: emailB,
      password: 'PgPhase4PasswordB#1',
      deviceLabel: 'Test B',
      ipPrefix: '127.0.0.0/24',
    });

    // Visiting part 3/6 updates study_positions ONLY (completedTotal stays 0)
    await learningRepo.upsertPosition(loginA.user.id, {
      contentId: 'f7_ch08',
      facultyId: 'fac07',
      sectionKey: 'reading_part_3',
      sectionIndex: 3,
      sectionTotal: 6,
      readerProgressPct: 50,
    });
    const afterVisit = await learningRepo.getDashboardSummary(loginA.user.id);
    assert.equal(afterVisit.resume?.contentId, 'f7_ch08');
    assert.equal(afterVisit.resume?.sectionIndex, 3);
    assert.equal(afterVisit.counts.completedTotal, 0);

    // Explicit completion increments completedTotal to 1 for A only; B remains isolated at 0
    await learningRepo.upsertProgress(loginA.user.id, {
      contentKind: 'lesson',
      contentId: 'f7_ch08',
      facultyId: 'fac07',
      status: 'completed',
    });
    const summaryA = await learningRepo.getDashboardSummary(loginA.user.id);
    const summaryB = await learningRepo.getDashboardSummary(loginB.user.id);
    assert.equal(summaryA.counts.completedTotal, 1);
    assert.deepEqual(summaryA.completedContentIds, ['f7_ch08']);
    assert.equal(summaryB.counts.completedTotal, 0);
    assert.equal(summaryB.resume, null);
  } finally {
    await pool.query('DELETE FROM users WHERE email = ANY($1::text[])', [[emailA, emailB]]);
    await pool.end();
  }
});

test('PostgreSQL 16 Integration (Phase 5): library Persian search, conflict copy, idempotent import & edit-preserving rollback', async (t) => {
  if (!TEST_APP_URL || !TEST_MIGRATOR_URL) {
    if (REQUIRE_PG_TESTS) {
      assert.fail('REQUIRE_PG_TESTS=true but TEST_DATABASE_URL is not set.');
    }
    t.skip('TEST_DATABASE_URL not configured in this environment (runs in Docker/CI with real PostgreSQL 16).');
    return;
  }

  assertNotProductionDatabase(TEST_APP_URL);
  const config = loadBackendConfig({
    NODE_ENV: 'test',
    AUTH_ENABLED: 'true',
    REQUIRE_EMAIL_VERIFICATION: 'false',
    DATABASE_URL: TEST_APP_URL,
  });

  const pool = createDatabasePool(config, TEST_APP_URL);
  const authRepo = new PostgresAuthRepository(pool);
  const libraryRepo = new PostgresLibraryRepository(pool);
  const importsRepo = new PostgresImportsRepository(pool);
  const mail = new InMemoryMailTransport();
  const auth = new AuthService({ repo: authRepo, mail, config });

  const suffix = `${Date.now()}_${Math.floor(Math.random() * 10_000)}`;
  const emailA = `pg_p5_a_${suffix}@example.test`;
  const emailB = `pg_p5_b_${suffix}@example.test`;

  try {
    await auth.register({ email: emailA, password: 'PgPhase5PasswordA#1', displayName: 'نگار' });
    await auth.register({ email: emailB, password: 'PgPhase5PasswordB#1', displayName: 'حامد' });
    const loginA = await auth.login({
      email: emailA,
      password: 'PgPhase5PasswordA#1',
      deviceLabel: 'Test P5 A',
      ipPrefix: '127.0.0.0/24',
    });
    const loginB = await auth.login({
      email: emailB,
      password: 'PgPhase5PasswordB#1',
      deviceLabel: 'Test P5 B',
      ipPrefix: '127.0.0.0/24',
    });

    const plan = parseAndNormalizeImportPayload({
      sourceKind: 'json_backup_v1',
      payload: {
        schemaVersion: 1,
        completedLessonIds: ['f7_ch08'],
        lessonBookmarks: ['f7_ch08'],
        lessonNotes: {
          f7_ch08: 'یادداشت فصل ۸ چوپرا — روش ریلی و تیر طره‌ای',
          f4_geom: 'قوس افقی استاندارد راهسازی',
        },
        chopraReadingParts: { '8': 3 },
        chopraExamScores: {
          chopra_ch08_quiz: { score: 8, total: 10, updatedAt: '2026-12-19T12:00:00.000Z' },
        },
      },
    });
    assert.equal(plan.valid, true);

    // 1. Transactional commit
    const first = await importsRepo.commitImport(loginA.user.id, plan, DEFAULT_IMPORT_CATEGORIES);
    assert.equal(first.summary.imported.progress, 1);
    assert.equal(first.summary.imported.bookmarks, 1);
    assert.equal(first.summary.imported.notes, 2);
    assert.equal(first.summary.imported.exams, 1);

    // 2. Idempotent re-import creates zero duplicates
    const second = await importsRepo.commitImport(loginA.user.id, plan, DEFAULT_IMPORT_CATEGORIES);
    assert.equal(second.summary.imported.progress, 0);
    assert.equal(second.summary.imported.bookmarks, 0);
    assert.equal(second.summary.imported.notes, 0);
    assert.equal(second.summary.imported.exams, 0);

    // 3. Persian-normalized search & two-user isolation
    const searchA = await libraryRepo.listLibraryItems(loginA.user.id, { q: 'تير 8' });
    assert.equal(searchA.items.length, 1);
    assert.equal(searchA.items[0].contentId, 'f7_ch08');
    const listB = await libraryRepo.listLibraryItems(loginB.user.id, {});
    assert.equal(listB.items.length, 0);

    // 4. Edit one imported note (version 1 -> 2), then create stale conflict copy, then rollback batch
    const updated = await libraryRepo.upsertNote(loginA.user.id, {
      contentId: 'f7_ch08',
      body: 'یادداشت ویرایش‌شده پس از انتقال در PostgreSQL',
      expectedVersion: 1,
    });
    assert.equal(updated.note.version, 2);
    assert.equal(updated.conflictCopy, null);

    const conflict = await libraryRepo.upsertNote(loginA.user.id, {
      contentId: 'f7_ch08',
      body: 'نسخه همزمان از دستگاه دوم',
      expectedVersion: 1,
    });
    assert.ok(conflict.conflictCopy);
    assert.equal(conflict.conflictCopy.conflictParentId, updated.note.id);

    // Rollback by user B denied (null); rollback by user A reverts untouched items while preserving edited f7_ch08 note
    assert.equal(await importsRepo.rollbackBatch(loginB.user.id, first.batch.id), null);
    const rb = await importsRepo.rollbackBatch(loginA.user.id, first.batch.id);
    assert.ok(rb);
    assert.equal(rb.status, 'rolled_back');
    assert.equal(rb.reverted.notes, 1); // f4_geom reverted; edited f7_ch08 preserved
    assert.ok(rb.preservedNewerEdits >= 1);
  } finally {
    await pool.query('DELETE FROM users WHERE email = ANY($1::text[])', [[emailA, emailB]]);
    await pool.end();
  }
});

test('PostgreSQL 16 Integration (Phase 6): sync op_id idempotency, monotonic resume guard, conflict copy, delete tombstones & isolation', async (t) => {
  if (!TEST_APP_URL || !TEST_MIGRATOR_URL) {
    if (REQUIRE_PG_TESTS) {
      assert.fail('REQUIRE_PG_TESTS=true but TEST_DATABASE_URL is not set.');
    }
    t.skip('TEST_DATABASE_URL not configured in this environment (runs in Docker/CI with real PostgreSQL 16).');
    return;
  }

  assertNotProductionDatabase(TEST_APP_URL);
  const config = loadBackendConfig({
    NODE_ENV: 'test',
    AUTH_ENABLED: 'true',
    REQUIRE_EMAIL_VERIFICATION: 'false',
    DATABASE_URL: TEST_APP_URL,
  });

  const pool = createDatabasePool(config, TEST_APP_URL);
  const authRepo = new PostgresAuthRepository(pool);
  const libraryRepo = new PostgresLibraryRepository(pool);
  const syncRepo = new PostgresSyncRepository(pool);
  const mail = new InMemoryMailTransport();
  const auth = new AuthService({ repo: authRepo, mail, config });

  const suffix = `${Date.now()}_${Math.floor(Math.random() * 10_000)}`;
  const emailA = `pg_p6_a_${suffix}@example.test`;
  const emailB = `pg_p6_b_${suffix}@example.test`;

  try {
    await auth.register({ email: emailA, password: 'PgPhase6PasswordA#1', displayName: 'دانیال' });
    await auth.register({ email: emailB, password: 'PgPhase6PasswordB#1', displayName: 'الهام' });
    const loginA = await auth.login({
      email: emailA,
      password: 'PgPhase6PasswordA#1',
      deviceLabel: 'Test P6 A',
      ipPrefix: '127.0.0.0/24',
    });
    const loginB = await auth.login({
      email: emailB,
      password: 'PgPhase6PasswordB#1',
      deviceLabel: 'Test P6 B',
      ipPrefix: '127.0.0.0/24',
    });

    // 1. op_id idempotency & cross-user rejection
    const noteOpId = crypto.randomUUID();
    const firstPush = await syncRepo.pushOperations(loginA.user.id, [
      {
        opId: noteOpId,
        entityType: 'lesson_note',
        opKind: 'upsert',
        clientUpdatedAt: new Date().toISOString(),
        payload: { contentId: 'f7_ch08', body: 'نسخه اول در PostgreSQL' },
      },
    ]);
    assert.equal(firstPush.results[0].status, 'applied');
    assert.equal(firstPush.results[0].duplicate, false);

    const dupPush = await syncRepo.pushOperations(loginA.user.id, [
      {
        opId: noteOpId,
        entityType: 'lesson_note',
        opKind: 'upsert',
        clientUpdatedAt: new Date().toISOString(),
        payload: { contentId: 'f7_ch08', body: 'نسخه اول در PostgreSQL' },
      },
    ]);
    assert.equal(dupPush.results[0].duplicate, true);
    assert.equal(dupPush.results[0].serverSeq, firstPush.results[0].serverSeq);

    const crossUserPush = await syncRepo.pushOperations(loginB.user.id, [
      {
        opId: noteOpId,
        entityType: 'lesson_note',
        opKind: 'upsert',
        clientUpdatedAt: new Date().toISOString(),
        payload: { contentId: 'f7_ch08', body: 'تلاش تکراری کاربر دیگر' },
      },
    ]);
    assert.equal(crossUserPush.results[0].status, 'rejected');

    // 2. Monotonic resume guard (newer section 5 must not be rewound to section 2)
    await syncRepo.pushOperations(loginA.user.id, [
      {
        opId: crypto.randomUUID(),
        entityType: 'study_position',
        opKind: 'upsert',
        clientUpdatedAt: new Date(Date.now() + 60_000).toISOString(),
        payload: {
          contentId: 'f7_ch08',
          facultyId: 'fac07',
          sectionKey: 'reading_part_5',
          sectionIndex: 5,
          sectionTotal: 6,
          readerProgressPct: 83,
          mediaPositionSec: 300,
          baseServerSeq: 0,
        },
      },
    ]);
    const staleRes = await syncRepo.pushOperations(loginA.user.id, [
      {
        opId: crypto.randomUUID(),
        entityType: 'study_position',
        opKind: 'upsert',
        clientUpdatedAt: new Date(Date.now() - 300_000).toISOString(),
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
    ]);
    assert.equal(staleRes.results[0].staleIgnored, true);
    assert.equal(staleRes.results[0].position?.sectionIndex, 5);

    // 3. Conflict preservation & tombstoned bookmark delete
    await libraryRepo.upsertBookmark(loginA.user.id, {
      contentKind: 'lesson',
      contentId: 'f4_geom',
      saved: true,
    });
    await libraryRepo.upsertNote(loginA.user.id, {
      contentId: 'f7_ch08',
      body: 'ویرایش دوم روی سرور',
      expectedVersion: 1,
    });
    const conflictAndDelete = await syncRepo.pushOperations(loginA.user.id, [
      {
        opId: crypto.randomUUID(),
        entityType: 'lesson_note',
        opKind: 'upsert',
        clientUpdatedAt: new Date().toISOString(),
        payload: {
          contentId: 'f7_ch08',
          body: 'ویرایش آفلاین متداخل',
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
    ]);
    assert.equal(conflictAndDelete.results[0].status, 'conflict');
    assert.ok(conflictAndDelete.results[0].conflictCopy);
    assert.equal(conflictAndDelete.results[1].bookmark?.isDeleted, true);

    const pullA = await syncRepo.pullSince(loginA.user.id, 0, 50);
    assert.ok(pullA.operations.length >= 4);
    const pullB = await syncRepo.pullSince(loginB.user.id, 0, 50);
    assert.equal(pullB.operations.length, 0);
  } finally {
    await pool.query('DELETE FROM users WHERE email = ANY($1::text[])', [[emailA, emailB]]);
    await pool.end();
  }
});

test('Phase 7 real PostgreSQL 16: Today Review queue, SM-2 flashcards, live vs imported exams & isolation', async (t) => {
  if (!TEST_APP_URL) {
    if (REQUIRE_PG_TESTS) {
      assert.fail('REQUIRE_PG_TESTS=true but TEST_DATABASE_URL is not set.');
    }
    t.skip('TEST_DATABASE_URL not configured in this environment (runs in Docker/CI with real PostgreSQL 16).');
    return;
  }

  assertNotProductionDatabase(TEST_APP_URL);
  const config = loadBackendConfig({
    NODE_ENV: 'test',
    AUTH_ENABLED: 'true',
    DATABASE_URL: TEST_APP_URL,
    REQUIRE_EMAIL_VERIFICATION: 'false',
    APP_URL: 'http://127.0.0.1:3000',
  });
  const pool = createDatabasePool(config, TEST_APP_URL);
  const authRepo = new PostgresAuthRepository(pool);
  const learningRepo = new PostgresLearningRepository(pool);
  const mail = new InMemoryMailTransport();
  const auth = new AuthService({ repo: authRepo, mail, config });

  const suffix = `${Date.now()}_${Math.floor(Math.random() * 10_000)}`;
  const emailA = `pg_p7_a_${suffix}@example.test`;
  const emailB = `pg_p7_b_${suffix}@example.test`;

  try {
    await auth.register({ email: emailA, password: 'PgPhase7PasswordA#1', displayName: 'پارسا' });
    await auth.register({ email: emailB, password: 'PgPhase7PasswordB#1', displayName: 'سارا' });
    const loginA = await auth.login({
      email: emailA,
      password: 'PgPhase7PasswordA#1',
      deviceLabel: 'Test P7 A',
      ipPrefix: '127.0.0.0/24',
    });
    const loginB = await auth.login({
      email: emailB,
      password: 'PgPhase7PasswordB#1',
      deviceLabel: 'Test P7 B',
      ipPrefix: '127.0.0.0/24',
    });

    const past = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
    await learningRepo.upsertFlashcardReview(loginA.user.id, {
      deckId: 'chopra_ch08',
      cardId: 'ch08_c1',
      rating: 'good',
      now: past,
    });
    await learningRepo.createExamAttempt(loginA.user.id, {
      examKind: 'chopra_quiz',
      examId: 'chopra_ch08_checkpoint',
      source: 'live_attempt',
      score: 2,
      total: 3,
      wrongQuestionIds: ['ch08_q2'],
    });
    await learningRepo.createExamAttempt(loginA.user.id, {
      examKind: 'chopra_quiz',
      examId: 'chopra_ch07_legacy',
      source: 'local_import',
      score: 4,
      total: 5,
      wrongQuestionIds: [],
      attemptedAt: past,
    });

    const queueA = await learningRepo.getTodayReviewQueue(loginA.user.id, 20);
    assert.equal(queueA.counts.dueFlashcards, 1);
    assert.equal(queueA.counts.wrongAnswers, 1);

    const attemptsA = await learningRepo.listExamAttempts(loginA.user.id, 30);
    assert.equal(attemptsA.filter((a) => a.source === 'live_attempt').length, 1);
    assert.equal(attemptsA.filter((a) => a.source === 'local_import').length, 1);

    // Rate due flashcard & retake cleanly -> clears Today's Review queue
    await learningRepo.upsertFlashcardReview(loginA.user.id, {
      deckId: 'chopra_ch08',
      cardId: 'ch08_c1',
      rating: 'good',
    });
    await learningRepo.createExamAttempt(loginA.user.id, {
      examKind: 'chopra_quiz',
      examId: 'chopra_ch08_checkpoint',
      source: 'live_attempt',
      score: 3,
      total: 3,
      wrongQuestionIds: [],
    });

    const queueAfterA = await learningRepo.getTodayReviewQueue(loginA.user.id, 20);
    assert.equal(queueAfterA.counts.totalDue, 0);

    // User B remains strictly isolated
    const queueB = await learningRepo.getTodayReviewQueue(loginB.user.id, 20);
    assert.equal(queueB.counts.totalDue, 0);
    const attemptsB = await learningRepo.listExamAttempts(loginB.user.id, 30);
    assert.equal(attemptsB.length, 0);
  } finally {
    await pool.query('DELETE FROM users WHERE email = ANY($1::text[])', [[emailA, emailB]]);
    await pool.end();
  }
});

test('Phase 8 real PostgreSQL 16: Frame 2D saved_projects CRUD, optimistic versioning, soft delete & isolation', async (t) => {
  if (!TEST_APP_URL) {
    if (REQUIRE_PG_TESTS) {
      assert.fail('REQUIRE_PG_TESTS=true but TEST_DATABASE_URL is not set.');
    }
    t.skip('TEST_DATABASE_URL not configured in this environment (runs in Docker/CI with real PostgreSQL 16).');
    return;
  }

  assertNotProductionDatabase(TEST_APP_URL);
  const config = loadBackendConfig({
    NODE_ENV: 'test',
    AUTH_ENABLED: 'true',
    DATABASE_URL: TEST_APP_URL,
    REQUIRE_EMAIL_VERIFICATION: 'false',
    APP_URL: 'http://127.0.0.1:3000',
  });
  const pool = createDatabasePool(config, TEST_APP_URL);
  const authRepo = new PostgresAuthRepository(pool);
  const projectsRepo = new PostgresProjectsRepository(pool);
  const mail = new InMemoryMailTransport();
  const auth = new AuthService({ repo: authRepo, mail, config });

  const suffix = `${Date.now()}_${Math.floor(Math.random() * 10_000)}`;
  const emailA = `pg_p8_a_${suffix}@example.test`;
  const emailB = `pg_p8_b_${suffix}@example.test`;

  try {
    await auth.register({ email: emailA, password: 'PgPhase8PasswordA#1', displayName: 'آرش' });
    await auth.register({ email: emailB, password: 'PgPhase8PasswordB#1', displayName: 'مریم' });
    const loginA = await auth.login({
      email: emailA,
      password: 'PgPhase8PasswordA#1',
      deviceLabel: 'Test P8 A',
      ipPrefix: '127.0.0.0/24',
    });
    const loginB = await auth.login({
      email: emailB,
      password: 'PgPhase8PasswordB#1',
      deviceLabel: 'Test P8 B',
      ipPrefix: '127.0.0.0/24',
    });

    const payload = {
      model: {
        id: 'pg_frame_1',
        titleFa: 'قاب تستی پستگرس',
        titleEn: 'PG Test Frame',
        descFa: 'ذخیره در PostgreSQL 16',
        descEn: 'Persisted in PostgreSQL 16',
        analysisMode: 'first_order',
        nodes: [
          { id: 'N1', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
          { id: 'N2', label: 'B', x: 5, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: -30, mz_kNm: 0 },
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
            A_cm2: 39.1,
            I_cm4: 3890,
            wGrav_kNm: 12,
            pGrav_kN: 0,
            pRatio: 0.5,
          },
        ],
      },
    };
    const sizeBytes = Buffer.byteLength(JSON.stringify(payload), 'utf8');

    const created = await projectsRepo.createProject(loginA.user.id, {
      projectKind: 'frame2d',
      title: 'تیر دوسر ساده پستگرس',
      schemaVersion: 1,
      sizeBytes,
      payload,
    });
    assert.equal(created.version, 1);
    assert.equal(created.summary.nodeCount, 2);
    assert.equal(created.summary.memberCount, 1);

    // Owner update v1 -> v2
    const updated = await projectsRepo.updateProject(loginA.user.id, created.id, {
      title: 'تیر دوسر ساده ویرایش‌شده',
      schemaVersion: 1,
      sizeBytes,
      payload,
      expectedVersion: 1,
    });
    assert.equal(updated.status, 'updated');
    if (updated.status === 'updated') {
      assert.equal(updated.project.version, 2);
    }

    // Stale expectedVersion = 1 returns conflict
    const conflict = await projectsRepo.updateProject(loginA.user.id, created.id, {
      title: 'نسخه قدیمی',
      schemaVersion: 1,
      sizeBytes,
      payload,
      expectedVersion: 1,
    });
    assert.equal(conflict.status, 'conflict');

    // User B cannot see, fetch, update, or delete User A's project
    assert.equal((await projectsRepo.listProjects(loginB.user.id, { projectKind: 'frame2d' })).length, 0);
    assert.equal(await projectsRepo.getProjectById(loginB.user.id, created.id), null);
    assert.equal(await projectsRepo.deleteProject(loginB.user.id, created.id), false);

    // Owner soft delete removes from active list
    assert.equal(await projectsRepo.deleteProject(loginA.user.id, created.id), true);
    assert.equal((await projectsRepo.listProjects(loginA.user.id, { projectKind: 'frame2d' })).length, 0);
  } finally {
    await pool.query('DELETE FROM users WHERE email = ANY($1::text[])', [[emailA, emailB]]);
    await pool.end();
  }
});

test('Phase 9 real PostgreSQL 16: secret-free portable export, cascading deletion & deleted_account_tombstones', async (t) => {
  if (!TEST_APP_URL) {
    if (REQUIRE_PG_TESTS) {
      assert.fail('REQUIRE_PG_TESTS=true but TEST_DATABASE_URL is not set.');
    }
    t.skip('TEST_DATABASE_URL not configured in this environment (runs in Docker/CI with real PostgreSQL 16).');
    return;
  }

  assertNotProductionDatabase(TEST_APP_URL);
  const dbUrl = TEST_APP_URL;

  const { Pool } = await import('pg');
  const { PostgresAuthRepository } = await import('../modules/auth/postgres_repo.ts');
  const { AuthService, normalizeEmail } = await import('../modules/auth/service.ts');
  const { sha256Buffer } = await import('../modules/auth/crypto.ts');
  const { InMemoryMailTransport } = await import('../infra/mail/transport.ts');
  const { PostgresLearningRepository } = await import('../modules/learning/postgres_repo.ts');
  const { PostgresLibraryRepository } = await import('../modules/library/postgres_repo.ts');
  const { PostgresProjectsRepository } = await import('../modules/projects/postgres_repo.ts');
  const { PostgresPrivacyRepository } = await import('../modules/privacy/postgres_repo.ts');
  const { scanExportForSecretLeaks } = await import('../modules/privacy/secret_scan.ts');

  const pool = new Pool({ connectionString: dbUrl, max: 4 });
  const authRepo = new PostgresAuthRepository(pool);
  const learningRepo = new PostgresLearningRepository(pool);
  const libraryRepo = new PostgresLibraryRepository(pool);
  const projectsRepo = new PostgresProjectsRepository(pool);
  const privacyRepo = new PostgresPrivacyRepository(pool);
  const auth = new AuthService({
    repo: authRepo,
    mail: new InMemoryMailTransport(),
    config: { NODE_ENV: 'test', APP_URL: 'http://127.0.0.1:3000', REQUIRE_EMAIL_VERIFICATION: false },
  });

  const suffix = `${Date.now()}_${Math.floor(Math.random() * 10_000)}`;
  const email = `pg_p9_${suffix}@example.test`;
  let userIdHash: Buffer | null = null;

  try {
    await auth.register({ email, password: 'PgPhase9Password#1', displayName: 'نگار' });
    const login = await auth.login({
      email,
      password: 'PgPhase9Password#1',
      deviceLabel: 'PG Phase 9 Device',
      ipPrefix: '127.0.0.0/24',
    });
    const uid = login.user.id;
    userIdHash = sha256Buffer(uid);
    const emailHash = sha256Buffer(normalizeEmail(email));

    await learningRepo.upsertProgress(uid, {
      contentKind: 'lesson',
      contentId: 'f7_ch08',
      facultyId: 'fac07',
      status: 'completed',
    });
    await libraryRepo.upsertNote(uid, {
      contentId: 'f7_ch08',
      body: 'یادداشت فارسی جهت آزمایش خروجی و حذف حساب در PostgreSQL 16',
    });
    const samplePayload = {
      model: {
        id: 'pg_p9_frame',
        titleFa: 'قاب فاز ۹',
        titleEn: 'Phase 9 Frame',
        descFa: 'تست',
        descEn: 'Test',
        analysisMode: 'first_order',
        nodes: [
          { id: 'N1', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
          { id: 'N2', label: 'B', x: 4, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: -10, mz_kNm: 0 },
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
            wGrav_kNm: 5,
            pGrav_kN: 0,
            pRatio: 0.5,
          },
        ],
      },
    };
    await projectsRepo.createProject(uid, {
      projectKind: 'frame2d',
      title: 'قاب آزمون فاز ۹',
      schemaVersion: 1,
      sizeBytes: Buffer.byteLength(JSON.stringify(samplePayload), 'utf8'),
      payload: samplePayload,
    });

    const doc = await privacyRepo.buildUserExport(uid);
    assert.ok(doc);
    assert.equal(doc.counts.completedLessons, 1);
    assert.equal(doc.counts.notes, 1);
    assert.equal(doc.counts.savedProjects, 1);
    assert.deepEqual(scanExportForSecretLeaks(doc, '$', [login.user.passwordHash]), []);

    const del = await privacyRepo.deleteAccountAndRecordTombstone({
      userId: uid,
      normalizedEmail: normalizeEmail(email),
      userIdHash,
      emailHash,
    });
    assert.equal(del.deleted, true);
    assert.equal(del.tombstoneRecorded, true);

    assert.equal(await authRepo.findUserById(uid), null);
    assert.equal((await authRepo.listActiveSessionsForUser(uid)).length, 0);
    assert.equal((await libraryRepo.listActiveNotes(uid)).length, 0);
    assert.equal((await projectsRepo.listProjects(uid)).length, 0);
    const tombstone = await privacyRepo.findTombstoneByUserIdHash(userIdHash);
    assert.ok(tombstone);
    assert.equal(tombstone.emailHashHex, emailHash.toString('hex'));
  } finally {
    await pool.query('DELETE FROM users WHERE email = $1', [email]);
    if (userIdHash) {
      await pool.query('DELETE FROM deleted_account_tombstones WHERE user_id_hash = $1', [userIdHash]);
    }
    await pool.end();
  }
});

test('Phase 10 real PostgreSQL 16: encrypted tombstone ledger merges and purges resurrected deleted accounts after restore', async (t) => {
  if (!TEST_APP_URL) {
    if (REQUIRE_PG_TESTS) {
      assert.fail('REQUIRE_PG_TESTS=true but TEST_DATABASE_URL is not set.');
    }
    t.skip('TEST_DATABASE_URL not configured in this environment (runs in Docker/CI with real PostgreSQL 16).');
    return;
  }

  assertNotProductionDatabase(TEST_APP_URL);
  const {
    decryptAndParseTombstoneLedger,
    enforceTombstonesAfterRestorePg,
    normalizeEmailForTombstone,
    serializeAndEncryptTombstoneLedger,
    sha256HexUtf8,
  } = await import('../backup/tombstone_guard.ts');

  const config = loadBackendConfig({
    NODE_ENV: 'test',
    AUTH_ENABLED: 'true',
    DATABASE_URL: TEST_APP_URL,
    REQUIRE_EMAIL_VERIFICATION: 'false',
    APP_URL: 'http://127.0.0.1:3000',
  });
  const pool = createDatabasePool(config, TEST_APP_URL);
  const authRepo = new PostgresAuthRepository(pool);
  const libraryRepo = new PostgresLibraryRepository(pool);
  const mail = new InMemoryMailTransport();
  const auth = new AuthService({ repo: authRepo, mail, config });

  const suffix = `${Date.now()}_${Math.floor(Math.random() * 10_000)}`;
  const activeEmail = `pg_p10_active_${suffix}@example.test`;
  const resurrectedEmail = `pg_p10_resurrect_${suffix}@example.test`;
  let tombstoneUidHash: Buffer | null = null;

  try {
    await auth.register({ email: activeEmail, password: 'PgPhase10Active#1', displayName: 'فعال فاز ۱۰' });
    await auth.register({ email: resurrectedEmail, password: 'PgPhase10Deleted#1', displayName: 'حذف‌شده فاز ۱۰' });

    const activeUser = await authRepo.findUserByEmail(activeEmail);
    const resurrectedUser = await authRepo.findUserByEmail(resurrectedEmail);
    assert.ok(activeUser && resurrectedUser);

    await libraryRepo.upsertNote(activeUser.id, {
      contentId: 'f7_ch08',
      body: 'یادداشت فارسی محفوظ پس از اجرای نگهبان ضدباززایی',
    });
    await libraryRepo.upsertNote(resurrectedUser.id, {
      contentId: 'f1_l01',
      body: 'یادداشت حسابی که باید با سنگ‌قبر پاک شود',
    });

    // Encrypt an off-host tombstone ledger recorded AFTER the simulated backup timestamp
    const key = crypto.randomBytes(32).toString('hex');
    const uidHex = sha256HexUtf8(resurrectedUser.id);
    const emailHex = sha256HexUtf8(normalizeEmailForTombstone(resurrectedEmail));
    tombstoneUidHash = Buffer.from(uidHex, 'hex');

    const packed = serializeAndEncryptTombstoneLedger(
      [
        {
          userIdHashHex: uidHex,
          emailHashHex: emailHex,
          deletedAt: new Date(Date.now() + 60_000).toISOString(),
        },
      ],
      key
    );
    const ledger = decryptAndParseTombstoneLedger(packed.archive, key, packed.manifest);

    // Enforce tombstone ledger against the restored database
    const enforcement = await enforceTombstonesAfterRestorePg(pool, ledger);
    assert.equal(enforcement.resurrectedUserIdsPurged.includes(resurrectedUser.id), true);
    assert.equal(enforcement.resurrectedUserIdsPurged.includes(activeUser.id), false);

    // Resurrected user and all its notes are gone; active user and Persian note survive intact
    assert.equal(await authRepo.findUserById(resurrectedUser.id), null);
    assert.equal((await libraryRepo.listActiveNotes(resurrectedUser.id)).length, 0);
    assert.ok(await authRepo.findUserById(activeUser.id));
    const activeNotes = await libraryRepo.listActiveNotes(activeUser.id);
    assert.equal(activeNotes.length, 1);
    assert.equal(activeNotes[0].body, 'یادداشت فارسی محفوظ پس از اجرای نگهبان ضدباززایی');
  } finally {
    await pool.query('DELETE FROM users WHERE email = ANY($1::text[])', [[activeEmail, resurrectedEmail]]);
    if (tombstoneUidHash) {
      await pool.query('DELETE FROM deleted_account_tombstones WHERE user_id_hash = $1', [tombstoneUidHash]);
    }
    await pool.end();
  }
});

test('Phase 11 real PostgreSQL 16: EXPLAIN ANALYZE verifies all 10 composite indexes exist and back hot dashboard/sync queries', async (t) => {
  if (!TEST_APP_URL) {
    if (REQUIRE_PG_TESTS) {
      assert.fail('REQUIRE_PG_TESTS=true but TEST_DATABASE_URL is not set.');
    }
    t.skip('TEST_DATABASE_URL not configured in this environment (runs in Docker/CI with real PostgreSQL 16).');
    return;
  }

  assertNotProductionDatabase(TEST_APP_URL);
  const { runPostgresExplainAudit } = await import('../readiness/load_and_explain.ts');
  const report = await runPostgresExplainAudit(TEST_APP_URL);
  assert.deepEqual(report.missingIndexes, []);
  assert.equal(report.queries.length, 7);
  for (const q of report.queries) {
    assert.equal(q.usesIndexScan, true, `Query ${q.name} did not use an index scan`);
    assert.ok(q.executionTimeMs < 100, `Query ${q.name} exceeded 100ms (${q.executionTimeMs}ms)`);
  }
  assert.equal(report.allPassed, true);
});


