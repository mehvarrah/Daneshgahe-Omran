import { useCallback, useEffect, useRef, useState } from 'react';
import {
  apiGetJourneyState,
  apiMigrateGuestJourney,
  apiSyncJourney,
} from '../../platform/storage/account_api';
import {
  clearGuestJourneyCache,
  GUEST_JOURNEY_STORAGE_KEY,
  type JourneySyncMeta,
  readJourneyDraft,
  readJourneyPendingOps,
  readJourneySyncMeta,
  readJourneyUserCache,
  writeGuestJourneyRaw,
  writeJourneyPendingOps,
  writeJourneySyncMeta,
  writeJourneyUserCache,
} from '../../platform/storage/journey_sync_store';
import { legacyBookmarkRecords, readBookmarks } from '../../lib/journey/session_bookmarks';
import { initialProgress, readProgress, validateJourney, type Progress } from '../../lib/journey/progress';
import {
  applyAttemptEvents,
  mergeJourneyProgress,
  createJourneyAttemptId,
  type JourneyAttemptEvent,
} from '../../lib/journey/sync_merge';
import { getSafe, setSafe, removeSafe } from '../../platform/storage/safe_storage';
import { readMasteryStore } from '../../lib/journey/mastery_engine';
import { readArshadHistory } from '../../lib/journey/arshad_1264_engine';
import { focusStorageKey, focusDraftSchema } from '../../lib/journey/focus';
import { mergeStudy } from '../../lib/journey/study_records';
import { useOptionalAccountSession } from '../account/AccountSessionContext';

export type JourneySyncPhase =
  | 'guest'
  | 'loading'
  | 'syncing'
  | 'synced'
  | 'offline'
  | 'pending'
  | 'error';

export interface GuestMigrationState {
  recordCount: number;
  xp: number;
  busy: boolean;
  error: string | null;
  doneSummary: string | null;
  onConfirm: () => void;
  onDismiss: () => void;
}

export interface UseJourneySyncResult {
  progress: Progress | null;
  isSignedIn: boolean;
  authEnabled: boolean;
  accountEmail: string | null;
  syncPhase: JourneySyncPhase;
  pendingCount: number;
  lastSyncedAt: string | null;
  syncError: string | null;
  conflictMergedNotice: boolean;
  storageWarning: boolean;
  guestMigration: GuestMigrationState | null;
  commitProgress: (next: Progress, attempt?: JourneyAttemptEvent | JourneyAttemptEvent[]) => void;
  restoreBackupProgress: (incoming: Progress) => Promise<{ ok: boolean; error?: string }>;
  retrySync: () => Promise<void>;
  dismissConflictNotice: () => void;
}

function readGuest(forTransfer = false): Progress | null {
  const guest = readProgress();
  if (!getSafe('omran_journey_legacy_transferred_v1')) {
    const saved = legacyBookmarkRecords(readBookmarks(null)).filter(old =>
      !guest?.study?.bookmarks?.some(mark => mark.id === old.id && mark.slot === old.slot));
    if (saved.length) {
      const study = guest?.study ?? { notebook: readMasteryStore(), history: readArshadHistory() };
      return { ...(guest ?? initialProgress('exam', 4)), study: mergeStudy(study, { bookmarks: saved }) };
    }
  }
  if (guest?.study || getSafe('omran_journey_legacy_transferred_v1')) return guest;
  // Signed-in v1 users could have a notebook without a guest profile. Only
  // offer these unowned records for explicit import. Preserve invalid saves.
  if (!guest && (!forTransfer || getSafe(GUEST_JOURNEY_STORAGE_KEY) !== null)) return null;
  const study = { notebook: readMasteryStore(), history: readArshadHistory() };
  if (!study.notebook.mistakes.length && !study.notebook.evidence.length && !study.history.length) return guest;
  return { ...(guest ?? initialProgress('exam', 4)), study };
}

function preferences(p: Progress) {
  return { examDate: p.examDate, goal: p.goal, target: p.target, specialty: p.specialty, startAt: p.startAt, best: p.best };
}

function pending(meta: JourneySyncMeta, count: number) {
  return count + Number(Boolean(meta.preferencesRevision || meta.studyRevision));
}

export function useJourneySync(): UseJourneySyncResult {
  const session = useOptionalAccountSession();
  const isSignedIn = session?.status === 'signed_in' && Boolean(session.user?.id);
  const authEnabled = Boolean(session?.authEnabled);
  const userId = isSignedIn ? session!.user!.id : null;
  const accountEmail = isSignedIn ? session!.user!.email : null;
  const isOnline = session?.isOnline ?? (typeof navigator === 'undefined' ? true : navigator.onLine);

  const [progress, setProgress] = useState<Progress | null>(() =>
    userId ? validateJourney(readJourneyUserCache(userId)) : readGuest()
  );
  const [syncPhase, setSyncPhase] = useState<JourneySyncPhase>(userId ? 'loading' : 'guest');
  const [pendingCount, setPendingCount] = useState(0);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [conflictMergedNotice, setConflictMergedNotice] = useState(false);
  const [storageWarning, setStorageWarning] = useState(false);
  const [guestCandidate, setGuestCandidate] = useState<Progress | null>(null);
  const [migrationBusy, setMigrationBusy] = useState(false);
  const [migrationError, setMigrationError] = useState<string | null>(null);
  const [migrationSummary, setMigrationSummary] = useState<string | null>(null);

  const syncingRef = useRef(false);
  const userIdRef = useRef<string | null>(userId);
  useEffect(() => {
    userIdRef.current = userId;
    return () => { userIdRef.current = null; };
  }, [userId]);

  // Reload guest/cloud-synced Journey state immediately after Cloud SQL restores localStorage.
  useEffect(() => {
    if (userId || typeof window === 'undefined') return;
    const onCloudRestored = () => {
      const next = readGuest();
      if (next) setProgress(next);
    };
    window.addEventListener('omran:cloud-state-restored', onCloudRestored);
    return () => window.removeEventListener('omran:cloud-state-restored', onCloudRestored);
  }, [userId]);

  // Acknowledge only the revisions actually sent. A new answer or goal may
  // have been saved while the request was in flight.
  const acceptSnapshot = useCallback((
    uid: string, snapshot: Progress, serverSeq: number, serverTime: string,
    sent?: JourneySyncMeta, acknowledged: string[] = []
  ) => {
    const meta = readJourneySyncMeta(uid);
    if (serverSeq < meta.serverSeq) {
      setSyncPhase(pending(meta, readJourneyPendingOps(uid).length) ? 'pending' : 'synced');
      return;
    }
    if (sent?.preferencesRevision === meta.preferencesRevision) delete meta.preferencesRevision;
    if (sent?.studyRevision === meta.studyRevision) delete meta.studyRevision;
    const ids = new Set(acknowledged);
    const queued = readJourneyPendingOps(uid).filter(e => !ids.has(e.attemptId));
    const local = validateJourney(readJourneyUserCache(uid));
    // Keep previously unqueued v1 records on initial hydration. During a
    // write, replay only unacknowledged events over the authoritative result.
    const base = !sent && !queued.length && local ? mergeJourneyProgress(local, snapshot) : snapshot;
    const merged = applyAttemptEvents(base, queued,
      meta.preferencesRevision && local ? preferences(local) : undefined);
    if (local) {
      if (base === snapshot) merged.study = mergeStudy(merged.study, local.study);
      if (!sent && !queued.length && local.placed.some(id => !snapshot.placed.includes(id))) {
        meta.studyRevision ??= createJourneyAttemptId();
      }
      merged.placed = [...new Set([...merged.placed, ...local.placed])];
    }
    const saved = writeJourneyUserCache(uid, merged)
      && writeJourneyPendingOps(uid, queued)
      && writeJourneySyncMeta(uid, { ...meta, serverSeq, lastSyncedAt: serverTime });
    setStorageWarning(!saved);
    setProgress(merged);
    setLastSyncedAt(serverTime);
    const count = pending(meta, queued.length);
    setPendingCount(count);
    setSyncPhase(count ? 'pending' : 'synced');
    return saved && count > 0;
  }, []);

  const flushUserSync = useCallback(async (uid: string) => {
    if (syncingRef.current || userIdRef.current !== uid) return;
    if (!isOnline) { setSyncPhase('offline'); return; }
    syncingRef.current = true;
    setSyncPhase('syncing');
    setSyncError(null);
    try {
      while (userIdRef.current === uid) {
        const ops = readJourneyPendingOps(uid).slice(0, 200);
        const meta = readJourneySyncMeta(uid);
        const local = validateJourney(readJourneyUserCache(uid));
        const res = await apiSyncJourney({
          expectedUserId: uid,
          baseServerSeq: meta.serverSeq,
          preferences: meta.preferencesRevision && local ? preferences(local) : undefined,
          study: meta.studyRevision ? local?.study : undefined,
          placed: local?.placed.length ? local.placed : undefined,
          clientUpdatedAt: new Date().toISOString(),
          pendingAttempts: ops,
        });
        if (userIdRef.current !== uid) return;
        const validated = res.ok && validateJourney(res.data.state.progress);
        if (!res.ok || !validated) {
          setSyncPhase(!res.ok && res.status === 0 ? 'offline' : 'error');
          setSyncError(!res.ok ? res.message : 'Invalid Journey response');
          return;
        }
        if (res.data.conflictMerged) setConflictMergedNotice(true);
        const more = acceptSnapshot(uid, validated, res.data.state.serverSeq, res.data.serverTime,
          meta, [...res.data.appliedAttemptIds, ...res.data.duplicateAttemptIds]);
        if (!more) return;
      }
    } finally {
      syncingRef.current = false;
    }
  }, [isOnline, acceptSnapshot]);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    const meta = readJourneySyncMeta(userId);
    const count = pending(meta, readJourneyPendingOps(userId).length);
    setPendingCount(count);
    setLastSyncedAt(meta.lastSyncedAt);
    const guest = readGuest(true);
    if (guest && !meta.migrationDismissed && (Object.keys(guest.records).length || guest.xp || guest.placed.length ||
        guest.study?.bookmarks?.some(b => b.saved) || guest.study?.focus?.length || guest.study?.history?.length ||
        guest.study?.notebook?.mistakes.length || guest.study?.notebook?.evidence.length ||
        guest.study?.mockHistory?.length || guest.study?.motivation?.claimedRewardIds.length ||
        guest.study?.city?.savedBridge || guest.study?.city?.unlockedLandmarkIds.length)) setGuestCandidate(guest);
    if (!isOnline) { setSyncPhase('offline'); return; }
    if (count) { void flushUserSync(userId); return; }
    setSyncPhase('loading');
    void apiGetJourneyState(userId).then(res => {
      if (cancelled || syncingRef.current || userIdRef.current !== userId) return;
      if (!res.ok) {
        setSyncPhase(res.status === 0 ? 'offline' : 'error');
        setSyncError(res.message);
        return;
      }
      const state = res.data.state;
      if (!state) {
        const cached = validateJourney(readJourneyUserCache(userId));
        if (cached?.placed.length || cached?.study) {
          writeJourneySyncMeta(userId, { ...readJourneySyncMeta(userId),
            studyRevision: createJourneyAttemptId(), preferencesRevision: createJourneyAttemptId() });
          void flushUserSync(userId);
        } else setSyncPhase('synced');
        return;
      }
      const validated = validateJourney(state.progress);
      if (!validated) {
        setSyncPhase('error');
        setSyncError('Invalid Journey response');
        return;
      }
      if (acceptSnapshot(userId, validated, state.serverSeq, res.data.serverTime)) void flushUserSync(userId);
    });
    return () => { cancelled = true; };
  }, [userId, isOnline, flushUserSync, acceptSnapshot]);

  const commitProgress = useCallback((next: Progress, attempt?: JourneyAttemptEvent | JourneyAttemptEvent[]) => {
    // A focus interval and a timed exam can finish during the same render.
    // Keep both writes even if each callback received the previous snapshot.
    if (next.study !== progress?.study) {
      const current = userId ? validateJourney(readJourneyUserCache(userId)) : readProgress();
      if (current?.study) next = { ...next, study: mergeStudy(current.study, next.study) };
    }
    setProgress(next);
    if (!userId) {
      setStorageWarning(!writeGuestJourneyRaw(next));
      return;
    }
    const events = attempt ? (Array.isArray(attempt) ? attempt : [attempt]) : [];
    const ops = [...readJourneyPendingOps(userId), ...events];
    const meta = readJourneySyncMeta(userId);
    if (!progress || JSON.stringify(preferences(progress)) !== JSON.stringify(preferences(next))) {
      meta.preferencesRevision = createJourneyAttemptId();
    }
    if (next.study !== progress?.study) meta.studyRevision = createJourneyAttemptId();
    const saved = writeJourneyUserCache(userId, next)
      && writeJourneyPendingOps(userId, ops) && writeJourneySyncMeta(userId, meta);
    setStorageWarning(!saved);
    setPendingCount(pending(meta, ops.length));
    if (saved) void flushUserSync(userId);
  }, [userId, flushUserSync, progress]);

  useEffect(() => {
    if (!userId || !progress || syncPhase === 'loading') return;
    const saved = legacyBookmarkRecords(readBookmarks(userId)).filter(old =>
      !progress.study?.bookmarks?.some(mark => mark.id === old.id && mark.slot === old.slot));
    if (saved.length) commitProgress({ ...progress, study: mergeStudy(progress.study, { bookmarks: saved }) });
  }, [progress, userId, syncPhase, commitProgress]);

  const retrySync = useCallback(async () => {
    if (userId) await flushUserSync(userId);
  }, [userId, flushUserSync]);

  useEffect(() => {
    if (!userId || !isOnline || !pendingCount || (syncPhase !== 'offline' && syncPhase !== 'pending')) return;
    const retry = window.setTimeout(() => void flushUserSync(userId), 5000);
    return () => window.clearTimeout(retry);
  }, [userId, isOnline, pendingCount, syncPhase, flushUserSync]);

  // Flush any pending answers or study updates when the tab is hidden or closing.
  useEffect(() => {
    if (!userId || !isOnline) return;
    const flushIfPending = () => {
      const meta = readJourneySyncMeta(userId);
      const count = pending(meta, readJourneyPendingOps(userId).length);
      if (count > 0) void flushUserSync(userId);
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushIfPending();
    };
    window.addEventListener('pagehide', flushIfPending);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', flushIfPending);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [userId, isOnline, flushUserSync]);

  const handleConfirmMigration = useCallback(() => {
    if (!userId || !guestCandidate || migrationBusy) return;
    if (JSON.stringify(readGuest(true)) !== JSON.stringify(guestCandidate)) {
      setGuestCandidate(readGuest(true));
      return;
    }
    setMigrationBusy(true);
    setMigrationError(null);
    void apiMigrateGuestJourney({
      expectedUserId: userId,
      migrationId: `guest_${createJourneyAttemptId()}`,
      guestProgress: guestCandidate,
      clientUpdatedAt: new Date().toISOString(),
    }).then((res) => {
      setMigrationBusy(false);
      if (userIdRef.current !== userId) return;
      if (!res.ok) {
        setMigrationError(res.message || 'Migration failed');
        return;
      }
      const validated = validateJourney(res.data.state.progress);
      if (!res.data.confirmed || !validated) {
        setMigrationError('Migration not confirmed');
        return;
      }
      if (JSON.stringify(readGuest(true)) === JSON.stringify(guestCandidate)) {
        // Keep old browser keys intact but do not offer them to the next owner.
        if (guestCandidate.study) setSafe('omran_journey_legacy_transferred_v1', '1');
        const guestTimer = focusDraftSchema.safeParse(readJourneyDraft(focusStorageKey)).data;
        if (guestTimer?.state === 'done' && validated.study?.focus?.some(f => f.id === guestTimer.id)) {
          removeSafe(focusStorageKey);
        }
        clearGuestJourneyCache();
      }
      acceptSnapshot(userId, validated, res.data.state.serverSeq, res.data.serverTime);
      writeJourneySyncMeta(userId, { ...readJourneySyncMeta(userId), migrationDismissed: true });
      setMigrationSummary(
        `+${res.data.summary.addedRecords} · +${res.data.summary.xpDelta} XP`
      );
    });
  }, [userId, guestCandidate, migrationBusy, acceptSnapshot]);

  const handleDismissMigration = useCallback(() => {
    if (userId) {
      const meta = readJourneySyncMeta(userId);
      writeJourneySyncMeta(userId, { ...meta, migrationDismissed: true });
    }
    setGuestCandidate(null);
    setMigrationError(null);
    setMigrationSummary(null);
  }, [userId]);

  const guestMigration: GuestMigrationState | null =
    isSignedIn && guestCandidate
      ? {
          recordCount: Object.keys(guestCandidate.records).length,
          xp: guestCandidate.xp,
          busy: migrationBusy,
          error: migrationError,
          doneSummary: migrationSummary,
          onConfirm: handleConfirmMigration,
          onDismiss: handleDismissMigration,
        }
      : null;

  const restoreBackupProgress = useCallback(
    async (incoming: Progress): Promise<{ ok: boolean; error?: string }> => {
      const validatedIncoming = validateJourney(incoming);
      if (!validatedIncoming) {
        return { ok: false, error: 'Invalid backup payload' };
      }
      if (!userId) {
        const current = readGuest() ?? progress ?? initialProgress('exam', 4);
        const merged = mergeJourneyProgress(current, validatedIncoming);
        merged.study = mergeStudy(current.study, validatedIncoming.study);
        setProgress(merged);
        const saved = writeGuestJourneyRaw(merged);
        setStorageWarning(!saved);
        return saved ? { ok: true } : { ok: false, error: 'Browser storage full' };
      }
      const current = validateJourney(readJourneyUserCache(userId)) ?? progress ?? initialProgress('exam', 4);
      const localMerged = mergeJourneyProgress(current, validatedIncoming);
      localMerged.study = mergeStudy(current.study, validatedIncoming.study);

      if (!isOnline) {
        const meta = readJourneySyncMeta(userId);
        meta.preferencesRevision = createJourneyAttemptId();
        meta.studyRevision = createJourneyAttemptId();
        const saved = writeJourneyUserCache(userId, localMerged) && writeJourneySyncMeta(userId, meta);
        setStorageWarning(!saved);
        setProgress(localMerged);
        setPendingCount(pending(meta, readJourneyPendingOps(userId).length));
        setSyncPhase('offline');
        return saved ? { ok: true } : { ok: false, error: 'Browser storage full' };
      }

      const res = await apiMigrateGuestJourney({
        expectedUserId: userId,
        migrationId: `restore_${createJourneyAttemptId()}`,
        guestProgress: localMerged,
        clientUpdatedAt: new Date().toISOString(),
      });
      if (userIdRef.current !== userId) return { ok: false, error: 'Account changed' };
      if (!res.ok) {
        return { ok: false, error: res.message || 'Server restore sync failed' };
      }
      const validated = validateJourney(res.data.state.progress);
      if (!validated) {
        return { ok: false, error: 'Invalid server response' };
      }
      acceptSnapshot(userId, validated, res.data.state.serverSeq, res.data.serverTime);
      return { ok: true };
    },
    [userId, isOnline, progress, acceptSnapshot]
  );

  return {
    progress,
    isSignedIn,
    authEnabled,
    accountEmail,
    syncPhase,
    pendingCount,
    lastSyncedAt,
    syncError,
    conflictMergedNotice,
    storageWarning,
    guestMigration,
    commitProgress,
    restoreBackupProgress,
    retrySync,
    dismissConflictNotice: () => setConflictMergedNotice(false),
  };
}
