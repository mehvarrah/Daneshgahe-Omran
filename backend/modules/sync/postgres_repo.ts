import type { Pool } from 'pg';
import { PostgresLearningRepository } from '../learning/postgres_repo.ts';
import { PostgresLibraryRepository } from '../library/postgres_repo.ts';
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

function computeEntityKey(op: SyncOperationInput): string {
  switch (op.entityType) {
    case 'lesson_progress':
      return `${op.payload.contentKind}:${op.payload.contentId}`;
    case 'study_position':
      return op.payload.contentId;
    case 'lesson_bookmark':
      return `${op.payload.contentKind}:${op.payload.contentId}:${op.payload.anchorId}`;
    case 'lesson_note':
      return op.payload.noteId
        ? `${op.payload.contentId}#${op.payload.noteId}`
        : op.payload.contentId;
  }
}

function mapOpRow(row: SyncOpRow): SyncOperationLogRecord {
  return {
    opId: row.op_id,
    serverSeq: Number(row.server_seq),
    entityType: row.entity_type,
    entityKey: row.entity_key,
    opKind: row.op_kind,
    status: row.status,
    receivedAt: row.received_at,
  };
}

/**
 * PostgreSQL sync repository. Entity writes delegate to the learning /
 * library repositories (same owner-scoped upserts as the HTTP routes);
 * sync_operations provides op_id idempotency and the pull cursor.
 * An op row is claimed before applying so a concurrent duplicate retry
 * is reported as duplicate instead of double-applying; if applying
 * fails, the claim is removed so the client can retry the same op_id.
 */
export class PostgresSyncRepository implements SyncRepository {
  readonly kind = 'postgres';
  private readonly pool: Pool;
  private readonly learningRepo: PostgresLearningRepository;
  private readonly libraryRepo: PostgresLibraryRepository;

  constructor(pool: Pool) {
    this.pool = pool;
    this.learningRepo = new PostgresLearningRepository(pool);
    this.libraryRepo = new PostgresLibraryRepository(pool);
  }

  private async findOp(opId: string): Promise<SyncOpRow | null> {
    const res = await this.pool.query<SyncOpRow>(
      `SELECT op_id, user_id, server_seq, entity_type, entity_key, op_kind, status, received_at
       FROM sync_operations WHERE op_id = $1`,
      [opId]
    );
    return res.rows[0] ?? null;
  }

  private async userMaxSeq(userId: string): Promise<number> {
    const res = await this.pool.query<{ max_seq: string | null }>(
      `SELECT MAX(server_seq)::text AS max_seq FROM (
         SELECT server_seq FROM sync_operations WHERE user_id = $1
         UNION ALL
         SELECT server_seq FROM study_positions WHERE user_id = $1
       ) seqs`,
      [userId]
    );
    return Number(res.rows[0]?.max_seq ?? 0);
  }

  async pushOperations(
    userId: string,
    operations: SyncOperationInput[]
  ): Promise<SyncPushResponseData> {
    const results: SyncPushResultItem[] = [];
    let latestSeq = await this.userMaxSeq(userId);

    for (const op of operations) {
      const entityKey = computeEntityKey(op);
      const existing = await this.findOp(op.opId);
      if (existing) {
        if (existing.user_id !== userId) {
          results.push({
            opId: op.opId,
            entityType: op.entityType,
            entityKey,
            opKind: op.opKind,
            status: 'rejected',
            serverSeq: latestSeq,
            duplicate: false,
            reason: 'OP_ID_UNAVAILABLE',
          });
        } else {
          latestSeq = Math.max(latestSeq, Number(existing.server_seq));
          results.push({
            opId: op.opId,
            entityType: op.entityType,
            entityKey: existing.entity_key,
            opKind: existing.op_kind,
            status: existing.status,
            serverSeq: Number(existing.server_seq),
            duplicate: true,
          });
        }
        continue;
      }

      // Claim the op_id first; a racing duplicate hits the PK conflict.
      let claimedSeq: number;
      try {
        const claim = await this.pool.query<{ server_seq: string | number }>(
          `INSERT INTO sync_operations (op_id, user_id, entity_type, entity_key, op_kind, status)
           VALUES ($1, $2, $3, $4, $5, 'applied')
           RETURNING server_seq`,
          [op.opId, userId, op.entityType, entityKey, op.opKind]
        );
        claimedSeq = Number(claim.rows[0].server_seq);
      } catch (err) {
        if (err && typeof err === 'object' && (err as { code?: string }).code === '23505') {
          const raced = await this.findOp(op.opId);
          if (raced && raced.user_id === userId) {
            latestSeq = Math.max(latestSeq, Number(raced.server_seq));
            results.push({
              opId: op.opId,
              entityType: op.entityType,
              entityKey: raced.entity_key,
              opKind: raced.op_kind,
              status: raced.status,
              serverSeq: Number(raced.server_seq),
              duplicate: true,
            });
          } else {
            results.push({
              opId: op.opId,
              entityType: op.entityType,
              entityKey,
              opKind: op.opKind,
              status: 'rejected',
              serverSeq: latestSeq,
              duplicate: false,
              reason: 'OP_ID_UNAVAILABLE',
            });
          }
          continue;
        }
        throw err;
      }

      try {
        const item = await this.applyOperation(userId, op, entityKey, claimedSeq);
        if (item.status !== 'applied') {
          await this.pool.query('UPDATE sync_operations SET status = $2 WHERE op_id = $1', [
            op.opId,
            item.status,
          ]);
        }
        latestSeq = Math.max(latestSeq, claimedSeq, item.position?.serverSeq ?? 0);
        results.push(item);
      } catch (err) {
        // Roll back the claim so the client may retry the same op_id.
        await this.pool
          .query('DELETE FROM sync_operations WHERE op_id = $1 AND user_id = $2', [
            op.opId,
            userId,
          ])
          .catch(() => undefined);
        throw err;
      }
    }

    return { serverSeq: latestSeq, results };
  }

  private async applyOperation(
    userId: string,
    op: SyncOperationInput,
    entityKey: string,
    serverSeq: number
  ): Promise<SyncPushResultItem> {
    const base = {
      opId: op.opId,
      entityType: op.entityType,
      entityKey,
      opKind: op.opKind,
      serverSeq,
      duplicate: false,
    } as const;

    if (op.entityType === 'lesson_progress') {
      const progress = await this.learningRepo.upsertProgress(userId, {
        contentKind: op.payload.contentKind,
        contentId: op.payload.contentId,
        facultyId: op.payload.facultyId,
        status: op.payload.status,
        completionSource: 'explicit_user',
      });
      return { ...base, status: 'applied', progress };
    }

    if (op.entityType === 'study_position') {
      const existingRes = await this.pool.query<{
        server_seq: string | number;
        last_studied_at: Date;
      }>(
        `SELECT server_seq, last_studied_at FROM study_positions
         WHERE user_id = $1 AND content_id = $2`,
        [userId, op.payload.contentId]
      );
      const existing = existingRes.rows[0];
      const clientAt = new Date(op.clientUpdatedAt);
      const clientMs = Number.isNaN(clientAt.getTime()) ? Date.now() : clientAt.getTime();
      const isStaleRewind =
        existing !== undefined &&
        ((op.payload.baseServerSeq !== undefined &&
          Number(existing.server_seq) > op.payload.baseServerSeq) ||
          existing.last_studied_at.getTime() > clientMs);

      if (isStaleRewind) {
        const summary = await this.learningRepo.getDashboardSummary(userId);
        const position =
          summary.recentPositions.find((p) => p.contentId === op.payload.contentId) ??
          summary.resume ??
          undefined;
        return { ...base, status: 'applied', staleIgnored: true, position };
      }

      const position = await this.learningRepo.upsertPosition(userId, {
        contentId: op.payload.contentId,
        facultyId: op.payload.facultyId,
        sectionKey: op.payload.sectionKey,
        sectionIndex: op.payload.sectionIndex,
        sectionTotal: op.payload.sectionTotal,
        readerProgressPct: op.payload.readerProgressPct,
        mediaPositionSec: op.payload.mediaPositionSec,
      });
      return { ...base, status: 'applied', staleIgnored: false, position };
    }

    if (op.entityType === 'lesson_bookmark') {
      const bookmark = await this.libraryRepo.upsertBookmark(userId, {
        contentKind: op.payload.contentKind,
        contentId: op.payload.contentId,
        anchorId: op.payload.anchorId,
        label: op.payload.label,
        saved: op.opKind === 'delete' ? false : op.payload.saved,
      });
      return { ...base, status: 'applied', bookmark };
    }

    // lesson_note
    if (op.opKind === 'delete') {
      let note = null;
      if (op.payload.noteId) {
        note = await this.libraryRepo.deleteNoteById(userId, op.payload.noteId);
      } else {
        const active = await this.libraryRepo.listActiveNotes(userId);
        const primary = active.find(
          (n) => n.contentId === op.payload.contentId && n.conflictParentId === null
        );
        if (primary) note = await this.libraryRepo.deleteNoteById(userId, primary.id);
      }
      return { ...base, status: 'applied', note: note ?? undefined };
    }

    const body = (op.payload.body ?? '').slice(0, 8000);
    const upserted = await this.libraryRepo.upsertNote(userId, {
      contentId: op.payload.contentId,
      body,
      isDeleted: body.trim().length === 0,
      expectedVersion: op.payload.expectedVersion,
    });
    return {
      ...base,
      status: upserted.conflictCopy ? 'conflict' : 'applied',
      note: upserted.note,
      conflictCopy: upserted.conflictCopy,
    };
  }

  async pullSince(
    userId: string,
    cursor: number,
    limit = 50
  ): Promise<SyncPullResponseData> {
    const safeCursor = Math.max(0, Math.floor(cursor));
    const safeLimit = Math.max(1, Math.min(100, Math.floor(limit)));

    const opsRes = await this.pool.query<SyncOpRow>(
      `SELECT op_id, user_id, server_seq, entity_type, entity_key, op_kind, status, received_at
       FROM sync_operations
       WHERE user_id = $1 AND server_seq > $2
       ORDER BY server_seq ASC
       LIMIT $3`,
      [userId, safeCursor, safeLimit + 1]
    );
    const hasMore = opsRes.rows.length > safeLimit;
    const page = (hasMore ? opsRes.rows.slice(0, safeLimit) : opsRes.rows).map(mapOpRow);
    const serverSeq = await this.userMaxSeq(userId);
    const nextCursor =
      page.length > 0 ? page[page.length - 1].serverSeq : Math.max(safeCursor, serverSeq);

    const [progress, bookmarks, notes, positionsRes] = await Promise.all([
      this.learningRepo.listProgress(userId),
      this.pool.query<{
        id: string;
        user_id: string;
        content_kind: 'lesson' | 'module' | 'reader_anchor';
        content_id: string;
        anchor_id: string;
        label: string;
        is_deleted: boolean;
        version: number;
        updated_at: Date;
      }>(
        `SELECT id, user_id, content_kind, content_id, anchor_id, label, is_deleted, version, updated_at
         FROM lesson_bookmarks WHERE user_id = $1
         ORDER BY updated_at DESC LIMIT 10000`,
        [userId]
      ),
      this.pool.query<{
        id: string;
        user_id: string;
        content_id: string;
        body: string;
        is_deleted: boolean;
        version: number;
        conflict_parent_id: string | null;
        updated_at: Date;
      }>(
        `SELECT id, user_id, content_id, body, is_deleted, version, conflict_parent_id, updated_at
         FROM lesson_notes WHERE user_id = $1
         ORDER BY updated_at DESC LIMIT 10000`,
        [userId]
      ),
      this.pool.query<{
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
      }>(
        `SELECT id, user_id, content_id, faculty_id, section_key, section_index, section_total,
                reader_progress_pct, media_position_sec, content_version, server_seq, last_studied_at
         FROM study_positions WHERE user_id = $1
         ORDER BY last_studied_at DESC LIMIT 10000`,
        [userId]
      ),
    ]);

    return {
      cursor: safeCursor,
      nextCursor,
      serverSeq,
      hasMore,
      operations: page,
      snapshot: {
        progress,
        positions: positionsRes.rows.map((row) => ({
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
        })),
        bookmarks: bookmarks.rows.map((row) => ({
          id: row.id,
          userId: row.user_id,
          contentKind: row.content_kind,
          contentId: row.content_id,
          anchorId: row.anchor_id,
          label: row.label,
          isDeleted: Boolean(row.is_deleted),
          version: Number(row.version),
          updatedAt: row.updated_at,
        })),
        notes: notes.rows.map((row) => ({
          id: row.id,
          userId: row.user_id,
          contentId: row.content_id,
          body: row.body,
          isDeleted: Boolean(row.is_deleted),
          version: Number(row.version),
          conflictParentId: row.conflict_parent_id,
          updatedAt: row.updated_at,
        })),
      },
    };
  }
}
