import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { loadBackendConfig } from '../config/env.ts';
import { InMemoryMailTransport } from '../infra/mail/transport.ts';
import { PostgresAuthRepository, PostgresRateLimiter } from '../modules/auth/postgres_repo.ts';
import { AuthService } from '../modules/auth/service.ts';
import { PostgresLearningRepository } from '../modules/learning/postgres_repo.ts';
import { PostgresLibraryRepository } from '../modules/library/postgres_repo.ts';
import { PostgresImportsRepository } from '../modules/imports/postgres_repo.ts';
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
