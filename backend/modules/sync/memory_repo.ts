import type { InMemoryLearningRepository } from '../learning/memory_repo.ts';
import type { InMemoryLibraryRepository } from '../library/memory_repo.ts';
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

interface StoredSyncOp extends SyncOperationLogRecord {
  userId: string;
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
 * Deterministic in-memory SyncRepository strictly for automated unit/HTTP/E2E tests.
 */
export class InMemorySyncRepository implements SyncRepository {
  readonly operationsById = new Map<string, StoredSyncOp>();
  private seqCounter = 0;

  private readonly learningRepo: InMemoryLearningRepository;
  private readonly libraryRepo: InMemoryLibraryRepository;

  constructor(deps: {
    learningRepo: InMemoryLearningRepository;
    libraryRepo: InMemoryLibraryRepository;
  }) {
    this.learningRepo = deps.learningRepo;
    this.libraryRepo = deps.libraryRepo;
  }

  private nextSeq(): number {
    this.seqCounter += 1;
    return this.seqCounter;
  }

  private recordOp(
    userId: string,
    opId: string,
    entityType: string,
    entityKey: string,
    opKind: SyncOpKind,
    status: SyncOpStatus
  ): number {
    const seq = this.nextSeq();
    this.operationsById.set(opId, {
      opId,
      userId,
      serverSeq: seq,
      entityType,
      entityKey,
      opKind,
      status,
      receivedAt: new Date(),
    });
    return seq;
  }

  private getUserMaxSeq(userId: string): number {
    let maxSeq = 0;
    for (const op of this.operationsById.values()) {
      if (op.userId === userId && op.serverSeq > maxSeq) maxSeq = op.serverSeq;
    }
    for (const pos of this.learningRepo.positions.values()) {
      if (pos.userId === userId && pos.serverSeq > maxSeq) maxSeq = pos.serverSeq;
    }
    return maxSeq;
  }

  async pushOperations(
    userId: string,
    operations: SyncOperationInput[]
  ): Promise<SyncPushResponseData> {
    const results: SyncPushResultItem[] = [];
    let latestSeq = this.getUserMaxSeq(userId);

    for (const op of operations) {
      const entityKey = computeEntityKey(op);
      const existingOp = this.operationsById.get(op.opId);
      if (existingOp) {
        if (existingOp.userId !== userId) {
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
          latestSeq = Math.max(latestSeq, existingOp.serverSeq);
          results.push({
            opId: op.opId,
            entityType: op.entityType,
            entityKey: existingOp.entityKey,
            opKind: existingOp.opKind,
            status: existingOp.status,
            serverSeq: existingOp.serverSeq,
            duplicate: true,
          });
        }
        continue;
      }

      if (op.entityType === 'lesson_progress') {
        const saved = await this.learningRepo.upsertProgress(userId, {
          contentKind: op.payload.contentKind,
          contentId: op.payload.contentId,
          facultyId: op.payload.facultyId,
          status: op.payload.status,
          completionSource: 'explicit_user',
        });
        const seq = this.recordOp(userId, op.opId, op.entityType, entityKey, op.opKind, 'applied');
        latestSeq = Math.max(latestSeq, seq);
        results.push({
          opId: op.opId,
          entityType: op.entityType,
          entityKey,
          opKind: op.opKind,
          status: 'applied',
          serverSeq: seq,
          duplicate: false,
          progress: saved,
        });
        continue;
      }

      if (op.entityType === 'study_position') {
        const posKey = `${userId}:${op.payload.contentId}`;
        const existingPos = this.learningRepo.positions.get(posKey) ?? null;
        const clientAt = parseClientTimestamp(op.clientUpdatedAt);
        const isStaleRewind =
          existingPos !== null &&
          ((op.payload.baseServerSeq !== undefined &&
            existingPos.serverSeq > op.payload.baseServerSeq) ||
            existingPos.lastStudiedAt.getTime() > clientAt.getTime());

        if (isStaleRewind && existingPos) {
          const seq = this.recordOp(userId, op.opId, op.entityType, entityKey, op.opKind, 'applied');
          latestSeq = Math.max(latestSeq, seq);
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

        const savedPos = await this.learningRepo.upsertPosition(userId, {
          contentId: op.payload.contentId,
          facultyId: op.payload.facultyId,
          sectionKey: op.payload.sectionKey,
          sectionIndex: op.payload.sectionIndex,
          sectionTotal: op.payload.sectionTotal,
          readerProgressPct: op.payload.readerProgressPct,
          mediaPositionSec: op.payload.mediaPositionSec,
        });
        const seq = this.recordOp(userId, op.opId, op.entityType, entityKey, op.opKind, 'applied');
        const syncedPos = {
          ...savedPos,
          serverSeq: seq,
          lastStudiedAt:
            clientAt.getTime() > savedPos.lastStudiedAt.getTime()
              ? clientAt
              : savedPos.lastStudiedAt,
        };
        this.learningRepo.positions.set(posKey, syncedPos);
        latestSeq = Math.max(latestSeq, seq);
        results.push({
          opId: op.opId,
          entityType: op.entityType,
          entityKey,
          opKind: op.opKind,
          status: 'applied',
          serverSeq: seq,
          duplicate: false,
          staleIgnored: false,
          position: syncedPos,
        });
        continue;
      }

      if (op.entityType === 'lesson_bookmark') {
        const saved = await this.libraryRepo.upsertBookmark(userId, {
          contentKind: op.payload.contentKind,
          contentId: op.payload.contentId,
          anchorId: op.payload.anchorId,
          label: op.payload.label,
          saved: op.opKind === 'delete' ? false : op.payload.saved,
        });
        const seq = this.recordOp(userId, op.opId, op.entityType, entityKey, op.opKind, 'applied');
        latestSeq = Math.max(latestSeq, seq);
        results.push({
          opId: op.opId,
          entityType: op.entityType,
          entityKey,
          opKind: op.opKind,
          status: 'applied',
          serverSeq: seq,
          duplicate: false,
          bookmark: saved,
        });
        continue;
      }

      // lesson_note
      if (op.opKind === 'delete') {
        let deleted = null;
        if (op.payload.noteId) {
          deleted = await this.libraryRepo.deleteNoteById(userId, op.payload.noteId);
        } else {
          const primary = [...this.libraryRepo.notes.values()].find(
            (n) =>
              n.userId === userId &&
              n.contentId === op.payload.contentId &&
              n.conflictParentId === null &&
              !n.isDeleted
          );
          if (primary) {
            deleted = await this.libraryRepo.deleteNoteById(userId, primary.id);
          }
        }
        const seq = this.recordOp(userId, op.opId, op.entityType, entityKey, 'delete', 'applied');
        latestSeq = Math.max(latestSeq, seq);
        results.push({
          opId: op.opId,
          entityType: op.entityType,
          entityKey,
          opKind: 'delete',
          status: 'applied',
          serverSeq: seq,
          duplicate: false,
          note: deleted ?? undefined,
        });
        continue;
      }

      const body = (op.payload.body ?? '').slice(0, 8000);
      const upserted = await this.libraryRepo.upsertNote(userId, {
        contentId: op.payload.contentId,
        body,
        isDeleted: body.trim().length === 0,
        expectedVersion: op.payload.expectedVersion,
      });
      const status: SyncOpStatus = upserted.conflictCopy ? 'conflict' : 'applied';
      const seq = this.recordOp(userId, op.opId, op.entityType, entityKey, 'upsert', status);
      latestSeq = Math.max(latestSeq, seq);
      results.push({
        opId: op.opId,
        entityType: op.entityType,
        entityKey,
        opKind: 'upsert',
        status,
        serverSeq: seq,
        duplicate: false,
        note: upserted.note,
        conflictCopy: upserted.conflictCopy,
      });
    }

    return {
      serverSeq: latestSeq,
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

    const allOps = [...this.operationsById.values()]
      .filter((op) => op.userId === userId && op.serverSeq > safeCursor)
      .sort((a, b) => a.serverSeq - b.serverSeq);

    const hasMore = allOps.length > safeLimit;
    const page = (hasMore ? allOps.slice(0, safeLimit) : allOps).map(
      ({ userId: _uid, ...rest }) => rest
    );
    const serverSeq = this.getUserMaxSeq(userId);
    const nextCursor = page.length > 0 ? page[page.length - 1].serverSeq : Math.max(safeCursor, serverSeq);

    const progress = [...this.learningRepo.progress.values()]
      .filter((p) => p.userId === userId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
    const positions = [...this.learningRepo.positions.values()]
      .filter((p) => p.userId === userId)
      .sort((a, b) => b.lastStudiedAt.getTime() - a.lastStudiedAt.getTime());
    const bookmarks = [...this.libraryRepo.bookmarks.values()]
      .filter((b) => b.userId === userId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
    const notes = [...this.libraryRepo.notes.values()]
      .filter((n) => n.userId === userId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());

    return {
      cursor: safeCursor,
      nextCursor,
      serverSeq,
      hasMore,
      operations: page,
      snapshot: {
        progress,
        positions,
        bookmarks,
        notes,
      },
    };
  }

  purgeUser(userId: string): void {
    for (const [opId, op] of this.operationsById.entries()) {
      if (op.userId === userId) this.operationsById.delete(opId);
    }
  }

  exportSnapshot(): { seqCounter: number; operations: Array<[string, StoredSyncOp]> } {
    return {
      seqCounter: this.seqCounter,
      operations: Array.from(this.operationsById.entries()),
    };
  }

  importSnapshot(snap: { seqCounter?: number; operations?: Array<[string, StoredSyncOp]> } | undefined): void {
    this.operationsById.clear();
    this.seqCounter = typeof snap?.seqCounter === 'number' && Number.isFinite(snap.seqCounter) ? snap.seqCounter : 0;
    for (const [k, v] of snap?.operations ?? []) {
      this.operationsById.set(k, {
        ...v,
        receivedAt: v.receivedAt instanceof Date ? v.receivedAt : new Date(v.receivedAt),
      });
    }
  }
}
