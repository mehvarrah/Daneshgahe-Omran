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

/** Minimal storage contract (window.localStorage satisfies it); injectable for tests. */
export interface StorageLike {
  readonly length: number;
  key(index: number): string | null;
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function resolveStorage(storage?: StorageLike): StorageLike | null {
  if (storage) return storage;
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Exponential retry backoff: 1s, 2s, 4s, … capped at 30s. */
export function computeSyncRetryDelayMs(attempts: number): number {
  const safe = Number.isFinite(attempts) ? Math.max(0, Math.floor(attempts)) : 0;
  return Math.min(30_000, 1000 * 2 ** safe);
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

export function setActiveSyncOwner(userId: string | null, storage?: StorageLike): void {
  const store = resolveStorage(storage);
  if (!store) return;
  try {
    if (!userId) {
      store.removeItem(ACTIVE_OWNER_KEY);
    } else {
      store.setItem(ACTIVE_OWNER_KEY, userId);
    }
  } catch {
    // Ignore storage errors
  }
}

export function readActiveSyncOwner(storage?: StorageLike): string | null {
  const store = resolveStorage(storage);
  if (!store) return null;
  try {
    return store.getItem(ACTIVE_OWNER_KEY);
  } catch {
    return null;
  }
}

export function readUserSyncQueue(userId: string, storage?: StorageLike): QueuedSyncOperation[] {
  const store = resolveStorage(storage);
  if (!store || !userId) return [];
  try {
    const raw = store.getItem(queueKey(userId));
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

function writeUserSyncQueue(userId: string, queue: QueuedSyncOperation[], storage?: StorageLike): void {
  const store = resolveStorage(storage);
  if (!store || !userId) return;
  try {
    if (queue.length === 0) {
      store.removeItem(queueKey(userId));
    } else {
      store.setItem(queueKey(userId), JSON.stringify(queue));
    }
  } catch {
    // Ignore storage errors
  }
}

export function readUserSyncMeta(userId: string, storage?: StorageLike): UserSyncMeta {
  const store = resolveStorage(storage);
  if (!store || !userId) {
    return { ownerUserId: userId, cursor: 0, lastSyncedAt: null };
  }
  try {
    const raw = store.getItem(metaKey(userId));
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

export function writeUserSyncMeta(meta: UserSyncMeta, storage?: StorageLike): void {
  const store = resolveStorage(storage);
  if (!store || !meta.ownerUserId) return;
  try {
    store.setItem(metaKey(meta.ownerUserId), JSON.stringify(meta));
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
  input: EnqueueSyncOpInput,
  storage?: StorageLike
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
  const queue = [...readUserSyncQueue(userId, storage), op];
  writeUserSyncQueue(userId, queue, storage);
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
  settledIds: ReadonlySet<string> | readonly string[],
  storage?: StorageLike
): QueuedSyncOperation[] {
  const idSet = settledIds instanceof Set ? settledIds : new Set(settledIds);
  const next = readUserSyncQueue(userId, storage).filter((op) => !idSet.has(op.opId));
  writeUserSyncQueue(userId, next, storage);
  return next;
}

export function markQueuedOperationsRetry(
  userId: string,
  opIds: ReadonlySet<string> | readonly string[],
  errorMessage: string,
  now: number = Date.now(),
  storage?: StorageLike
): QueuedSyncOperation[] {
  const idSet = opIds instanceof Set ? opIds : new Set(opIds);
  const next = readUserSyncQueue(userId, storage).map((op) =>
    idSet.has(op.opId)
      ? {
          ...op,
          attempts: op.attempts + 1,
          nextRetryAt: now + computeSyncRetryDelayMs(op.attempts + 1),
          lastError: errorMessage,
        }
      : op
  );
  writeUserSyncQueue(userId, next, storage);
  return next;
}

export function purgeUserSyncCache(userId: string, storage?: StorageLike): void {
  const store = resolveStorage(storage);
  if (!store || !userId) return;
  try {
    store.removeItem(queueKey(userId));
    store.removeItem(metaKey(userId));
    if (store.getItem(ACTIVE_OWNER_KEY) === userId) {
      store.removeItem(ACTIVE_OWNER_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function purgeOtherUsersSyncCaches(keepUserId: string, storage?: StorageLike): number {
  const store = resolveStorage(storage);
  if (!store) return 0;
  try {
    const toRemove: string[] = [];
    for (let i = 0; i < store.length; i += 1) {
      const k = store.key(i);
      if (!k) continue;
      if (k.startsWith(QUEUE_PREFIX) && k !== queueKey(keepUserId)) {
        toRemove.push(k);
      } else if (k.startsWith(META_PREFIX) && k !== metaKey(keepUserId)) {
        toRemove.push(k);
      }
    }
    for (const k of toRemove) {
      store.removeItem(k);
    }
    // The kept user becomes the active sync owner on this device.
    setActiveSyncOwner(keepUserId, store);
    return toRemove.length;
  } catch {
    // Ignore storage errors
    return 0;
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
      } else if (op.payload.saved) {
      const exists = items.some(
        (i) =>
          i.itemType === 'bookmark' &&
          i.contentId === op.payload.contentId &&
          (i.anchorId ?? '') === op.payload.anchorId
      );
      if (!exists) {
        items = [
          ...items,
          {
            itemType: 'bookmark',
            id: `pending:${op.opId}`,
            contentKind: op.payload.contentKind,
            contentId: op.payload.contentId,
            facultyId: null,
            anchorId: op.payload.anchorId,
            label: op.payload.label,
            body: '',
            conflictParentId: null,
            version: 0,
            updatedAt: op.clientUpdatedAt,
          },
        ];
      }
      }
    } else if (op.entityType === 'lesson_note' && op.opKind === 'delete' && op.payload.noteId) {
      items = items.filter((i) => !(i.itemType === 'note' && i.id === op.payload.noteId));
    } else if (op.entityType === 'lesson_note' && op.opKind === 'upsert') {
      const noteId = op.payload.noteId;
      const existingIdx = noteId ? items.findIndex((i) => i.itemType === 'note' && i.id === noteId) : -1;
      if (existingIdx >= 0) {
        items = items.map((i, idx) =>
          idx === existingIdx ? { ...i, body: op.payload.body ?? i.body, updatedAt: op.clientUpdatedAt } : i
        );
      } else {
        items = [
          ...items,
          {
            itemType: 'note',
            id: noteId ?? `pending:${op.opId}`,
            contentKind: 'note',
            contentId: op.payload.contentId,
            facultyId: null,
            anchorId: '',
            label: '',
            body: op.payload.body ?? '',
            conflictParentId: null,
            version: 0,
            updatedAt: op.clientUpdatedAt,
          },
        ];
      }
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
