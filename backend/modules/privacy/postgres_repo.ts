import type { Pool } from 'pg';
import {
  DATA_RETENTION_POLICY,
  type AccountExportDocument,
  type DeleteAccountResult,
  type DeletedAccountTombstone,
  type PrivacyRepository,
} from './types.ts';

interface TombstoneRow {
  user_id_hash: Buffer;
  email_hash: Buffer;
  deleted_at: Date;
}

function mapTombstone(row: TombstoneRow): DeletedAccountTombstone {
  return {
    userIdHashHex: row.user_id_hash.toString('hex'),
    emailHashHex: row.email_hash.toString('hex'),
    deletedAt: row.deleted_at.toISOString(),
  };
}

export class PostgresPrivacyRepository implements PrivacyRepository {
  readonly kind = 'postgres';
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async buildUserExport(userId: string): Promise<AccountExportDocument | null> {
    const userRes = await this.pool.query<{
      email: string;
      email_verified_at: Date | null;
      role: 'student' | 'admin';
      status: string;
      created_at: Date;
      display_name: string | null;
      avatar_url: string | null;
      preferred_lang: 'fa' | 'bi' | 'en' | null;
      preferred_theme: 'light' | 'dark' | 'sepia' | null;
      active_faculty_id: string | null;
      profile_updated_at: Date | null;
    }>(
      `SELECT u.email, u.email_verified_at, u.role, u.status, u.created_at,
              p.display_name, p.avatar_url, p.preferred_lang, p.preferred_theme,
              p.active_faculty_id, p.updated_at AS profile_updated_at
       FROM users u
       LEFT JOIN user_profiles p ON p.user_id = u.id
       WHERE u.id = $1`,
      [userId]
    );
    const user = userRes.rows[0];
    if (!user || user.status !== 'active') return null;

    const [progress, positions, bookmarks, notes, flashcards, exams, projects, journeyRes] =
      await Promise.all([
        this.pool.query<{
          content_kind: string;
          content_id: string;
          faculty_id: string;
          status: string;
          completion_source: string;
          completed_at: Date | null;
          updated_at: Date;
        }>(
          `SELECT content_kind, content_id, faculty_id, status, completion_source,
                  completed_at, updated_at
           FROM lesson_progress WHERE user_id = $1
           ORDER BY updated_at DESC LIMIT 10000`,
          [userId]
        ),
        this.pool.query<{
          content_id: string;
          faculty_id: string;
          section_key: string;
          section_index: number | null;
          section_total: number | null;
          reader_progress_pct: number;
          media_position_sec: number;
          last_studied_at: Date;
        }>(
          `SELECT content_id, faculty_id, section_key, section_index, section_total,
                  reader_progress_pct, media_position_sec, last_studied_at
           FROM study_positions WHERE user_id = $1
           ORDER BY last_studied_at DESC LIMIT 10000`,
          [userId]
        ),
        this.pool.query<{
          content_kind: string;
          content_id: string;
          anchor_id: string;
          label: string;
          updated_at: Date;
        }>(
          `SELECT content_kind, content_id, anchor_id, label, updated_at
           FROM lesson_bookmarks WHERE user_id = $1 AND is_deleted = FALSE
           ORDER BY updated_at DESC LIMIT 10000`,
          [userId]
        ),
        this.pool.query<{
          content_id: string;
          body: string;
          conflict_parent_id: string | null;
          version: number;
          updated_at: Date;
        }>(
          `SELECT content_id, body, conflict_parent_id, version, updated_at
           FROM lesson_notes WHERE user_id = $1 AND is_deleted = FALSE
           ORDER BY updated_at DESC LIMIT 10000`,
          [userId]
        ),
        this.pool.query<{
          deck_id: string;
          card_id: string;
          ease_factor: number;
          interval_days: number;
          repetitions: number;
          lapses: number;
          next_review_at: Date;
          last_reviewed_at: Date | null;
        }>(
          `SELECT deck_id, card_id, ease_factor, interval_days, repetitions, lapses,
                  next_review_at, last_reviewed_at
           FROM flashcard_reviews WHERE user_id = $1
           ORDER BY next_review_at ASC LIMIT 10000`,
          [userId]
        ),
        this.pool.query<{
          exam_kind: string;
          exam_id: string;
          source: string;
          score: number;
          total: number;
          wrong_question_ids: unknown;
          attempted_at: Date;
        }>(
          `SELECT exam_kind, exam_id, source, score, total, wrong_question_ids, attempted_at
           FROM exam_attempts WHERE user_id = $1
           ORDER BY attempted_at DESC LIMIT 500`,
          [userId]
        ),
        this.pool.query<{
          id: string;
          project_kind: string;
          title: string;
          schema_version: number;
          size_bytes: number;
          version: number;
          updated_at: Date;
          payload_json: Record<string, unknown>;
        }>(
          `SELECT id, project_kind, title, schema_version, size_bytes, version,
                  updated_at, payload_json
           FROM saved_projects WHERE user_id = $1 AND is_deleted = FALSE
           ORDER BY updated_at DESC LIMIT 100`,
          [userId]
        ),
        this.pool.query<{
          server_seq: string | number;
          progress_json: Record<string, unknown>;
          updated_at: Date;
        }>(
          `SELECT server_seq, progress_json, updated_at
           FROM journey_states WHERE user_id = $1`,
          [userId]
        ),
      ]);

    const progressRows = progress.rows;
    const journeyRow = journeyRes.rows[0] ?? null;
    return {
      schemaVersion: 1,
      exportFormat: 'daneshgahe_omran_account_export_v1',
      exportedAt: new Date().toISOString(),
      account: {
        email: user.email,
        emailVerified: Boolean(user.email_verified_at),
        role: user.role,
        createdAt: user.created_at.toISOString(),
      },
      profile: {
        displayName: user.display_name ?? '',
        avatarUrl: user.avatar_url ?? null,
        preferredLang: user.preferred_lang ?? 'fa',
        preferredTheme: user.preferred_theme ?? 'light',
        activeFacultyId: user.active_faculty_id,
        updatedAt: (user.profile_updated_at ?? user.created_at).toISOString(),
      },
      progress: progressRows.map((p) => ({
        contentKind: p.content_kind,
        contentId: p.content_id,
        facultyId: p.faculty_id,
        status: p.status,
        completionSource: p.completion_source,
        completedAt: p.completed_at ? p.completed_at.toISOString() : null,
        updatedAt: p.updated_at.toISOString(),
      })),
      studyPositions: positions.rows.map((p) => ({
        contentId: p.content_id,
        facultyId: p.faculty_id,
        sectionKey: p.section_key,
        sectionIndex: p.section_index,
        sectionTotal: p.section_total,
        readerProgressPct: Number(p.reader_progress_pct),
        mediaPositionSec: Number(p.media_position_sec),
        lastStudiedAt: p.last_studied_at.toISOString(),
      })),
      bookmarks: bookmarks.rows.map((b) => ({
        contentKind: b.content_kind,
        contentId: b.content_id,
        anchorId: b.anchor_id,
        label: b.label,
        updatedAt: b.updated_at.toISOString(),
      })),
      notes: notes.rows.map((n) => ({
        contentId: n.content_id,
        body: n.body,
        isConflictCopy: n.conflict_parent_id !== null,
        version: Number(n.version),
        updatedAt: n.updated_at.toISOString(),
      })),
      flashcardReviews: flashcards.rows.map((f) => ({
        deckId: f.deck_id,
        cardId: f.card_id,
        easeFactor: Number(f.ease_factor),
        intervalDays: Number(f.interval_days),
        repetitions: Number(f.repetitions),
        lapses: Number(f.lapses),
        nextReviewAt: f.next_review_at.toISOString(),
        lastReviewedAt: f.last_reviewed_at ? f.last_reviewed_at.toISOString() : null,
      })),
      examAttempts: exams.rows.map((e) => ({
        examKind: e.exam_kind,
        examId: e.exam_id,
        source: e.source,
        score: Number(e.score),
        total: Number(e.total),
        wrongQuestionIds: Array.isArray(e.wrong_question_ids)
          ? e.wrong_question_ids.filter((v): v is string => typeof v === 'string')
          : [],
        attemptedAt: e.attempted_at.toISOString(),
      })),
      savedProjects: projects.rows.map((p) => ({
        id: p.id,
        projectKind: p.project_kind,
        title: p.title,
        schemaVersion: Number(p.schema_version),
        sizeBytes: Number(p.size_bytes),
        version: Number(p.version),
        updatedAt: p.updated_at.toISOString(),
        payload: p.payload_json,
      })),
      journeyState: journeyRow
        ? {
            serverSeq: Number(journeyRow.server_seq),
            updatedAt: journeyRow.updated_at.toISOString(),
            progress: journeyRow.progress_json,
          }
        : null,
      counts: {
        completedLessons: progressRows.filter(
          (r) => r.status === 'completed' && r.content_kind === 'lesson'
        ).length,
        completedModules: progressRows.filter(
          (r) => r.status === 'completed' && r.content_kind === 'module'
        ).length,
        studyPositions: positions.rows.length,
        bookmarks: bookmarks.rows.length,
        notes: notes.rows.length,
        flashcardReviews: flashcards.rows.length,
        examAttempts: exams.rows.length,
        savedProjects: projects.rows.length,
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
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const existing = await client.query<{ id: string }>(
        'SELECT id FROM users WHERE id = $1 FOR UPDATE',
        [input.userId]
      );
      if (!existing.rows[0]) {
        await client.query('ROLLBACK');
        return { deleted: false, tombstoneRecorded: false, deletedAt: new Date().toISOString() };
      }
      // Tombstone first (hashes only), then cascade-delete the account.
      const tomb = await client.query<{ deleted_at: Date }>(
        `INSERT INTO deleted_account_tombstones (user_id_hash, email_hash, deleted_at)
         VALUES ($1, $2, NOW())
         ON CONFLICT (user_id_hash) DO UPDATE
           SET email_hash = EXCLUDED.email_hash, deleted_at = EXCLUDED.deleted_at
         RETURNING deleted_at`,
        [input.userIdHash, input.emailHash]
      );
      await client.query('DELETE FROM users WHERE id = $1', [input.userId]);
      await client.query(
        `INSERT INTO audit_logs (actor_user_id, action, outcome, metadata_redacted)
         VALUES (NULL, 'account.deleted', 'ok', $1::jsonb)`,
        [JSON.stringify({ userIdHashPrefix: input.userIdHash.toString('hex').slice(0, 12) })]
      );
      await client.query('COMMIT');
      return {
        deleted: true,
        tombstoneRecorded: true,
        deletedAt: tomb.rows[0].deleted_at.toISOString(),
      };
    } catch (err) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw err;
    } finally {
      client.release();
    }
  }

  async findTombstoneByUserIdHash(
    userIdHash: Buffer
  ): Promise<DeletedAccountTombstone | null> {
    const res = await this.pool.query<TombstoneRow>(
      `SELECT user_id_hash, email_hash, deleted_at
       FROM deleted_account_tombstones WHERE user_id_hash = $1`,
      [userIdHash]
    );
    return res.rows[0] ? mapTombstone(res.rows[0]) : null;
  }

  async findTombstoneByEmailHash(emailHash: Buffer): Promise<DeletedAccountTombstone | null> {
    const res = await this.pool.query<TombstoneRow>(
      `SELECT user_id_hash, email_hash, deleted_at
       FROM deleted_account_tombstones WHERE email_hash = $1
       ORDER BY deleted_at DESC LIMIT 1`,
      [emailHash]
    );
    return res.rows[0] ? mapTombstone(res.rows[0]) : null;
  }
}
