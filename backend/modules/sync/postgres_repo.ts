import type { Pool, PoolClient } from 'pg';
import type {
  ContentKind,
  LessonProgressRecord,
  ProgressStatus,
  StudyPositionRecord,
} from '../learning/types.ts';
import type {
  BookmarkContentKind,
  LessonBookmarkRecord,
  LessonNoteRecord,
} from '../library/types.ts';
import type {
  SyncOperationInput,
  SyncOperationLogRecord,
  SyncOpKind,
  SyncOpStatus,
  SyncPullResponseData,
  SyncPushResponseData,
  SyncPushResultItem,
  SyncRepository,
} from './types.ts';

interface ProgressRow {
  id: string;
  user_id: string;
  content_kind: ContentKind;
  content_id: string;
  faculty_id: string;
  content_version: string;
  status: ProgressStatus;
  completion_source: 'explicit_user' | 'local_import';
  version: number;
  completed_at: Date | null;
  updated_at: Date;
}

interface PositionRow {
  id: string;
  user_id: string;
  content_id: string;
  faculty_id: string;
  section_key: string;
  section_index: number | null;
  section_total: number | null;
  reader_progress_pct: number;
  media_position_sec: number;
  content_version: string;
  server_seq: string | number;
  last_studied_at: Date;
}

interface BookmarkRow {
  id: string;
  user_id: string;
  content_kind: BookmarkContentKind;
  content_id: string;
  anchor_id: string;
  label: string;
  is_deleted: boolean;
  version: number;
  updated_at: Date;
}

interface NoteRow {
  id: string;
  user_id: string;
  content_id: string;
  body: string;
  is_deleted: boolean;
  version: number;
  conflict_parent_id: string | null;
  updated_at: Date;
}

interface SyncOpRow {
  op_id: string;
  user_id: string;
  server_seq: string | number;
  entity_type: string;
  entity_key: string;
  op_kind: SyncOpKind;
  status: SyncOpStatus;
  received_at: Date;
}

function mapProgress(row: ProgressRow): LessonProgressRecord {
  return {
    id: row.id,
    userId: row.user_id,
    contentKind: row.content_kind,
    contentId: row.content_id,
    facultyId: row.faculty_id,
    contentVersion: row.content_version,
    status: row.status,
    completionSource: row.completion_source,
    version: Number(row.version),
    completedAt: row.completed_at,
    updatedAt: row.updated_at,
  };
}

function mapPosition(row: PositionRow): StudyPositionRecord {
  return {
    id: row.id,
    userId: row.user_id,
    contentId: row.content_id,
    facultyId: row.faculty_id,
    sectionKey: row.section_key,
    sectionIndex: row.section_index,
    sectionTotal: row.section_total,
    readerProgressPct: Number(row.reader_progress_pct),
    mediaPositionSec: Number(row.media_position_sec),
    contentVersion: row.content_version,
    serverSeq: Number(row.server_seq),
    lastStudiedAt: row.last_studied_at,
  };
}

function mapBookmark(row: BookmarkRow): LessonBookmarkRecord {
  return {
    id: row.id,
    userId: row.user_id,
    contentKind: row.content_kind,
    contentId: row.content_id,
    anchorId: row.anchor_id,
    label: row.label,
    isDeleted: Boolean(row.is_deleted),
    version: Number(row.version),
    updatedAt: row.updated_at,
  };
}

function mapNote(row: NoteRow): LessonNoteRecord {
  return {
    id: row.id,
    userId: row.user_id,
    contentId: row.content_id,
    body: row.body,
    isDeleted: Boolean(row.is_deleted),
    version: Number(row.version),
    conflictParentId: row.conflict_parent_id,
    updatedAt: row.updated_at,
  };
}

function computeEntityKey(op: SyncOperationInput): string {
  switch (op.entityType) {
    case 'lesson_progress':
      return `${op.payload.contentKind}:${op.payload.contentId}`;
    case 'study_position':
      return op.payload.contentId;
    case 'lesson_bookmark':
      return `${op.payload.contentKind}:${op.payload.contentId}:${op.payload.anchorId}`;
    case 'lesson_note':
      return op.payload.noteId ? `${op.payload.contentId}#${op.payload.noteId}` : op.payload.contentId;
  }
}

function parseClientTimestamp(iso: string): Date {
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

/**
 * Standard PostgreSQL 16 LTS implementation of multi-device op_id idempotent sync.
 * Uses parameterized SQL, per-operation transactions, monotonic resume guard,
 * tombstoned deletes, and conflict-copy preservation for notes.
 */
export class PostgresSyncRepository implements SyncRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  private async getUserMaxServerSeq(client: PoolClient | Pool, userId: string): Promise<number> {
    const res = await client.query<{ max_seq: string | number | null }>(
      `SELECT GREATEST(
         COALESCE((SELECT MAX(server_seq) FROM sync_operations WHERE user_id = $1), 0),
         COALESCE((SELECT MAX(server_seq) FROM study_positions WHERE user_id = $1), 0)
       ) AS max_seq`,
      [userId]
    );
    return Number(res.rows[0]?.max_seq ?? 0);
  }

  private async recordSyncOp(
    client: PoolClient,
    userId: string,
    opId: string,
    entityType: string,
    entityKey: string,
    opKind: SyncOpKind,
    status: SyncOpStatus
  ): Promise<number> {
    const res = await client.query<{ server_seq: string | number }>(
      `INSERT INTO sync_operations (op_id, user_id, entity_type, entity_key, op_kind, status)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING server_seq`,
      [opId, userId, entityType, entityKey, opKind, status]
    );
    return Number(res.rows[0].server_seq);
  }

  async pushOperations(
    userId: string,
    operations: SyncOperationInput[]
  ): Promise<SyncPushResponseData> {
    const results: SyncPushResultItem[] = [];
    let latestServerSeq = 0;

    for (const op of operations) {
      const entityKey = computeEntityKey(op);
      const client = await this.pool.connect();
      try {
        await client.query('BEGIN');

        // 1. Check strict op_id idempotency & cross-user ownership guard
        const existingOpRes = await client.query<SyncOpRow>(
          `SELECT op_id, user_id, server_seq, entity_type, entity_key, op_kind, status, received_at
           FROM sync_operations
           WHERE op_id = $1
           FOR UPDATE`,
          [op.opId]
        );

        if (existingOpRes.rows.length > 0) {
          const existing = existingOpRes.rows[0];
          await client.query('COMMIT');
          if (existing.user_id !== userId) {
            // Never leak another user's op_id status or overwrite it
            results.push({
              opId: op.opId,
              entityType: op.entityType,
              entityKey,
              opKind: op.opKind,
              status: 'rejected',
              serverSeq: latestServerSeq,
              duplicate: false,
              reason: 'OP_ID_UNAVAILABLE',
            });
          } else {
            const seq = Number(existing.server_seq);
            latestServerSeq = Math.max(latestServerSeq, seq);
            results.push({
              opId: op.opId,
              entityType: op.entityType,
              entityKey: existing.entity_key,
              opKind: existing.op_kind,
              status: existing.status,
              serverSeq: seq,
              duplicate: true,
            });
          }
          continue;
        }

        // 2. Apply operation by entityType
        if (op.entityType === 'lesson_progress') {
          const p = op.payload;
          const res = await client.query<ProgressRow>(
            `INSERT INTO lesson_progress
               (user_id, content_kind, content_id, faculty_id, status, completion_source, completed_at, updated_at)
             VALUES
               ($1, $2, $3, $4, $5, 'explicit_user', CASE WHEN $5 = 'completed' THEN NOW() ELSE NULL END, NOW())
             ON CONFLICT (user_id, content_kind, content_id)
             DO UPDATE SET
               faculty_id = EXCLUDED.faculty_id,
               status = EXCLUDED.status,
               completion_source = 'explicit_user',
               version = lesson_progress.version + 1,
               completed_at = CASE
                 WHEN EXCLUDED.status = 'completed' THEN COALESCE(lesson_progress.completed_at, NOW())
                 ELSE NULL
               END,
               updated_at = NOW()
             RETURNING id, user_id, content_kind, content_id, faculty_id, content_version, status, completion_source, version, completed_at, updated_at`,
            [userId, p.contentKind, p.contentId, p.facultyId, p.status]
          );
          const seq = await this.recordSyncOp(
            client,
            userId,
            op.opId,
            op.entityType,
            entityKey,
            op.opKind,
            'applied'
          );
          await client.query('COMMIT');
          latestServerSeq = Math.max(latestServerSeq, seq);
          results.push({
            opId: op.opId,
            entityType: op.entityType,
            entityKey,
            opKind: op.opKind,
            status: 'applied',
            serverSeq: seq,
            duplicate: false,
            progress: mapProgress(res.rows[0]),
          });
          continue;
        }

        if (op.entityType === 'study_position') {
          const p = op.payload;
          const clientAt = parseClientTimestamp(op.clientUpdatedAt);
          const existingPosRes = await client.query<PositionRow>(
            `SELECT id, user_id, content_id, faculty_id, section_key, section_index, section_total,
                    reader_progress_pct, media_position_sec, content_version, server_seq, last_studied_at
             FROM study_positions
             WHERE user_id = $1 AND content_id = $2
             FOR UPDATE`,
            [userId, p.contentId]
          );

          const existingPos = existingPosRes.rows[0] ? mapPosition(existingPosRes.rows[0]) : null;
          const isStaleRewind =
            existingPos !== null &&
            ((p.baseServerSeq !== undefined && existingPos.serverSeq > p.baseServerSeq) ||
              existingPos.lastStudiedAt.getTime() > clientAt.getTime());

          if (isStaleRewind && existingPos) {
            // Monotonic resume guard: keep newer server study position, never rewind silently!
            const seq = await this.recordSyncOp(
              client,
              userId,
              op.opId,
              op.entityType,
              entityKey,
              op.opKind,
              'applied'
            );
            await client.query('COMMIT');
            latestServerSeq = Math.max(latestServerSeq, seq);
            results.push({
              opId: op.opId,
              entityType: op.entityType,
              entityKey,
              opKind: op.opKind,
              status: 'applied',
              serverSeq: seq,
              duplicate: false,
              staleIgnored: true,
              position: existingPos,
            });
            continue;
          }

          const seq = await this.recordSyncOp(
            client,
            userId,
            op.opId,
            op.entityType,
            entityKey,
            op.opKind,
            'applied'
          );
          const upsertedPosRes = await client.query<PositionRow>(
            `INSERT INTO study_positions
               (user_id, content_id, faculty_id, section_key, section_index, section_total,
                reader_progress_pct, media_position_sec, server_seq, last_studied_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, GREATEST(NOW(), $10::timestamptz))
             ON CONFLICT (user_id, content_id)
             DO UPDATE SET
               faculty_id = EXCLUDED.faculty_id,
               section_key = EXCLUDED.section_key,
               section_index = EXCLUDED.section_index,
               section_total = EXCLUDED.section_total,
               reader_progress_pct = EXCLUDED.reader_progress_pct,
               media_position_sec = EXCLUDED.media_position_sec,
               server_seq = EXCLUDED.server_seq,
               last_studied_at = GREATEST(study_positions.last_studied_at, EXCLUDED.last_studied_at)
             RETURNING id, user_id, content_id, faculty_id, section_key, section_index, section_total,
                       reader_progress_pct, media_position_sec, content_version, server_seq, last_studied_at`,
            [
              userId,
              p.contentId,
              p.facultyId,
              p.sectionKey,
              p.sectionIndex,
              p.sectionTotal,
              p.readerProgressPct,
              p.mediaPositionSec,
              seq,
              clientAt.toISOString(),
            ]
          );
          await client.query('COMMIT');
          latestServerSeq = Math.max(latestServerSeq, seq);
          results.push({
            opId: op.opId,
            entityType: op.entityType,
            entityKey,
            opKind: op.opKind,
            status: 'applied',
            serverSeq: seq,
            duplicate: false,
            position: mapPosition(upsertedPosRes.rows[0]),
          });
          continue;
        }

        if (op.entityType === 'lesson_bookmark') {
          const p = op.payload;
          const isDeleted = op.opKind === 'delete' || !p.saved;
          const bmRes = await client.query<BookmarkRow>(
            `INSERT INTO lesson_bookmarks
               (user_id, content_kind, content_id, anchor_id, label, is_deleted, updated_at)
             VALUES ($1, $2, $3, $4, $5, $6, NOW())
             ON CONFLICT (user_id, content_kind, content_id, anchor_id)
             DO UPDATE SET
               label = CASE WHEN LENGTH(EXCLUDED.label) > 0 THEN EXCLUDED.label ELSE lesson_bookmarks.label END,
               is_deleted = EXCLUDED.is_deleted,
               version = lesson_bookmarks.version + 1,
               updated_at = NOW()
             RETURNING id, user_id, content_kind, content_id, anchor_id, label, is_deleted, version, updated_at`,
            [userId, p.contentKind, p.contentId, p.anchorId, p.label, isDeleted]
          );
          const seq = await this.recordSyncOp(
            client,
            userId,
            op.opId,
            op.entityType,
            entityKey,
            op.opKind,
            'applied'
          );
          await client.query('COMMIT');
          latestServerSeq = Math.max(latestServerSeq, seq);
          results.push({
            opId: op.opId,
            entityType: op.entityType,
            entityKey,
            opKind: op.opKind,
            status: 'applied',
            serverSeq: seq,
            duplicate: false,
            bookmark: mapBookmark(bmRes.rows[0]),
          });
          continue;
        }

        // lesson_note (delete tombstone OR upsert with optimistic conflict-copy preservation)
        const p = op.payload;
        if (op.opKind === 'delete') {
          let delRes: { rows: NoteRow[] };
          if (p.noteId) {
            delRes = await client.query<NoteRow>(
              `UPDATE lesson_notes
               SET is_deleted = TRUE, version = version + 1, updated_at = NOW()
               WHERE id = $1 AND user_id = $2 AND is_deleted = FALSE
               RETURNING id, user_id, content_id, body, is_deleted, version, conflict_parent_id, updated_at`,
              [p.noteId, userId]
            );
          } else {
            delRes = await client.query<NoteRow>(
              `UPDATE lesson_notes
               SET is_deleted = TRUE, version = version + 1, updated_at = NOW()
               WHERE user_id = $1 AND content_id = $2 AND conflict_parent_id IS NULL AND is_deleted = FALSE
               RETURNING id, user_id, content_id, body, is_deleted, version, conflict_parent_id, updated_at`,
              [userId, p.contentId]
            );
          }
          const seq = await this.recordSyncOp(
            client,
            userId,
            op.opId,
            op.entityType,
            entityKey,
            'delete',
            'applied'
          );
          await client.query('COMMIT');
          latestServerSeq = Math.max(latestServerSeq, seq);
          results.push({
            opId: op.opId,
            entityType: op.entityType,
            entityKey,
            opKind: 'delete',
            status: 'applied',
            serverSeq: seq,
            duplicate: false,
            note: delRes.rows[0] ? mapNote(delRes.rows[0]) : undefined,
          });
          continue;
        }

        // Note upsert
        const body = (p.body ?? '').slice(0, 8000);
        const primaryRes = await client.query<NoteRow>(
          `SELECT id, user_id, content_id, body, is_deleted, version, conflict_parent_id, updated_at
           FROM lesson_notes
           WHERE user_id = $1 AND content_id = $2 AND conflict_parent_id IS NULL AND is_deleted = FALSE
           LIMIT 1
           FOR UPDATE`,
          [userId, p.contentId]
        );
        const existingPrimary = primaryRes.rows[0] ? mapNote(primaryRes.rows[0]) : null;

        if (!existingPrimary) {
          if (body.trim().length === 0) {
            const seq = await this.recordSyncOp(
              client,
              userId,
              op.opId,
              op.entityType,
              entityKey,
              'upsert',
              'applied'
            );
            await client.query('COMMIT');
            latestServerSeq = Math.max(latestServerSeq, seq);
            results.push({
              opId: op.opId,
              entityType: op.entityType,
              entityKey,
              opKind: 'upsert',
              status: 'applied',
              serverSeq: seq,
              duplicate: false,
            });
            continue;
          }
          const ins = await client.query<NoteRow>(
            `INSERT INTO lesson_notes (user_id, content_id, body, is_deleted, version, updated_at)
             VALUES ($1, $2, $3, FALSE, 1, NOW())
             RETURNING id, user_id, content_id, body, is_deleted, version, conflict_parent_id, updated_at`,
            [userId, p.contentId, body]
          );
          const seq = await this.recordSyncOp(
            client,
            userId,
            op.opId,
            op.entityType,
            entityKey,
            'upsert',
            'applied'
          );
          await client.query('COMMIT');
          latestServerSeq = Math.max(latestServerSeq, seq);
          results.push({
            opId: op.opId,
            entityType: op.entityType,
            entityKey,
            opKind: 'upsert',
            status: 'applied',
            serverSeq: seq,
            duplicate: false,
            note: mapNote(ins.rows[0]),
            conflictCopy: null,
          });
          continue;
        }

        // Conflict detection: expectedVersion mismatch AND distinct text -> preserve BOTH copies!
        const versionMismatch =
          p.expectedVersion !== undefined &&
          p.expectedVersion !== existingPrimary.version &&
          body !== existingPrimary.body;

        if (versionMismatch) {
          const conflictRes = await client.query<NoteRow>(
            `INSERT INTO lesson_notes
               (user_id, content_id, body, is_deleted, version, conflict_parent_id, updated_at)
             VALUES ($1, $2, $3, FALSE, 1, $4, NOW())
             RETURNING id, user_id, content_id, body, is_deleted, version, conflict_parent_id, updated_at`,
            [userId, p.contentId, body, existingPrimary.id]
          );
          const seq = await this.recordSyncOp(
            client,
            userId,
            op.opId,
            op.entityType,
            entityKey,
            'upsert',
            'conflict'
          );
          await client.query('COMMIT');
          latestServerSeq = Math.max(latestServerSeq, seq);
          results.push({
            opId: op.opId,
            entityType: op.entityType,
            entityKey,
            opKind: 'upsert',
            status: 'conflict',
            serverSeq: seq,
            duplicate: false,
            note: existingPrimary,
            conflictCopy: mapNote(conflictRes.rows[0]),
          });
          continue;
        }

        if (body.trim().length === 0) {
          const delRes = await client.query<NoteRow>(
            `UPDATE lesson_notes
             SET is_deleted = TRUE, version = version + 1, updated_at = NOW()
             WHERE id = $1 AND user_id = $2
             RETURNING id, user_id, content_id, body, is_deleted, version, conflict_parent_id, updated_at`,
            [existingPrimary.id, userId]
          );
          const seq = await this.recordSyncOp(
            client,
            userId,
            op.opId,
            op.entityType,
            entityKey,
            'upsert',
            'applied'
          );
          await client.query('COMMIT');
          latestServerSeq = Math.max(latestServerSeq, seq);
          results.push({
            opId: op.opId,
            entityType: op.entityType,
            entityKey,
            opKind: 'upsert',
            status: 'applied',
            serverSeq: seq,
            duplicate: false,
            note: mapNote(delRes.rows[0]),
            conflictCopy: null,
          });
          continue;
        }

        const updRes = await client.query<NoteRow>(
          `UPDATE lesson_notes
           SET body = $1, version = version + 1, updated_at = NOW()
           WHERE id = $2 AND user_id = $3
           RETURNING id, user_id, content_id, body, is_deleted, version, conflict_parent_id, updated_at`,
          [body, existingPrimary.id, userId]
        );
        const seq = await this.recordSyncOp(
          client,
          userId,
          op.opId,
          op.entityType,
          entityKey,
          'upsert',
          'applied'
        );
        await client.query('COMMIT');
        latestServerSeq = Math.max(latestServerSeq, seq);
        results.push({
          opId: op.opId,
          entityType: op.entityType,
          entityKey,
          opKind: 'upsert',
          status: 'applied',
          serverSeq: seq,
          duplicate: false,
          note: mapNote(updRes.rows[0]),
          conflictCopy: null,
        });
      } catch (err) {
        await client.query('ROLLBACK').catch(() => undefined);
        throw err;
      } finally {
        client.release();
      }
    }

    if (latestServerSeq === 0) {
      latestServerSeq = await this.getUserMaxServerSeq(this.pool, userId);
    }

    return {
      serverSeq: latestServerSeq,
      results,
    };
  }

  async pullSince(
    userId: string,
    cursor: number,
    limit = 50
  ): Promise<SyncPullResponseData> {
    const safeCursor = Math.max(0, Math.floor(cursor));
    const safeLimit = Math.max(1, Math.min(100, Math.floor(limit)));

    const [opsRes, maxSeq, progressRes, positionsRes, bookmarksRes, notesRes] = await Promise.all([
      this.pool.query<SyncOpRow>(
        `SELECT op_id, user_id, server_seq, entity_type, entity_key, op_kind, status, received_at
         FROM sync_operations
         WHERE user_id = $1 AND server_seq > $2
         ORDER BY server_seq ASC
         LIMIT $3`,
        [userId, safeCursor, safeLimit + 1]
      ),
      this.getUserMaxServerSeq(this.pool, userId),
      this.pool.query<ProgressRow>(
        `SELECT id, user_id, content_kind, content_id, faculty_id, content_version, status, completion_source, version, completed_at, updated_at
         FROM lesson_progress
         WHERE user_id = $1
         ORDER BY updated_at DESC`,
        [userId]
      ),
      this.pool.query<PositionRow>(
        `SELECT id, user_id, content_id, faculty_id, section_key, section_index, section_total,
                reader_progress_pct, media_position_sec, content_version, server_seq, last_studied_at
         FROM study_positions
         WHERE user_id = $1
         ORDER BY last_studied_at DESC
         LIMIT 50`,
        [userId]
      ),
      this.pool.query<BookmarkRow>(
        `SELECT id, user_id, content_kind, content_id, anchor_id, label, is_deleted, version, updated_at
         FROM lesson_bookmarks
         WHERE user_id = $1
         ORDER BY updated_at DESC`,
        [userId]
      ),
      this.pool.query<NoteRow>(
        `SELECT id, user_id, content_id, body, is_deleted, version, conflict_parent_id, updated_at
         FROM lesson_notes
         WHERE user_id = $1
         ORDER BY updated_at DESC`,
        [userId]
      ),
    ]);

    const hasMore = opsRes.rows.length > safeLimit;
    const pageRows = hasMore ? opsRes.rows.slice(0, safeLimit) : opsRes.rows;
    const operations: SyncOperationLogRecord[] = pageRows.map((r) => ({
      opId: r.op_id,
      serverSeq: Number(r.server_seq),
      entityType: r.entity_type,
      entityKey: r.entity_key,
      opKind: r.op_kind,
      status: r.status,
      receivedAt: r.received_at,
    }));
    const nextCursor =
      operations.length > 0 ? operations[operations.length - 1].serverSeq : Math.max(safeCursor, maxSeq);

    return {
      cursor: safeCursor,
      nextCursor,
      serverSeq: maxSeq,
      hasMore,
      operations,
      snapshot: {
        progress: progressRes.rows.map(mapProgress),
        positions: positionsRes.rows.map(mapPosition),
        bookmarks: bookmarksRes.rows.map(mapBookmark),
        notes: notesRes.rows.map(mapNote),
      },
    };
  }
}
