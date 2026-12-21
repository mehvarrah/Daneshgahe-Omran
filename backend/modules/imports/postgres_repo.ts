import type { Pool } from 'pg';
import type {
  ImportBatchRecord,
  ImportBatchStatus,
  ImportCategorySelection,
  ImportCommitSummary,
  ImportRollbackManifest,
  ImportRollbackResult,
  ImportSourceKind,
  ImportsRepository,
  NormalizedImportPlan,
} from './types.ts';

interface BatchRow {
  id: string;
  user_id: string;
  source_kind: ImportSourceKind;
  payload_sha256: string;
  summary_counts: Record<string, unknown>;
  status: ImportBatchStatus;
  created_at: Date;
}

function mapBatch(row: BatchRow): ImportBatchRecord {
  return {
    id: row.id,
    userId: row.user_id,
    sourceKind: row.source_kind,
    payloadSha256: row.payload_sha256,
    summaryCounts: row.summary_counts ?? {},
    status: row.status,
    createdAt: row.created_at,
  };
}

export class PostgresImportsRepository implements ImportsRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async findCommittedBatchBySha(
    userId: string,
    payloadSha256: string
  ): Promise<ImportBatchRecord | null> {
    const res = await this.pool.query<BatchRow>(
      `SELECT id, user_id, source_kind, payload_sha256, summary_counts, status, created_at
       FROM import_batches
       WHERE user_id = $1 AND payload_sha256 = $2 AND status = 'committed'
       ORDER BY created_at DESC
       LIMIT 1`,
      [userId, payloadSha256]
    );
    return res.rows[0] ? mapBatch(res.rows[0]) : null;
  }

  async listBatches(userId: string, limit = 15): Promise<ImportBatchRecord[]> {
    const safeLimit = Math.max(1, Math.min(50, Math.floor(limit)));
    const res = await this.pool.query<BatchRow>(
      `SELECT id, user_id, source_kind, payload_sha256, summary_counts, status, created_at
       FROM import_batches
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT $2`,
      [userId, safeLimit]
    );
    return res.rows.map(mapBatch);
  }

  async commitImport(
    userId: string,
    plan: NormalizedImportPlan,
    categories: ImportCategorySelection
  ): Promise<{ batch: ImportBatchRecord; summary: ImportCommitSummary }> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      const manifest: ImportRollbackManifest = {
        progressCreated: [],
        bookmarksCreated: [],
        notesCreated: [],
        positionsCreated: [],
        examAttemptIds: [],
        flashcardIds: [],
      };
      const imported = {
        progress: 0,
        bookmarks: 0,
        notes: 0,
        noteConflictCopies: 0,
        positions: 0,
        exams: 0,
        flashcards: 0,
      };
      let skippedDuplicates = 0;

      // 1. Progress (idempotent; never overwrites existing completed row)
      if (categories.progress) {
        for (const item of plan.progress) {
          const existingRes = await client.query<{ status: string }>(
            `SELECT status FROM lesson_progress
             WHERE user_id = $1 AND content_kind = $2 AND content_id = $3`,
            [userId, item.contentKind, item.contentId]
          );
          if (existingRes.rows[0]?.status === 'completed') {
            skippedDuplicates += 1;
            continue;
          }
          const savedRes = await client.query<{ version: number }>(
            `INSERT INTO lesson_progress (
               user_id, content_kind, content_id, faculty_id, content_version,
               status, completion_source, completed_at, updated_at
             )
             VALUES ($1, $2, $3, $4, '1', 'completed', 'local_import', NOW(), NOW())
             ON CONFLICT (user_id, content_kind, content_id)
             DO UPDATE SET
               status = 'completed',
               completion_source = CASE
                 WHEN lesson_progress.completion_source = 'explicit_user' THEN 'explicit_user'
                 ELSE 'local_import'
               END,
               completed_at = COALESCE(lesson_progress.completed_at, NOW()),
               version = lesson_progress.version + 1,
               updated_at = NOW()
             RETURNING version`,
            [userId, item.contentKind, item.contentId, item.facultyId]
          );
          imported.progress += 1;
          manifest.progressCreated.push({
            contentKind: item.contentKind,
            contentId: item.contentId,
            expectedVersion: Number(savedRes.rows[0].version),
          });
        }
      }

      // 2. Bookmarks (idempotent explicit state; never duplicates active bookmark)
      if (categories.bookmarks) {
        for (const item of plan.bookmarks) {
          const existingRes = await client.query<{ id: string; is_deleted: boolean }>(
            `SELECT id, is_deleted FROM lesson_bookmarks
             WHERE user_id = $1 AND content_kind = $2 AND content_id = $3 AND anchor_id = $4`,
            [userId, item.contentKind, item.contentId, item.anchorId]
          );
          if (existingRes.rows[0] && !existingRes.rows[0].is_deleted) {
            skippedDuplicates += 1;
            continue;
          }
          const savedRes = await client.query<{ id: string; version: number }>(
            `INSERT INTO lesson_bookmarks (
               user_id, content_kind, content_id, anchor_id, label, is_deleted, version, updated_at
             )
             VALUES ($1, $2, $3, $4, $5, FALSE, 1, NOW())
             ON CONFLICT (user_id, content_kind, content_id, anchor_id)
             DO UPDATE SET
               label = CASE WHEN LENGTH(EXCLUDED.label) > 0 THEN EXCLUDED.label ELSE lesson_bookmarks.label END,
               is_deleted = FALSE,
               version = lesson_bookmarks.version + 1,
               updated_at = NOW()
             RETURNING id, version`,
            [userId, item.contentKind, item.contentId, item.anchorId, item.label]
          );
          imported.bookmarks += 1;
          manifest.bookmarksCreated.push({
            id: savedRes.rows[0].id,
            expectedVersion: Number(savedRes.rows[0].version),
          });
        }
      }

      // 3. Private notes (idempotent; preserves conflict copy if differing active note exists)
      if (categories.notes) {
        for (const item of plan.notes) {
          const existingNotesRes = await client.query<{
            id: string;
            body: string;
            conflict_parent_id: string | null;
          }>(
            `SELECT id, body, conflict_parent_id
             FROM lesson_notes
             WHERE user_id = $1 AND content_id = $2 AND is_deleted = FALSE`,
            [userId, item.contentId]
          );
          if (existingNotesRes.rows.some((r) => r.body === item.body)) {
            skippedDuplicates += 1;
            continue;
          }
          const primary = existingNotesRes.rows.find((r) => r.conflict_parent_id === null);
          if (!primary) {
            const ins = await client.query<{ id: string; version: number }>(
              `INSERT INTO lesson_notes (user_id, content_id, body, is_deleted, version, updated_at)
               VALUES ($1, $2, $3, FALSE, 1, NOW())
               RETURNING id, version`,
              [userId, item.contentId, item.body]
            );
            imported.notes += 1;
            manifest.notesCreated.push({
              id: ins.rows[0].id,
              expectedVersion: Number(ins.rows[0].version),
            });
          } else {
            const conflictIns = await client.query<{ id: string; version: number }>(
              `INSERT INTO lesson_notes (
                 user_id, content_id, body, is_deleted, version, conflict_parent_id, updated_at
               )
               VALUES ($1, $2, $3, FALSE, 1, $4, NOW())
               RETURNING id, version`,
              [userId, item.contentId, item.body, primary.id]
            );
            imported.notes += 1;
            imported.noteConflictCopies += 1;
            manifest.notesCreated.push({
              id: conflictIns.rows[0].id,
              expectedVersion: Number(conflictIns.rows[0].version),
            });
          }
        }
      }

      // 4. Study positions (only insert if no remote position exists so old backup never rewinds newer remote study)
      if (categories.positions) {
        for (const item of plan.positions) {
          const ins = await client.query<{ id: string; server_seq: string | number }>(
            `INSERT INTO study_positions (
               user_id, content_id, faculty_id, section_key, section_index, section_total,
               reader_progress_pct, media_position_sec, content_version, server_seq, last_studied_at
             )
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, '1', nextval('sync_server_seq'), NOW())
             ON CONFLICT (user_id, content_id) DO NOTHING
             RETURNING id, server_seq`,
            [
              userId,
              item.contentId,
              item.facultyId,
              item.sectionKey,
              item.sectionIndex,
              item.sectionTotal,
              item.readerProgressPct,
              item.mediaPositionSec,
            ]
          );
          if (ins.rows.length === 0) {
            skippedDuplicates += 1;
          } else {
            imported.positions += 1;
            manifest.positionsCreated.push({
              id: ins.rows[0].id,
              expectedServerSeq: Number(ins.rows[0].server_seq),
            });
          }
        }
      }

      // 5. Exam attempts (fingerprint-deduplicated, tagged source='local_import')
      if (categories.exams) {
        for (const item of plan.exams) {
          const ins = await client.query<{ id: string }>(
            `INSERT INTO exam_attempts (
               user_id, exam_kind, exam_id, source, score, total,
               wrong_question_ids, fingerprint, attempted_at, created_at
             )
             VALUES ($1, $2, $3, 'local_import', $4, $5, $6::jsonb, $7, $8, NOW())
             ON CONFLICT (user_id, fingerprint) WHERE fingerprint IS NOT NULL DO NOTHING
             RETURNING id`,
            [
              userId,
              item.examKind,
              item.examId,
              item.score,
              item.total,
              JSON.stringify(item.wrongQuestionIds),
              item.fingerprint,
              item.attemptedAt,
            ]
          );
          if (ins.rows.length === 0) {
            skippedDuplicates += 1;
          } else {
            imported.exams += 1;
            manifest.examAttemptIds.push(ins.rows[0].id);
          }
        }
      }

      // 6. Flashcards (idempotent ON CONFLICT DO NOTHING)
      if (categories.flashcards) {
        for (const item of plan.flashcards) {
          const ins = await client.query<{ id: string }>(
            `INSERT INTO flashcard_reviews (
               user_id, deck_id, card_id, ease_factor, interval_days,
               repetitions, lapses, next_review_at, version
             )
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 1)
             ON CONFLICT (user_id, deck_id, card_id) DO NOTHING
             RETURNING id`,
            [
              userId,
              item.deckId,
              item.cardId,
              item.easeFactor,
              item.intervalDays,
              item.repetitions,
              item.lapses,
              item.nextReviewAt,
            ]
          );
          if (ins.rows.length === 0) {
            skippedDuplicates += 1;
          } else {
            imported.flashcards += 1;
            manifest.flashcardIds.push(ins.rows[0].id);
          }
        }
      }

      const summary: ImportCommitSummary = {
        imported,
        skippedDuplicates,
        diagnosticsCount: plan.diagnostics.length,
        manifest,
      };

      const batchRes = await client.query<BatchRow>(
        `INSERT INTO import_batches (user_id, source_kind, payload_sha256, summary_counts, status, created_at)
         VALUES ($1, $2, $3, $4::jsonb, 'committed', NOW())
         RETURNING id, user_id, source_kind, payload_sha256, summary_counts, status, created_at`,
        [userId, plan.sourceKind, plan.payloadSha256, JSON.stringify(summary)]
      );

      await client.query(
        `INSERT INTO audit_logs (actor_user_id, action, outcome, metadata_redacted)
         VALUES ($1, 'import_commit', 'ok', $2::jsonb)`,
        [
          userId,
          JSON.stringify({
            batchId: batchRes.rows[0].id,
            sourceKind: plan.sourceKind,
            imported,
            skippedDuplicates,
          }),
        ]
      );

      await client.query('COMMIT');
      return {
        batch: mapBatch(batchRes.rows[0]),
        summary,
      };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async rollbackBatch(userId: string, batchId: string): Promise<ImportRollbackResult | null> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const batchRes = await client.query<BatchRow>(
        `SELECT id, user_id, source_kind, payload_sha256, summary_counts, status, created_at
         FROM import_batches
         WHERE id = $1 AND user_id = $2
         FOR UPDATE`,
        [batchId, userId]
      );
      const batch = batchRes.rows[0];
      if (!batch) {
        await client.query('ROLLBACK');
        return null;
      }

      const reverted = {
        progress: 0,
        bookmarks: 0,
        notes: 0,
        positions: 0,
        exams: 0,
        flashcards: 0,
      };

      if (batch.status === 'rolled_back') {
        await client.query('COMMIT');
        return {
          batchId: batch.id,
          status: 'rolled_back',
          alreadyRolledBack: true,
          reverted,
          preservedNewerEdits: 0,
        };
      }

      const manifest = (batch.summary_counts?.manifest ?? {}) as Partial<ImportRollbackManifest>;
      let preservedNewerEdits = 0;

      for (const p of manifest.progressCreated ?? []) {
        const del = await client.query(
          `DELETE FROM lesson_progress
           WHERE user_id = $1 AND content_kind = $2 AND content_id = $3
             AND version = $4 AND completion_source = 'local_import'`,
          [userId, p.contentKind, p.contentId, p.expectedVersion]
        );
        if ((del.rowCount ?? 0) > 0) reverted.progress += 1;
        else preservedNewerEdits += 1;
      }

      for (const b of manifest.bookmarksCreated ?? []) {
        const upd = await client.query(
          `UPDATE lesson_bookmarks
           SET is_deleted = TRUE, version = version + 1, updated_at = NOW()
           WHERE id = $1 AND user_id = $2 AND version = $3 AND is_deleted = FALSE`,
          [b.id, userId, b.expectedVersion]
        );
        if ((upd.rowCount ?? 0) > 0) reverted.bookmarks += 1;
        else preservedNewerEdits += 1;
      }

      for (const n of manifest.notesCreated ?? []) {
        const upd = await client.query(
          `UPDATE lesson_notes
           SET is_deleted = TRUE, version = version + 1, updated_at = NOW()
           WHERE id = $1 AND user_id = $2 AND version = $3 AND is_deleted = FALSE`,
          [n.id, userId, n.expectedVersion]
        );
        if ((upd.rowCount ?? 0) > 0) reverted.notes += 1;
        else preservedNewerEdits += 1;
      }

      for (const pos of manifest.positionsCreated ?? []) {
        const del = await client.query(
          `DELETE FROM study_positions
           WHERE id = $1 AND user_id = $2 AND server_seq = $3`,
          [pos.id, userId, pos.expectedServerSeq]
        );
        if ((del.rowCount ?? 0) > 0) reverted.positions += 1;
        else preservedNewerEdits += 1;
      }

      if (manifest.examAttemptIds && manifest.examAttemptIds.length > 0) {
        const del = await client.query(
          `DELETE FROM exam_attempts
           WHERE user_id = $1 AND source = 'local_import' AND id = ANY($2::uuid[])`,
          [userId, manifest.examAttemptIds]
        );
        reverted.exams = del.rowCount ?? 0;
      }

      if (manifest.flashcardIds && manifest.flashcardIds.length > 0) {
        const del = await client.query(
          `DELETE FROM flashcard_reviews
           WHERE user_id = $1 AND version = 1 AND id = ANY($2::uuid[])`,
          [userId, manifest.flashcardIds]
        );
        reverted.flashcards = del.rowCount ?? 0;
        preservedNewerEdits += Math.max(0, manifest.flashcardIds.length - reverted.flashcards);
      }

      await client.query(
        `UPDATE import_batches
         SET status = 'rolled_back',
             summary_counts = summary_counts || $3::jsonb
         WHERE id = $1 AND user_id = $2`,
        [batch.id, userId, JSON.stringify({ rollback: { reverted, preservedNewerEdits } })]
      );

      await client.query(
        `INSERT INTO audit_logs (actor_user_id, action, outcome, metadata_redacted)
         VALUES ($1, 'import_rollback', 'ok', $2::jsonb)`,
        [userId, JSON.stringify({ batchId: batch.id, reverted, preservedNewerEdits })]
      );

      await client.query('COMMIT');
      return {
        batchId: batch.id,
        status: 'rolled_back',
        alreadyRolledBack: false,
        reverted,
        preservedNewerEdits,
      };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }
}
