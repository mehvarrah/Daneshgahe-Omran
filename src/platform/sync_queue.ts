import type { LibraryItemDto, SyncPushOperationDto } from './account_api';

export type SyncDisplayState = 'local_only' | 'pending_sync' | 'syncing' | 'synced' | 'conflict' | 'error';

export type QueuedSyncOperation = SyncPushOperationDto & {
  ownerUserId: string;
  enqueuedAt: string;
  attempts: number;
  nextRetryAt: number;
  lastError?: string;
};

export interface UserSyncMeta {
  ownerUserId: string;
  cursor: number;
  lastSyncedAt: string | null;
}

const ACTIVE_OWNER_KEY = 'omran_sync_active_owner_v1';
const QUEUE_PREFIX = 'omran_sync_queue_v1::';
const META_PREFIX = 'omran_sync_meta_v1::';

function queueKey(userId: string): string {
  return `${QUEUE_PREFIX}${userId}`;
}

function metaKey(userId: string): string {
  return `${META_PREFIX}${userId}`;
}

function makeUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `op-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function setActiveSyncOwner(userId: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!userId) {
      window.localStorage.removeItem(ACTIVE_OWNER_KEY);
    } else {
      window.localStorage.setItem(ACTIVE_OWNER_KEY, userId);
    }
  } catch {
    // Ignore storage errors
  }
}

export function readUserSyncQueue(userId: string): QueuedSyncOperation[] {
  if (typeof window === 'undefined' || !userId) return [];
  try {
    const raw = window.localStorage.getItem(queueKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter(
          (item): item is QueuedSyncOperation =>
            Boolean(item && typeof item === 'object' && item.ownerUserId === userId && typeof item.opId === 'string')
        )
      : [];
  } catch {
    return [];
  }
}

function writeUserSyncQueue(userId: string, queue: QueuedSyncOperation[]): void {
  if (typeof window === 'undefined' || !userId) return;
  try {
    if (queue.length === 0) {
      window.localStorage.removeItem(queueKey(userId));
    } else {
      window.localStorage.setItem(queueKey(userId), JSON.stringify(queue));
    }
  } catch {
    // Ignore storage errors
  }
}

export function readUserSyncMeta(userId: string): UserSyncMeta {
  if (typeof window === 'undefined' || !userId) {
    return { ownerUserId: userId, cursor: 0, lastSyncedAt: null };
  }
  try {
    const raw = window.localStorage.getItem(metaKey(userId));
    if (!raw) return { ownerUserId: userId, cursor: 0, lastSyncedAt: null };
    const parsed = JSON.parse(raw) as Partial<UserSyncMeta>;
    return {
      ownerUserId: userId,
      cursor: typeof parsed.cursor === 'number' && Number.isFinite(parsed.cursor) ? parsed.cursor : 0,
      lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : null,
    };
  } catch {
    return { ownerUserId: userId, cursor: 0, lastSyncedAt: null };
  }
}

export function writeUserSyncMeta(meta: UserSyncMeta): void {
  if (typeof window === 'undefined' || !meta.ownerUserId) return;
  try {
    window.localStorage.setItem(metaKey(meta.ownerUserId), JSON.stringify(meta));
  } catch {
    // Ignore storage errors
  }
}

export type EnqueueSyncOpInput = Omit<SyncPushOperationDto, 'opId' | 'clientUpdatedAt'> & {
  opId?: string;
  clientUpdatedAt?: string;
};

export function enqueueUserSyncOperation(
  userId: string,
  input: EnqueueSyncOpInput
): { op: QueuedSyncOperation; queue: QueuedSyncOperation[] } {
  const now = new Date().toISOString();
  const op = {
    ...input,
    opId: input.opId ?? makeUuid(),
    clientUpdatedAt: input.clientUpdatedAt ?? now,
    ownerUserId: userId,
    enqueuedAt: now,
    attempts: 0,
    nextRetryAt: 0,
  } as QueuedSyncOperation;
  const queue = [...readUserSyncQueue(userId), op];
  writeUserSyncQueue(userId, queue);
  return { op, queue };
}

export function selectPushableOperationsForUser(
  queue: readonly QueuedSyncOperation[],
  userId: string,
  limit = 50
): QueuedSyncOperation[] {
  return queue.filter((op) => op.ownerUserId === userId).slice(0, Math.max(1, limit));
}

export function removeQueuedOperationsById(
  userId: string,
  settledIds: ReadonlySet<string> | readonly string[]
): QueuedSyncOperation[] {
  const idSet = settledIds instanceof Set ? settledIds : new Set(settledIds);
  const next = readUserSyncQueue(userId).filter((op) => !idSet.has(op.opId));
  writeUserSyncQueue(userId, next);
  return next;
}

export function markQueuedOperationsRetry(
  userId: string,
  opIds: ReadonlySet<string> | readonly string[],
  errorMessage: string
): QueuedSyncOperation[] {
  const idSet = opIds instanceof Set ? opIds : new Set(opIds);
  const next = readUserSyncQueue(userId).map((op) =>
    idSet.has(op.opId)
      ? {
          ...op,
          attempts: op.attempts + 1,
          nextRetryAt: Date.now() + Math.min(30_000, 1000 * 2 ** Math.min(op.attempts, 5)),
          lastError: errorMessage,
        }
      : op
  );
  writeUserSyncQueue(userId, next);
  return next;
}

export function purgeUserSyncCache(userId: string): void {
  if (typeof window === 'undefined' || !userId) return;
  try {
    window.localStorage.removeItem(queueKey(userId));
    window.localStorage.removeItem(metaKey(userId));
    if (window.localStorage.getItem(ACTIVE_OWNER_KEY) === userId) {
      window.localStorage.removeItem(ACTIVE_OWNER_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function purgeOtherUsersSyncCaches(keepUserId: string): void {
  if (typeof window === 'undefined') return;
  try {
    const toRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (!k) continue;
      if (k.startsWith(QUEUE_PREFIX) && k !== queueKey(keepUserId)) {
        toRemove.push(k);
      } else if (k.startsWith(META_PREFIX) && k !== metaKey(keepUserId)) {
        toRemove.push(k);
      }
    }
    for (const k of toRemove) {
      window.localStorage.removeItem(k);
    }
  } catch {
    // Ignore storage errors
  }
}

export function applyPendingOpsToCompletedSet(
  baseIds: readonly string[],
  pendingOps: readonly QueuedSyncOperation[]
): Set<string> {
  const out = new Set<string>(baseIds);
  for (const op of pendingOps) {
    if (op.entityType === 'lesson_progress') {
      if (op.payload.status === 'completed') {
        out.add(op.payload.contentId);
      } else {
        out.delete(op.payload.contentId);
      }
    }
  }
  return out;
}

export function applyPendingOpsToLibraryItems(
  baseItems: readonly LibraryItemDto[],
  pendingOps: readonly QueuedSyncOperation[]
): LibraryItemDto[] {
  let items = [...baseItems];
  for (const op of pendingOps) {
    if (op.entityType === 'lesson_bookmark') {
      if (op.opKind === 'delete' || !op.payload.saved) {
        items = items.filter(
          (i) =>
            !(
              i.itemType === 'bookmark' &&
              i.contentId === op.payload.contentId &&
              (i.anchorId ?? '') === op.payload.anchorId
            )
        );
      }
    } else if (op.entityType === 'lesson_note' && op.opKind === 'delete' && op.payload.noteId) {
      items = items.filter((i) => !(i.itemType === 'note' && i.id === op.payload.noteId));
    }
  }
  return items;
}

export function downloadPendingSyncBackup(
  userId: string,
  ops: readonly QueuedSyncOperation[]
): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  const payload = {
    schema: 'omran_pending_sync_backup_v1',
    ownerUserId: userId,
    exportedAt: new Date().toISOString(),
    operations: ops,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `omran-pending-sync-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  return true;
}
