import { useCallback, useEffect, useRef, useState } from 'react';
import {
  apiGetJourneyState,
  apiMigrateGuestJourney,
  apiSyncJourney,
} from '../../platform/account_api';
import {
  clearGuestJourneyCache,
  readGuestJourneyRaw,
  readJourneyPendingOps,
  readJourneySyncMeta,
  readJourneyUserCache,
  writeGuestJourneyRaw,
  writeJourneyPendingOps,
  writeJourneySyncMeta,
  writeJourneyUserCache,
} from '../../platform/journey_sync_store';
import { readProgress, validateJourney, type Progress } from '../../lib/journey/progress';
import {
  applyAttemptEvents,
  createJourneyAttemptId,
  mergeJourneyProgress,
  type JourneyAttemptEvent,
} from '../../lib/journey/sync_merge';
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
  commitProgress: (next: Progress, attempt?: JourneyAttemptEvent) => void;
  retrySync: () => Promise<void>;
  dismissConflictNotice: () => void;
}

export function useJourneySync(): UseJourneySyncResult {
  const session = useOptionalAccountSession();
  const isSignedIn = session?.status === 'signed_in' && Boolean(session.user?.id);
  const authEnabled = Boolean(session?.authEnabled);
  const userId = isSignedIn ? session!.user!.id : null;
  const accountEmail = isSignedIn ? session!.user!.email : null;
  const isOnline = session?.isOnline ?? (typeof navigator === 'undefined' ? true : navigator.onLine);

  const [progress, setProgress] = useState<Progress | null>(() => readProgress());
  const [syncPhase, setSyncPhase] = useState<JourneySyncPhase>('guest');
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
  userIdRef.current = userId;

  const flushUserSync = useCallback(
    async (
      targetUserId: string,
      preferences?: { goal: Progress['goal']; target: Progress['target']; specialty: Progress['specialty']; startAt?: string }
    ) => {
      if (syncingRef.current) return;
      const ops = readJourneyPendingOps(targetUserId);
      if (ops.length === 0 && !preferences) {
        setPendingCount(0);
        setSyncPhase(isOnline ? 'synced' : 'offline');
        return;
      }
      if (!isOnline) {
        setPendingCount(ops.length);
        setSyncPhase('offline');
        return;
      }

      syncingRef.current = true;
      setSyncPhase('syncing');
      setSyncError(null);
      try {
        const meta = readJourneySyncMeta(targetUserId);
        const res = await apiSyncJourney({
          baseServerSeq: meta.serverSeq || undefined,
          preferences,
          clientUpdatedAt: new Date().toISOString(),
          pendingAttempts: ops,
        });

        if (userIdRef.current !== targetUserId) return;

        if (!res.ok) {
          setSyncPhase(res.status === 0 ? 'offline' : 'error');
          setSyncError(res.message || 'Sync request failed');
          setPendingCount(readJourneyPendingOps(targetUserId).length);
          return;
        }

        const acked = new Set([...res.data.appliedAttemptIds, ...res.data.duplicateAttemptIds]);
        const remaining = readJourneyPendingOps(targetUserId).filter((op) => !acked.has(op.attemptId));
        writeJourneyPendingOps(targetUserId, remaining);
        writeJourneySyncMeta(targetUserId, {
          ...meta,
          serverSeq: res.data.state.serverSeq,
          lastSyncedAt: res.data.serverTime,
        });
        setPendingCount(remaining.length);
        setLastSyncedAt(res.data.serverTime);
        if (res.data.conflictMerged) {
          setConflictMergedNotice(true);
        }

        const serverValidated = validateJourney(res.data.state.progress);
        if (serverValidated) {
          const merged = remaining.length > 0 ? applyAttemptEvents(serverValidated, remaining) : serverValidated;
          const saved = writeJourneyUserCache(targetUserId, merged);
          if (!saved) setStorageWarning(true);
          setProgress(merged);
        }
        setSyncPhase(remaining.length > 0 ? 'pending' : 'synced');
      } finally {
        syncingRef.current = false;
      }
    },
    [isOnline]
  );

  // Hydrate whenever auth identity changes
  useEffect(() => {
    let cancelled = false;

    if (!userId) {
      setProgress(readProgress());
      setSyncPhase('guest');
      setPendingCount(0);
      setLastSyncedAt(null);
      setSyncError(null);
      setGuestCandidate(null);
      setMigrationError(null);
      setMigrationSummary(null);
      setConflictMergedNotice(false);
      return;
    }

    const cached = validateJourney(readJourneyUserCache(userId));
    const pendingOps = readJourneyPendingOps(userId);
    const meta = readJourneySyncMeta(userId);
    setProgress(cached);
    setPendingCount(pendingOps.length);
    setLastSyncedAt(meta.lastSyncedAt);
    setSyncError(null);
    setMigrationError(null);
    setMigrationSummary(null);

    const rawGuest = validateJourney(readGuestJourneyRaw());
    if (rawGuest && !meta.migrationDismissed && (Object.keys(rawGuest.records).length > 0 || rawGuest.xp > 0)) {
      setGuestCandidate(rawGuest);
    } else {
      setGuestCandidate(null);
    }

    if (!isOnline) {
      setSyncPhase(pendingOps.length > 0 ? 'offline' : 'synced');
      return;
    }

    setSyncPhase('loading');
    void apiGetJourneyState().then((res) => {
      if (cancelled || userIdRef.current !== userId) return;
      if (!res.ok) {
        setSyncPhase(res.status === 0 ? 'offline' : 'error');
        setSyncError(res.message || 'Unable to load journey progress');
        return;
      }

      const serverState = res.data.state;
      const serverProgress = serverState ? validateJourney(serverState.progress) : null;
      if (serverState) {
        writeJourneySyncMeta(userId, {
          ...readJourneySyncMeta(userId),
          serverSeq: serverState.serverSeq,
          lastSyncedAt: res.data.serverTime,
        });
        setLastSyncedAt(res.data.serverTime);
      }

      const queuedNow = readJourneyPendingOps(userId);
      if (queuedNow.length > 0) {
        const merged = serverProgress
          ? applyAttemptEvents(serverProgress, queuedNow)
          : cached
            ? mergeJourneyProgress(null, cached)
            : null;
        if (merged) {
          writeJourneyUserCache(userId, merged);
          setProgress(merged);
        }
        void flushUserSync(userId);
      } else {
        if (serverProgress) {
          const merged = cached ? mergeJourneyProgress(cached, serverProgress) : serverProgress;
          writeJourneyUserCache(userId, merged);
          setProgress(merged);
        }
        setSyncPhase('synced');
      }
    });

    return () => {
      cancelled = true;
    };
  }, [userId, isOnline, flushUserSync]);

  // Auto-flush queued operations when coming back online
  useEffect(() => {
    if (userId && isOnline && pendingCount > 0 && !syncingRef.current) {
      void flushUserSync(userId);
    }
  }, [userId, isOnline, pendingCount, flushUserSync]);

  const commitProgress = useCallback(
    (next: Progress, attempt?: JourneyAttemptEvent) => {
      setProgress(next);

      if (!userId) {
        const ok = writeGuestJourneyRaw(next);
        setStorageWarning(!ok);
        setSyncPhase('guest');
        return;
      }

      const ok = writeJourneyUserCache(userId, next);
      setStorageWarning(!ok);

      if (attempt) {
        const ops = [...readJourneyPendingOps(userId), attempt];
        writeJourneyPendingOps(userId, ops);
        setPendingCount(ops.length);
        void flushUserSync(userId);
      } else {
        void flushUserSync(userId, {
          goal: next.goal,
          target: next.target,
          specialty: next.specialty,
          startAt: next.startAt,
        });
      }
    },
    [userId, flushUserSync]
  );

  const retrySync = useCallback(async () => {
    if (!userId) return;
    await flushUserSync(userId);
  }, [userId, flushUserSync]);

  const handleConfirmMigration = useCallback(() => {
    if (!userId || !guestCandidate || migrationBusy) return;
    setMigrationBusy(true);
    setMigrationError(null);
    void apiMigrateGuestJourney({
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
      if (res.data.confirmed) {
        clearGuestJourneyCache();
      }
      const serverValidated = validateJourney(res.data.state.progress);
      if (serverValidated) {
        writeJourneyUserCache(userId, serverValidated);
        setProgress(serverValidated);
      }
      const meta = readJourneySyncMeta(userId);
      writeJourneySyncMeta(userId, {
        ...meta,
        serverSeq: res.data.state.serverSeq,
        lastSyncedAt: res.data.serverTime,
        migrationDismissed: true,
      });
      setLastSyncedAt(res.data.serverTime);
      setSyncPhase('synced');
      setMigrationSummary(
        `+${res.data.summary.addedRecords} · +${res.data.summary.xpDelta} XP`
      );
    });
  }, [userId, guestCandidate, migrationBusy]);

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
    retrySync,
    dismissConflictNotice: () => setConflictMergedNotice(false),
  };
}
