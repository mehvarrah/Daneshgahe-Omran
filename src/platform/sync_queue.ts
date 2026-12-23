import type {
  BookmarkContentKindDto,
  LibraryItemDto,
  SyncPushOperationDto,
} from './account_api';

export const SYNC_QUEUE_PREFIX = 'omran_sync_queue_v1::';
export const SYNC_META_PREFIX = 'omran_sync_meta_v1::';
export const SYNC_ACTIVE_OWNER_KEY = 'omran_sync_active_user_v1';

export type SyncDisplayState =
  | 'local_only'
  | 'pending_sync'
  | 'syncing'
  | 'synced'
  | 'conflict';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  readonly length: number;
  key(index: number): string | null;
}

export interface QueuedSyncOperation {
  opId: string;
  ownerUserId: string;
  entityType: SyncPushOperationDto['entityType'];
  opKind: SyncPushOperationDto['opKind'];
  clientUpdatedAt: string;
  payload: SyncPushOperationDto['payload'];
  attempts: number;
  lastError: string | null;
  nextRetryAt: number;
}

export interface UserSyncMeta {
  ownerUserId: string;
  cursor: number;
  lastSyncedAt: string | null;
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function generateSyncOpId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // RFC 4122 v4 fallback for environments without randomUUID
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/**
 * Deterministic exponential backoff (1s -> 2s -> 4s -> 8s -> 16s -> capped 30s).
 */
export function computeSyncRetryDelayMs(attempts: number): number {
  const safeAttempts = Math.max(0, Math.min(10, Math.floor(attempts)));
  return Math.min(30_000, 1000 * Math.pow(2, safeAttempts));
}

export function getSyncQueueStorageKey(userId: string): string {
  return `${SYNC_QUEUE_PREFIX}${userId}`;
}

export function getSyncMetaStorageKey(userId: string): string {
  return `${SYNC_META_PREFIX}${userId}`;
}

export function readActiveSyncOwner(storage: StorageLike | null = getDefaultStorage()): string | null {
  if (!storage) return null;
  try {
    const val = storage.getItem(SYNC_ACTIVE_OWNER_KEY);
    return val && val.trim().length > 0 ? val.trim() : null;
  } catch {
    return null;
  }
}

export function setActiveSyncOwner(
  userId: string | null,
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage) return;
  try {
    if (!userId) {
      storage.removeItem(SYNC_ACTIVE_OWNER_KEY);
    } else {
      storage.setItem(SYNC_ACTIVE_OWNER_KEY, userId);
    }
  } catch {
    // Storage unavailable (private mode / quota)
  }
}

export function readUserSyncQueue(
  userId: string,
  storage: StorageLike | null = getDefaultStorage()
): QueuedSyncOperation[] {
  if (!storage || !userId) return [];
  try {
    const raw = storage.getItem(getSyncQueueStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Strict owner isolation filter: never surface ops whose ownerUserId !== userId
    return parsed.filter(
      (item): item is QueuedSyncOperation =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof item.opId === 'string' &&
        item.ownerUserId === userId &&
        typeof item.entityType === 'string' &&
        typeof item.opKind === 'string' &&
        typeof item.clientUpdatedAt === 'string' &&
        Boolean(item.payload) &&
        typeof item.payload === 'object'
    );
  } catch {
    return [];
  }
}

export function writeUserSyncQueue(
  userId: string,
  ops: readonly QueuedSyncOperation[],
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage || !userId) return;
  try {
    const owned = ops.filter((op) => op.ownerUserId === userId);
    if (owned.length === 0) {
      storage.removeItem(getSyncQueueStorageKey(userId));
    } else {
      storage.setItem(getSyncQueueStorageKey(userId), JSON.stringify(owned));
    }
  } catch {
    // Ignore storage write errors
  }
}

export function enqueueUserSyncOperation(
  userId: string,
  input: {
    entityType: SyncPushOperationDto['entityType'];
    opKind: SyncPushOperationDto['opKind'];
    payload: SyncPushOperationDto['payload'];
    opId?: string;
    clientUpdatedAt?: string;
  },
  storage: StorageLike | null = getDefaultStorage()
): { op: QueuedSyncOperation; queue: QueuedSyncOperation[] } {
  const existing = readUserSyncQueue(userId, storage);
  const op: QueuedSyncOperation = {
    opId: input.opId ?? generateSyncOpId(),
    ownerUserId: userId,
    entityType: input.entityType,
    opKind: input.opKind,
    clientUpdatedAt: input.clientUpdatedAt ?? new Date().toISOString(),
    payload: input.payload,
    attempts: 0,
    lastError: null,
    nextRetryAt: 0,
  };
  const nextQueue = [...existing, op].slice(-200);
  writeUserSyncQueue(userId, nextQueue, storage);
  return { op, queue: nextQueue };
}

export function removeQueuedOperationsById(
  userId: string,
  opIds: ReadonlySet<string>,
  storage: StorageLike | null = getDefaultStorage()
): QueuedSyncOperation[] {
  const existing = readUserSyncQueue(userId, storage);
  const remaining = existing.filter((op) => !opIds.has(op.opId));
  writeUserSyncQueue(userId, remaining, storage);
  return remaining;
}

export function markQueuedOperationsRetry(
  userId: string,
  opIds: ReadonlySet<string>,
  errorMessage: string,
  nowMs = Date.now(),
  storage: StorageLike | null = getDefaultStorage()
): QueuedSyncOperation[] {
  const existing = readUserSyncQueue(userId, storage);
  const updated = existing.map((op) => {
    if (!opIds.has(op.opId)) return op;
    const nextAttempts = op.attempts + 1;
    return {
      ...op,
      attempts: nextAttempts,
      lastError: errorMessage,
      nextRetryAt: nowMs + computeSyncRetryDelayMs(nextAttempts),
    };
  });
  writeUserSyncQueue(userId, updated, storage);
  return updated;
}

export function readUserSyncMeta(
  userId: string,
  storage: StorageLike | null = getDefaultStorage()
): UserSyncMeta {
  const fallback: UserSyncMeta = { ownerUserId: userId, cursor: 0, lastSyncedAt: null };
  if (!storage || !userId) return fallback;
  try {
    const raw = storage.getItem(getSyncMetaStorageKey(userId));
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<UserSyncMeta>;
    if (parsed.ownerUserId !== userId) return fallback;
    return {
      ownerUserId: userId,
      cursor:
        typeof parsed.cursor === 'number' && Number.isFinite(parsed.cursor) && parsed.cursor >= 0
          ? Math.floor(parsed.cursor)
          : 0,
      lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : null,
    };
  } catch {
    return fallback;
  }
}

export function writeUserSyncMeta(
  meta: UserSyncMeta,
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage || !meta.ownerUserId) return;
  try {
    storage.setItem(getSyncMetaStorageKey(meta.ownerUserId), JSON.stringify(meta));
  } catch {
    // Ignore storage write errors
  }
}

/**
 * Shared-device safeguard: extracts ONLY operations proven to belong to `sessionUserId`.
 * Guarantees User A's pending queue can NEVER be transmitted under User B's session.
 */
export function selectPushableOperationsForUser(
  ops: readonly QueuedSyncOperation[],
  sessionUserId: string,
  maxBatch = 50
): SyncPushOperationDto[] {
  if (!sessionUserId) return [];
  const out: SyncPushOperationDto[] = [];
  for (const op of ops) {
    if (op.ownerUserId !== sessionUserId) continue;
    out.push({
      opId: op.opId,
      entityType: op.entityType,
      opKind: op.opKind,
      clientUpdatedAt: op.clientUpdatedAt,
      payload: op.payload,
    } as SyncPushOperationDto);
    if (out.length >= maxBatch) break;
  }
  return out;
}

/**
 * Shared-device isolation: wipes a specific user's signed-in sync queue & cursor metadata.
 * Intentionally NEVER touches guest `daneshkade_*` localStorage keys.
 */
export function purgeUserSyncCache(
  userId: string,
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage || !userId) return;
  try {
    storage.removeItem(getSyncQueueStorageKey(userId));
    storage.removeItem(getSyncMetaStorageKey(userId));
    if (readActiveSyncOwner(storage) === userId) {
      storage.removeItem(SYNC_ACTIVE_OWNER_KEY);
    }
  } catch {
    // Ignore
  }
}

/**
 * Shared-device isolation on account switch: removes all signed-in sync caches
 * belonging to OTHER users (keeping guest `daneshkade_*` untouched).
 */
export function purgeOtherUsersSyncCaches(
  keepUserId: string | null,
  storage: StorageLike | null = getDefaultStorage()
): number {
  if (!storage) return 0;
  let removed = 0;
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < storage.length; i += 1) {
      const k = storage.key(i);
      if (!k) continue;
      if (k.startsWith(SYNC_QUEUE_PREFIX)) {
        const uid = k.slice(SYNC_QUEUE_PREFIX.length);
        if (!keepUserId || uid !== keepUserId) keysToRemove.push(k);
      } else if (k.startsWith(SYNC_META_PREFIX)) {
        const uid = k.slice(SYNC_META_PREFIX.length);
        if (!keepUserId || uid !== keepUserId) keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      storage.removeItem(k);
      removed += 1;
    }
    if (!keepUserId) {
      storage.removeItem(SYNC_ACTIVE_OWNER_KEY);
    } else {
      storage.setItem(SYNC_ACTIVE_OWNER_KEY, keepUserId);
    }
  } catch {
    // Ignore
  }
  return removed;
}

/**
 * Applies pending offline progress operations as an explicit local overlay
 * (always paired with the «در انتظار ارسال» badge in UI — never labeled «همگام شد»).
 */
export function applyPendingOpsToCompletedSet(
  serverCompletedIds: readonly string[],
  pendingOps: readonly QueuedSyncOperation[]
): Set<string> {
  const next = new Set<string>(serverCompletedIds);
  for (const op of pendingOps) {
    if (op.entityType !== 'lesson_progress') continue;
    const p = op.payload as { contentId: string; status: string };
    if (p.status === 'completed') {
      next.add(p.contentId);
    } else {
      next.delete(p.contentId);
    }
  }
  return next;
}

function inferFacultyFromId(contentId: string): string | null {
  const m = contentId.match(/^f(\d{1,2})_/);
  if (!m) return null;
  const n = Number.parseInt(m[1], 10);
  if (n >= 1 && n <= 13) return `fac${String(n).padStart(2, '0')}`;
  return null;
}

/**
 * Applies pending offline bookmark & note operations (including tombstoned deletes)
 * onto the server library list so the student immediately sees their pending state.
 */
export function applyPendingOpsToLibraryItems(
  serverItems: readonly LibraryItemDto[],
  pendingOps: readonly QueuedSyncOperation[]
): LibraryItemDto[] {
  let items = [...serverItems];
  for (const op of pendingOps) {
    if (op.entityType === 'lesson_bookmark') {
      const p = op.payload as {
        contentKind?: BookmarkContentKindDto;
        contentId: string;
        anchorId?: string;
        label?: string;
        saved?: boolean;
      };
      const kind: BookmarkContentKindDto = p.contentKind ?? 'lesson';
      const anchor = p.anchorId ?? '';
      const isDeleted = op.opKind === 'delete' || p.saved === false;
      items = items.filter(
        (it) =>
          !(
            it.itemType === 'bookmark' &&
            it.contentId === p.contentId &&
            it.contentKind === kind &&
            it.anchorId === anchor
          )
      );
      if (!isDeleted) {
        items.unshift({
          itemType: 'bookmark',
          id: `pending-bm-${op.opId}`,
          contentKind: kind,
          contentId: p.contentId,
          facultyId: inferFacultyFromId(p.contentId),
          anchorId: anchor,
          label: p.label ?? '',
          body: '',
          conflictParentId: null,
          version: 0,
          updatedAt: op.clientUpdatedAt,
        });
      }
    } else if (op.entityType === 'lesson_note') {
      const p = op.payload as {
        contentId: string;
        noteId?: string;
        body?: string;
      };
      if (op.opKind === 'delete') {
        items = items.filter((it) => {
          if (it.itemType !== 'note') return true;
          if (p.noteId) return it.id !== p.noteId;
          return !(it.contentId === p.contentId && it.conflictParentId === null);
        });
      } else {
        const body = (p.body ?? '').trim();
        const existingIdx = items.findIndex(
          (it) =>
            it.itemType === 'note' &&
            it.contentId === p.contentId &&
            it.conflictParentId === null
        );
        if (body.length === 0) {
          if (existingIdx >= 0) items.splice(existingIdx, 1);
        } else if (existingIdx >= 0) {
          items[existingIdx] = {
            ...items[existingIdx],
            body: p.body ?? '',
            updatedAt: op.clientUpdatedAt,
          };
        } else {
          items.unshift({
            itemType: 'note',
            id: `pending-note-${op.opId}`,
            contentKind: 'note',
            contentId: p.contentId,
            facultyId: inferFacultyFromId(p.contentId),
            anchorId: '',
            label: '',
            body: p.body ?? '',
            conflictParentId: null,
            version: 0,
            updatedAt: op.clientUpdatedAt,
          });
        }
      }
    }
  }
  return items;
}

export function buildPendingSyncBackupPayload(
  accountEmail: string,
  pendingOps: readonly QueuedSyncOperation[]
): Record<string, unknown> {
  return {
    schemaVersion: 1,
    exportKind: 'unsynced_pending_operations',
    exportedAt: new Date().toISOString(),
    accountEmail,
    pendingCount: pendingOps.length,
    operations: pendingOps.map((op) => ({
      opId: op.opId,
      entityType: op.entityType,
      opKind: op.opKind,
      clientUpdatedAt: op.clientUpdatedAt,
      payload: op.payload,
    })),
  };
}

export function downloadPendingSyncBackup(
  accountEmail: string,
  pendingOps: readonly QueuedSyncOperation[]
): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const payload = buildPendingSyncBackupPayload(accountEmail, pendingOps);
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `omran-unsynced-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    return true;
  } catch {
    return false;
  }
}
