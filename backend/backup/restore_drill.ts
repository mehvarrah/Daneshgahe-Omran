import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Pool } from 'pg';
import { runMigrations } from '../db/migrator.ts';
import { PostgresLearningRepository } from '../modules/learning/postgres_repo.ts';
import { PostgresLibraryRepository } from '../modules/library/postgres_repo.ts';
import { PostgresPrivacyRepository } from '../modules/privacy/postgres_repo.ts';
import { PostgresProjectsRepository } from '../modules/projects/postgres_repo.ts';
import { runEncryptedPgBackup } from './pg_backup.ts';
import { runEncryptedPgRestore } from './pg_restore.ts';
import {
  exportTombstoneEntriesFromPg,
  normalizeEmailForTombstone,
  serializeAndEncryptTombstoneLedger,
  sha256HexUtf8,
  TOMBSTONE_LEDGER_ARCHIVE_NAME,
  TOMBSTONE_LEDGER_MANIFEST_NAME,
} from './tombstone_guard.ts';

export interface RestoreDrillReport {
  passed: boolean;
  executedAt: string;
  activeStudentVerified: {
    email: string;
    persianDisplayNameIntact: boolean;
    persianNoteUtf8Intact: boolean;
    completedLessonsCount: number;
    bookmarksCount: number;
    savedProjectsCount: number;
    frame2dTitleIntact: boolean;
    examAttemptsCount: number;
  };
  deletedStudentAntiResurrectionVerified: {
    deletedUserPurgedFromUsers: boolean;
    deletedUserProjectsPurged: boolean;
    deletedUserNotesPurged: boolean;
    tombstonePresentInRestoredDb: boolean;
    purgedCount: number;
  };
  durationsMs: {
    seedMs: number;
    backupMs: number;
    deleteAndLedgerMs: number;
    restoreMs: number;
    tombstoneEnforceMs: number;
    verifyMs: number;
    totalMs: number;
  };
}

const SYNTHETIC_PERSIAN_DISPLAY_NAME = 'سارا مهندس سازه (آزمون بازیابی)';
const SYNTHETIC_PERSIAN_NOTE =
  'یادداشت آزمایشی UTF-8 فاز ۱۰: تحلیل قاب دو‌بعدی و طیف پاسخ چوپرا — فصل ۸ (تأیید یکپارچگی پس از بازیابی).';
const SYNTHETIC_PROJECT_TITLE = 'قاب آزمایشی بازیابی فاز ۱۰';

function buildMinimalFrame2DPayload(): Record<string, unknown> {
  return {
    model: {
      id: 'drill_p10_frame',
      titleFa: SYNTHETIC_PROJECT_TITLE,
      titleEn: 'Phase 10 Restore Drill Frame',
      descFa: 'مدل مصنوعی آزمون بازیابی فاز ۱۰',
      descEn: 'Synthetic model for Phase 10 restore drill',
      analysisMode: 'first_order',
      nodes: [
        { id: 'N1', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        { id: 'N2', label: 'B', x: 0, y: 4, support: 'free', fx_kN: 25, fy_kN: 0, mz_kNm: 0 },
        { id: 'N3', label: 'C', x: 6, y: 4, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        { id: 'N4', label: 'D', x: 6, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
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
          A_cm2: 40,
          I_cm4: 4000,
          wGrav_kNm: 0,
          pGrav_kN: 0,
          pRatio: 0.5,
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
          A_cm2: 40,
          I_cm4: 4000,
          wGrav_kNm: 8,
          pGrav_kN: 0,
          pRatio: 0.5,
        },
        {
          id: 'M3',
          label: 'C2',
          startId: 'N3',
          endId: 'N4',
          kind: 'frame',
          releaseStart: false,
          releaseEnd: false,
          E_GPa: 200,
          A_cm2: 40,
          I_cm4: 4000,
          wGrav_kNm: 0,
          pGrav_kN: 0,
          pRatio: 0.5,
        },
      ],
    },
  };
}

export async function runRealPostgresRestoreDrill(options: {
  sourceDatabaseUrl: string;
  blankTargetDatabaseUrl: string;
  encryptionKey?: string;
}): Promise<RestoreDrillReport> {
  const startedAt = Date.now();
  const encryptionKey = options.encryptionKey ?? crypto.randomBytes(32).toString('hex');
  const tempBackupDir = await fs.mkdtemp(path.join(os.tmpdir(), 'omran-restore-drill-'));

  const sourcePool = new Pool({ connectionString: options.sourceDatabaseUrl, max: 4 });
  const targetPool = new Pool({ connectionString: options.blankTargetDatabaseUrl, max: 4 });

  try {
    // Ensure source DB has latest schema
    const seedStart = Date.now();
    await runMigrations(sourcePool, path.resolve('backend/db/migrations'));

    const learningRepo = new PostgresLearningRepository(sourcePool);
    const libraryRepo = new PostgresLibraryRepository(sourcePool);
    const projectsRepo = new PostgresProjectsRepository(sourcePool);
    const privacyRepo = new PostgresPrivacyRepository(sourcePool);

    const suffix = crypto.randomBytes(4).toString('hex');
    const activeEmail = `drill-active-${suffix}@omran.test`;
    const deletedEmail = `drill-deleted-${suffix}@omran.test`;

    // 1. Seed synthetic active student + synthetic student who will delete account AFTER backup B0
    const activeUserRes = await sourcePool.query<{ id: string }>(
      `INSERT INTO users (email, password_hash, role, status)
       VALUES ($1, '$argon2id$v=19$m=65536,t=3,p=1$synthetic$hashnotreal', 'student', 'active')
       RETURNING id`,
      [activeEmail]
    );
    const activeUserId = String(activeUserRes.rows[0].id);

    await sourcePool.query(
      `INSERT INTO user_profiles (user_id, display_name, preferred_lang, preferred_theme, active_faculty_id)
       VALUES ($1, $2, 'fa', 'sepia', 'fac07')`,
      [activeUserId, SYNTHETIC_PERSIAN_DISPLAY_NAME]
    );

    await learningRepo.upsertProgress(activeUserId, {
      contentKind: 'lesson',
      contentId: 'f7_ch08',
      facultyId: 'fac07',
      status: 'completed',
      completionSource: 'explicit_user',
    });
    await learningRepo.upsertPosition(activeUserId, {
      contentId: 'f7_ch08',
      facultyId: 'fac07',
      sectionKey: '§8.3',
      sectionIndex: 3,
      sectionTotal: 6,
      readerProgressPct: 62,
      mediaPositionSec: 415,
    });
    await libraryRepo.upsertBookmark(activeUserId, {
      contentKind: 'lesson',
      contentId: 'f7_ch08',
      anchorId: 'eq-8-3',
      label: 'معادله طیف پاسخ الاستیک',
      saved: true,
    });
    await libraryRepo.upsertNote(activeUserId, {
      contentId: 'f7_ch08',
      body: SYNTHETIC_PERSIAN_NOTE,
    });
    await learningRepo.createExamAttempt(activeUserId, {
      examKind: 'chopra_quiz',
      examId: 'f7_ch08_cp1',
      source: 'live_attempt',
      score: 4,
      total: 5,
      wrongQuestionIds: ['q3'],
    });
    await projectsRepo.createProject(activeUserId, {
      projectKind: 'frame2d',
      title: SYNTHETIC_PROJECT_TITLE,
      schemaVersion: 1,
      sizeBytes: Buffer.byteLength(JSON.stringify(buildMinimalFrame2DPayload()), 'utf8'),
      payload: buildMinimalFrame2DPayload(),
    });

    // Seed synthetic user who exists at T0 when backup B0 runs
    const deletedUserRes = await sourcePool.query<{ id: string }>(
      `INSERT INTO users (email, password_hash, role, status)
       VALUES ($1, '$argon2id$v=19$m=65536,t=3,p=1$synthetic$hashnotreal2', 'student', 'active')
       RETURNING id`,
      [deletedEmail]
    );
    const deletedUserId = String(deletedUserRes.rows[0].id);
    await libraryRepo.upsertNote(deletedUserId, {
      contentId: 'f1_l01',
      body: 'یادداشت حسابی که بعد از بکاپ T0 حذف می‌شود',
    });
    await projectsRepo.createProject(deletedUserId, {
      projectKind: 'frame2d',
      title: 'پروژه حساب حذف‌شده',
      schemaVersion: 1,
      sizeBytes: Buffer.byteLength(JSON.stringify(buildMinimalFrame2DPayload()), 'utf8'),
      payload: buildMinimalFrame2DPayload(),
    });
    const seedMs = Date.now() - seedStart;

    // 2. Take real encrypted backup B0 at T0 (contains BOTH active & soon-to-be-deleted user)
    const backupReport = await runEncryptedPgBackup({
      databaseUrl: options.sourceDatabaseUrl,
      encryptionKey,
      backupDir: tempBackupDir,
    });

    // 3. At T1 (AFTER backup B0!), delete deletedUser permanently & update off-host Tombstone Ledger
    const delStart = Date.now();
    const userIdHash = Buffer.from(sha256HexUtf8(deletedUserId), 'hex');
    const emailHash = Buffer.from(sha256HexUtf8(normalizeEmailForTombstone(deletedEmail)), 'hex');
    const delResult = await privacyRepo.deleteAccountAndRecordTombstone({
      userId: deletedUserId,
      normalizedEmail: normalizeEmailForTombstone(deletedEmail),
      userIdHash,
      emailHash,
    });
    if (!delResult.deleted || !delResult.tombstoneRecorded) {
      throw new Error('Failed to delete synthetic user and record tombstone at T1');
    }

    const postDeleteTombstones = await exportTombstoneEntriesFromPg(sourcePool);
    const t1LedgerPack = serializeAndEncryptTombstoneLedger(postDeleteTombstones, encryptionKey);
    const t1LedgerArchivePath = path.join(tempBackupDir, `t1-${TOMBSTONE_LEDGER_ARCHIVE_NAME}`);
    const t1LedgerManifestPath = path.join(tempBackupDir, `t1-${TOMBSTONE_LEDGER_MANIFEST_NAME}`);
    await fs.writeFile(t1LedgerArchivePath, t1LedgerPack.archive, { mode: 0o600 });
    await fs.writeFile(t1LedgerManifestPath, JSON.stringify(t1LedgerPack.manifest, null, 2), { mode: 0o600 });
    const deleteAndLedgerMs = Date.now() - delStart;

    // 4. Restore OLDER backup B0 onto the BLANK target database + enforce T1 Tombstone Ledger
    const restoreReport = await runEncryptedPgRestore({
      targetDatabaseUrl: options.blankTargetDatabaseUrl,
      archivePath: backupReport.archivePath,
      manifestPath: backupReport.manifestPath,
      encryptionKey,
      tombstoneLedgerArchivePath: t1LedgerArchivePath,
      tombstoneLedgerManifestPath: t1LedgerManifestPath,
      allowNonEmptyTarget: false,
    });

    // 5. Verify restored DB ownership, Persian UTF-8 fidelity, projects, and anti-resurrection
    const verifyStart = Date.now();
    const targetPrivacyRepo = new PostgresPrivacyRepository(targetPool);
    const restoredActiveExport = await targetPrivacyRepo.buildUserExport(activeUserId);
    if (!restoredActiveExport) {
      throw new Error('Active synthetic student missing from restored database');
    }

    const persianDisplayNameIntact =
      restoredActiveExport.profile.displayName === SYNTHETIC_PERSIAN_DISPLAY_NAME;
    const persianNoteUtf8Intact = restoredActiveExport.notes.some(
      (n) => n.contentId === 'f7_ch08' && n.body === SYNTHETIC_PERSIAN_NOTE
    );
    const frame2dTitleIntact = restoredActiveExport.savedProjects.some(
      (p) => p.projectKind === 'frame2d' && p.title === SYNTHETIC_PROJECT_TITLE
    );

    const deletedUserCheck = await targetPool.query<{ c: string }>(
      `SELECT COUNT(*)::text AS c FROM users WHERE id = $1 OR email = $2`,
      [deletedUserId, deletedEmail]
    );
    const deletedProjectsCheck = await targetPool.query<{ c: string }>(
      `SELECT COUNT(*)::text AS c FROM saved_projects WHERE user_id = $1`,
      [deletedUserId]
    );
    const deletedNotesCheck = await targetPool.query<{ c: string }>(
      `SELECT COUNT(*)::text AS c FROM lesson_notes WHERE user_id = $1`,
      [deletedUserId]
    );
    const tombstoneInRestored = await targetPrivacyRepo.findTombstoneByUserIdHash(userIdHash);

    const deletedUserPurgedFromUsers = Number.parseInt(deletedUserCheck.rows[0].c, 10) === 0;
    const deletedUserProjectsPurged = Number.parseInt(deletedProjectsCheck.rows[0].c, 10) === 0;
    const deletedUserNotesPurged = Number.parseInt(deletedNotesCheck.rows[0].c, 10) === 0;
    const tombstonePresentInRestoredDb = tombstoneInRestored !== null;

    const passed =
      persianDisplayNameIntact &&
      persianNoteUtf8Intact &&
      restoredActiveExport.counts.completedLessons === 1 &&
      restoredActiveExport.counts.bookmarks === 1 &&
      restoredActiveExport.counts.savedProjects === 1 &&
      frame2dTitleIntact &&
      restoredActiveExport.counts.examAttempts === 1 &&
      deletedUserPurgedFromUsers &&
      deletedUserProjectsPurged &&
      deletedUserNotesPurged &&
      tombstonePresentInRestoredDb &&
      restoreReport.tombstoneEnforcement.resurrectedUserIdsPurged.includes(deletedUserId);

    const verifyMs = Date.now() - verifyStart;

    const report: RestoreDrillReport = {
      passed,
      executedAt: new Date().toISOString(),
      activeStudentVerified: {
        email: activeEmail,
        persianDisplayNameIntact,
        persianNoteUtf8Intact,
        completedLessonsCount: restoredActiveExport.counts.completedLessons,
        bookmarksCount: restoredActiveExport.counts.bookmarks,
        savedProjectsCount: restoredActiveExport.counts.savedProjects,
        frame2dTitleIntact,
        examAttemptsCount: restoredActiveExport.counts.examAttempts,
      },
      deletedStudentAntiResurrectionVerified: {
        deletedUserPurgedFromUsers,
        deletedUserProjectsPurged,
        deletedUserNotesPurged,
        tombstonePresentInRestoredDb,
        purgedCount: restoreReport.tombstoneEnforcement.resurrectedUserIdsPurged.length,
      },
      durationsMs: {
        seedMs,
        backupMs: backupReport.durationsMs.totalMs,
        deleteAndLedgerMs,
        restoreMs: restoreReport.durationsMs.pgRestoreMs,
        tombstoneEnforceMs: restoreReport.durationsMs.tombstoneEnforceMs,
        verifyMs,
        totalMs: Date.now() - startedAt,
      },
    };

    if (!passed) {
      throw new Error(`Restore drill verification FAILED: ${JSON.stringify(report)}`);
    }

    return report;
  } finally {
    await sourcePool.end();
    await targetPool.end();
    await fs.rm(tempBackupDir, { recursive: true, force: true });
  }
}

async function runCli(): Promise<void> {
  const sourceDatabaseUrl =
    process.env.DRILL_SOURCE_DATABASE_URL ||
    process.env.TEST_DATABASE_MIGRATOR_URL ||
    process.env.DATABASE_MIGRATOR_URL;
  const blankTargetDatabaseUrl = process.env.DRILL_BLANK_TARGET_DATABASE_URL;

  if (!sourceDatabaseUrl || !blankTargetDatabaseUrl) {
    throw new Error(
      'DRILL_SOURCE_DATABASE_URL and DRILL_BLANK_TARGET_DATABASE_URL are required to run the real PostgreSQL restore drill.'
    );
  }
  if (sourceDatabaseUrl === blankTargetDatabaseUrl) {
    throw new Error('DRILL_BLANK_TARGET_DATABASE_URL must be a separate blank database, not the source database.');
  }

  const report = await runRealPostgresRestoreDrill({
    sourceDatabaseUrl,
    blankTargetDatabaseUrl,
    encryptionKey: process.env.BACKUP_ENCRYPTION_KEY || undefined,
  });
  console.log(JSON.stringify(report, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  void runCli();
}
