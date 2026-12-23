import type { Pool } from 'pg';
import { withTransaction } from '../../db/pool.ts';
import {
  DATA_RETENTION_POLICY,
  type AccountExportDocument,
  type DeleteAccountResult,
  type DeletedAccountTombstone,
  type PrivacyRepository,
} from './types.ts';

/**
 * Production PostgreSQL 16 PrivacyRepository.
 * Uses strictly allowlisted SELECT columns (never password_hash, token_hash, sessions, or ip_prefix)
 * and atomic transactional deletion + deleted_account_tombstones insertion.
 */
export class PostgresPrivacyRepository implements PrivacyRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async buildUserExport(userId: string): Promise<AccountExportDocument | null> {
    const userRes = await this.pool.query(
      `SELECT id, email, email_verified_at, role, status, created_at, updated_at
       FROM users
       WHERE id = $1 AND status = 'active'
       LIMIT 1`,
      [userId]
    );
    const userRow = userRes.rows[0];
    if (!userRow) return null;

    const [
      profileRes,
      progressRes,
      positionsRes,
      bookmarksRes,
      notesRes,
      flashcardsRes,
      examsRes,
      projectsRes,
    ] = await Promise.all([
      this.pool.query(
        `SELECT display_name, avatar_url, preferred_lang, preferred_theme, active_faculty_id, updated_at
         FROM user_profiles
         WHERE user_id = $1
         LIMIT 1`,
        [userId]
      ),
      this.pool.query(
        `SELECT content_kind, content_id, faculty_id, status, completion_source, completed_at, updated_at
         FROM lesson_progress
         WHERE user_id = $1
         ORDER BY updated_at DESC`,
        [userId]
      ),
      this.pool.query(
        `SELECT content_id, faculty_id, section_key, section_index, section_total,
                reader_progress_pct, media_position_sec, last_studied_at
         FROM study_positions
         WHERE user_id = $1
         ORDER BY last_studied_at DESC`,
        [userId]
      ),
      this.pool.query(
        `SELECT content_kind, content_id, anchor_id, label, updated_at
         FROM lesson_bookmarks
         WHERE user_id = $1 AND is_deleted = FALSE
         ORDER BY updated_at DESC`,
        [userId]
      ),
      this.pool.query(
        `SELECT content_id, body, conflict_parent_id, version, updated_at
         FROM lesson_notes
         WHERE user_id = $1 AND is_deleted = FALSE
         ORDER BY updated_at DESC`,
        [userId]
      ),
      this.pool.query(
        `SELECT deck_id, card_id, ease_factor, interval_days, repetitions, lapses, next_review_at, last_reviewed_at
         FROM flashcard_reviews
         WHERE user_id = $1
         ORDER BY next_review_at ASC`,
        [userId]
      ),
      this.pool.query(
        `SELECT exam_kind, exam_id, source, score, total, wrong_question_ids, attempted_at
         FROM exam_attempts
         WHERE user_id = $1
         ORDER BY attempted_at DESC`,
        [userId]
      ),
      this.pool.query(
        `SELECT id, project_kind, title, schema_version, size_bytes, version, updated_at, payload_json
         FROM saved_projects
         WHERE user_id = $1 AND is_deleted = FALSE
         ORDER BY updated_at DESC`,
        [userId]
      ),
    ]);

    const profileRow = profileRes.rows[0];
    const progress = progressRes.rows.map((r) => ({
      contentKind: r.content_kind as 'lesson' | 'chapter' | 'module' | 'eng_studio',
      contentId: String(r.content_id),
      facultyId: String(r.faculty_id),
      status: r.status as 'not_started' | 'in_progress' | 'completed',
      completionSource: r.completion_source as 'explicit_user' | 'local_import',
      completedAt: r.completed_at ? new Date(String(r.completed_at)).toISOString() : null,
      updatedAt: new Date(String(r.updated_at)).toISOString(),
    }));

    const studyPositions = positionsRes.rows.map((r) => ({
      contentId: String(r.content_id),
      facultyId: String(r.faculty_id),
      sectionKey: String(r.section_key ?? ''),
      sectionIndex: r.section_index === null || r.section_index === undefined ? null : Number(r.section_index),
      sectionTotal: r.section_total === null || r.section_total === undefined ? null : Number(r.section_total),
      readerProgressPct: Number(r.reader_progress_pct ?? 0),
      mediaPositionSec: Number(r.media_position_sec ?? 0),
      lastStudiedAt: new Date(String(r.last_studied_at)).toISOString(),
    }));

    const bookmarks = bookmarksRes.rows.map((r) => ({
      contentKind: r.content_kind as 'lesson' | 'module' | 'reader_anchor',
      contentId: String(r.content_id),
      anchorId: String(r.anchor_id ?? ''),
      label: String(r.label ?? ''),
      updatedAt: new Date(String(r.updated_at)).toISOString(),
    }));

    const notes = notesRes.rows.map((r) => ({
      contentId: String(r.content_id),
      body: String(r.body ?? ''),
      isConflictCopy: r.conflict_parent_id !== null && r.conflict_parent_id !== undefined,
      version: Number(r.version ?? 1),
      updatedAt: new Date(String(r.updated_at)).toISOString(),
    }));

    const flashcardReviews = flashcardsRes.rows.map((r) => ({
      deckId: String(r.deck_id),
      cardId: String(r.card_id),
      easeFactor: Number(r.ease_factor),
      intervalDays: Number(r.interval_days),
      repetitions: Number(r.repetitions),
      lapses: Number(r.lapses),
      nextReviewAt: new Date(String(r.next_review_at)).toISOString(),
      lastReviewedAt: r.last_reviewed_at ? new Date(String(r.last_reviewed_at)).toISOString() : null,
    }));

    const examAttempts = examsRes.rows.map((r) => ({
      examKind: r.exam_kind as AccountExportDocument['examAttempts'][number]['examKind'],
      examId: String(r.exam_id),
      source: r.source as 'live_attempt' | 'local_import',
      score: Number(r.score),
      total: Number(r.total),
      wrongQuestionIds: Array.isArray(r.wrong_question_ids)
        ? r.wrong_question_ids.map((id: unknown) => String(id))
        : [],
      attemptedAt: new Date(String(r.attempted_at)).toISOString(),
    }));

    const savedProjects = projectsRes.rows.map((r) => ({
      id: String(r.id),
      projectKind: r.project_kind as 'frame2d' | 'soil_lab' | 'fac11_capstone',
      title: String(r.title),
      schemaVersion: Number(r.schema_version),
      sizeBytes: Number(r.size_bytes),
      version: Number(r.version),
      updatedAt: new Date(String(r.updated_at)).toISOString(),
      payload:
        r.payload_json && typeof r.payload_json === 'object'
          ? (r.payload_json as Record<string, unknown>)
          : {},
    }));

    return {
      schemaVersion: 1,
      exportFormat: 'daneshgahe_omran_account_export_v1',
      exportedAt: new Date().toISOString(),
      account: {
        email: String(userRow.email),
        emailVerified: Boolean(userRow.email_verified_at),
        role: userRow.role as 'student' | 'admin',
        createdAt: new Date(String(userRow.created_at)).toISOString(),
      },
      profile: {
        displayName: String(profileRow?.display_name ?? ''),
        avatarUrl: profileRow?.avatar_url ? String(profileRow.avatar_url) : null,
        preferredLang: (profileRow?.preferred_lang ?? 'fa') as 'fa' | 'bi' | 'en',
        preferredTheme: (profileRow?.preferred_theme ?? 'light') as 'light' | 'dark' | 'sepia',
        activeFacultyId: profileRow?.active_faculty_id ? String(profileRow.active_faculty_id) : null,
        updatedAt: new Date(String(profileRow?.updated_at ?? userRow.updated_at)).toISOString(),
      },
      progress,
      studyPositions,
      bookmarks,
      notes,
      flashcardReviews,
      examAttempts,
      savedProjects,
      counts: {
        completedLessons: progress.filter(
          (p) => p.status === 'completed' && p.contentKind === 'lesson'
        ).length,
        completedModules: progress.filter(
          (p) => p.status === 'completed' && p.contentKind === 'module'
        ).length,
        studyPositions: studyPositions.length,
        bookmarks: bookmarks.length,
        notes: notes.length,
        flashcardReviews: flashcardReviews.length,
        examAttempts: examAttempts.length,
        savedProjects: savedProjects.length,
      },
      retentionPolicy: DATA_RETENTION_POLICY,
    };
  }

  async deleteAccountAndRecordTombstone(input: {
    userId: string;
    normalizedEmail: string;
    userIdHash: Buffer;
    emailHash: Buffer;
  }): Promise<DeleteAccountResult> {
    return withTransaction(this.pool, async (client) => {
      const checkRes = await client.query<{ id: string }>(
        `SELECT id FROM users WHERE id = $1 FOR UPDATE`,
        [input.userId]
      );
      if (checkRes.rowCount === 0) {
        return {
          deleted: false,
          tombstoneRecorded: false,
          deletedAt: new Date().toISOString(),
        };
      }

      const tombstoneRes = await client.query<{ deleted_at: Date }>(
        `INSERT INTO deleted_account_tombstones (user_id_hash, email_hash, deleted_at)
         VALUES ($1, $2, NOW())
         ON CONFLICT (user_id_hash) DO UPDATE SET
           email_hash = EXCLUDED.email_hash,
           deleted_at = NOW()
         RETURNING deleted_at`,
        [input.userIdHash, input.emailHash]
      );

      // Anonymize any historical audit log references & log redacted deletion event (zero PII)
      await client.query(
        `INSERT INTO audit_logs (actor_user_id, action, outcome, metadata_redacted)
         VALUES (NULL, 'account.deleted', 'ok', $1::jsonb)`,
        [JSON.stringify({ userIdHashPrefix: input.userIdHash.toString('hex').slice(0, 12) })]
      );

      // ON DELETE CASCADE immediately purges user_sessions, auth_tokens, user_profiles,
      // lesson_progress, study_positions, lesson_bookmarks, lesson_notes, flashcard_reviews,
      // exam_attempts, saved_projects, sync_operations, and import_batches;
      // audit_logs.actor_user_id becomes NULL via ON DELETE SET NULL.
      await client.query(`DELETE FROM users WHERE id = $1`, [input.userId]);

      return {
        deleted: true,
        tombstoneRecorded: true,
        deletedAt: new Date(String(tombstoneRes.rows[0]?.deleted_at ?? new Date())).toISOString(),
      };
    });
  }

  async findTombstoneByUserIdHash(userIdHash: Buffer): Promise<DeletedAccountTombstone | null> {
    const res = await this.pool.query(
      `SELECT user_id_hash, email_hash, deleted_at
       FROM deleted_account_tombstones
       WHERE user_id_hash = $1
       LIMIT 1`,
      [userIdHash]
    );
    const row = res.rows[0];
    if (!row) return null;
    return {
      userIdHashHex: Buffer.from(row.user_id_hash).toString('hex'),
      emailHashHex: Buffer.from(row.email_hash).toString('hex'),
      deletedAt: new Date(String(row.deleted_at)).toISOString(),
    };
  }

  async findTombstoneByEmailHash(emailHash: Buffer): Promise<DeletedAccountTombstone | null> {
    const res = await this.pool.query(
      `SELECT user_id_hash, email_hash, deleted_at
       FROM deleted_account_tombstones
       WHERE email_hash = $1
       ORDER BY deleted_at DESC
       LIMIT 1`,
      [emailHash]
    );
    const row = res.rows[0];
    if (!row) return null;
    return {
      userIdHashHex: Buffer.from(row.user_id_hash).toString('hex'),
      emailHashHex: Buffer.from(row.email_hash).toString('hex'),
      deletedAt: new Date(String(row.deleted_at)).toISOString(),
    };
  }
}
