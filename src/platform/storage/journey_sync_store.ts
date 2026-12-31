import { getSafe, removeSafe, setSafe } from './safe_storage';

export const GUEST_JOURNEY_STORAGE_KEY = 'omran_journey_v1';

const USER_CACHE_PREFIX = 'omran_journey_user_v1::';
const USER_OPS_PREFIX = 'omran_journey_ops_v1::';
const USER_META_PREFIX = 'omran_journey_meta_v1::';

const SCOPED_PREFIXES = [USER_CACHE_PREFIX, USER_OPS_PREFIX, USER_META_PREFIX] as const;

export interface JourneySyncMeta {
  serverSeq: number;
  lastSyncedAt: string | null;
  migrationDismissed?: boolean;
  preferencesRevision?: string;
  studyRevision?: string;
}

export interface StoredJourneyAttemptOp {
  attemptId: string;
  itemId: string;
  slot: number;
  ok: boolean;
  mode: 'lesson' | 'placement' | 'review' | 'sprint';
  answeredAt: string;
  sprintGoal?: 'exam' | 'engineer' | 'graduate';
  sprintScore?: number;
}

function userCacheKey(userId: string): string {
  return `${USER_CACHE_PREFIX}${userId}`;
}

function userOpsKey(userId: string): string {
  return `${USER_OPS_PREFIX}${userId}`;
}

function userMetaKey(userId: string): string {
  return `${USER_META_PREFIX}${userId}`;
}

export function readJourneyUserCache(userId: string): unknown | null {
  const raw = getSafe(userCacheKey(userId));
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function writeJourneyUserCache(userId: string, progress: unknown): boolean {
  try {
    return setSafe(userCacheKey(userId), JSON.stringify(progress));
  } catch {
    return false;
  }
}

export function readJourneyPendingOps(userId: string): StoredJourneyAttemptOp[] {
  const raw = getSafe(userOpsKey(userId));
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredJourneyAttemptOp[]) : [];
  } catch {
    return [];
  }
}

export function writeJourneyPendingOps(
  userId: string,
  ops: readonly StoredJourneyAttemptOp[]
): boolean {
  try {
    return setSafe(userOpsKey(userId), JSON.stringify(ops));
  } catch {
    return false;
  }
}

export function readJourneySyncMeta(userId: string): JourneySyncMeta {
  const raw = getSafe(userMetaKey(userId));
  if (!raw) return { serverSeq: 0, lastSyncedAt: null };
  try {
    const parsed = JSON.parse(raw) as Partial<JourneySyncMeta>;
    return {
      serverSeq:
        typeof parsed.serverSeq === 'number' && Number.isFinite(parsed.serverSeq)
          ? Math.max(0, Math.floor(parsed.serverSeq))
          : 0,
      lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : null,
      migrationDismissed: Boolean(parsed.migrationDismissed),
      preferencesRevision: typeof parsed.preferencesRevision === 'string' ? parsed.preferencesRevision : undefined,
      studyRevision: typeof parsed.studyRevision === 'string' ? parsed.studyRevision : undefined,
    };
  } catch {
    return { serverSeq: 0, lastSyncedAt: null };
  }
}

export function writeJourneySyncMeta(userId: string, meta: JourneySyncMeta): boolean {
  try {
    return setSafe(userMetaKey(userId), JSON.stringify(meta));
  } catch {
    return false;
  }
}

export function readGuestJourneyRaw(): unknown | null {
  const raw = getSafe(GUEST_JOURNEY_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function writeGuestJourneyRaw(progress: unknown): boolean {
  try {
    return setSafe(GUEST_JOURNEY_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    return false;
  }
}

export function clearGuestJourneyCache(): boolean {
  return removeSafe(GUEST_JOURNEY_STORAGE_KEY);
}

/**
 * Known account-scoped key prefixes across the platform. Any localStorage key
 * ending with `::${userId}` or containing `::${userId}::` is owned by that
 * account and purged on logout, session revocation, or account deletion.
 */
export const ACCOUNT_SCOPED_STORAGE_PREFIXES = [
  USER_CACHE_PREFIX,
  USER_OPS_PREFIX,
  USER_META_PREFIX,
  'omran_journey_focus_v1::',
  'omran_journey_motivation_v1::',
  'omran_journey_city_v1::',
  'omran_journey_planner_v1::',
  'omran_journey_practice_v1::',
  'omran_journey_speed_v1::',
  'omran_journey_audio_v1::',
  'omran_journey_backup_meta_v1::',
  'omran_journey_arshad_bridge_v1::',
  'omran_arshad_1264_history_v1::',
  'omran_arshad_timed_exam_v1::',
  'omran_arshad_audit_notes_v1::',
  'omran_arshad_mock_sim_history_v1::',
  'omran_arshad_mock_sim_seen_v1::',
  'omran_custom_exam_draft_v1::',
  'omran_custom_exam_report_v1::',
  'omran_konkoor_reverse_v1::',
  'omran_konkoor_reverse_quiz_draft_v1::',
  'daneshkade_study_note_draft_v1::',
] as const;

/**
 * Removes ALL account-scoped local caches, drafts, exam history, and note
 * drafts for a single user (logout, revocation, deletion) so shared browsers
 * retain zero personal academic data after sign-out.
 */
export function purgeJourneyUserCache(userId: string): void {
  if (!userId) return;
  removeSafe(userCacheKey(userId));
  removeSafe(userOpsKey(userId));
  removeSafe(userMetaKey(userId));

  try {
    if (typeof window === 'undefined' || !('localStorage' in window)) return;
    const exactSuffix = `::${userId}`;
    const midSegment = `::${userId}::`;
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (!key) continue;
      if (key.endsWith(exactSuffix) || key.includes(midSegment)) {
        keysToRemove.push(key);
      }
    }
    for (const key of keysToRemove) {
      removeSafe(key);
    }
  } catch {
    // Ignore storage access errors in restricted iframes/private browsing
  }
}

/**
 * Remove other accounts’ synced caches. A background account switch must
 * not erase offline work still waiting for that account to sign in again.
 */
export function purgeOtherJourneyUserCaches(keepUserId: string): void {
  try {
    if (typeof window === 'undefined' || !('localStorage' in window)) return;
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (!key) continue;
      for (const prefix of SCOPED_PREFIXES) {
        if (key.startsWith(prefix)) {
          const owner = key.slice(prefix.length);
          if (owner !== keepUserId) {
            const meta = readJourneySyncMeta(owner);
            if (!meta.preferencesRevision && !meta.studyRevision && !readJourneyPendingOps(owner).length) {
              keysToRemove.push(key);
            }
          }
          break;
        }
      }
    }
    for (const key of keysToRemove) {
      removeSafe(key);
    }
  } catch {
    // Ignore storage access errors in restricted iframes/private browsing
  }
}

// An interrupted session belongs to its original owner. Never guess ownership
// for an old unscoped key on a shared browser.
export function journeyKey(key: string, owner?: string | null) {
  return owner ? `${key}::${owner}` : key;
}

export function readJourneyDraft(key: string): unknown {
  try { return JSON.parse(getSafe(key) ?? 'null'); } catch { return null; }
}
