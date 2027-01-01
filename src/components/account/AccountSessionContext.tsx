import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { readStudyPreferences } from '../../platform/preferences/study_preferences';
import {
  apiCreateSavedProject,
  apiDeleteAccount,
  apiDeleteNoteById,
  apiDeleteSavedProject,
  apiExportAccountData,
  apiForgotPassword,
  apiResendVerification,
  apiGetDashboardSummary,
  apiGetLibraryItems,
  apiGetSavedProject,
  apiGetTodayReview,
  apiListExamAttempts,
  apiListSavedProjects,
  apiListSessions,
  apiLogin,
  apiLogout,
  apiLogoutAll,
  apiPatchProfile,
  apiPutBookmark,
  apiPutLessonProgress,
  apiPutNote,
  apiPutStudyPosition,
  apiRecordExamAttempt,
  apiRegister,
  apiResetPassword,
  apiRevokeSession,
  apiSubmitFlashcardReview,
  apiSyncJourney,
  apiSyncPull,
  apiSyncPush,
  apiUpdateSavedProject,
  apiVerifyEmail,
  fetchBackendHealth,
  fetchSessionStatus,
  isTransientSyncFailure,
  type AccountExportDocumentDto,
  type AccountProfileDto,
  type AccountUserDto,
  type ActiveSessionDto,
  type ApiFailure,
  type BookmarkContentKindDto,
  type DashboardSummaryDto,
  type ExamAttemptsResponseDto,
  type ExamKindDto,
  type LibraryItemDto,
  type ReviewRatingDto,
  type SavedProjectKindDto,
  type SavedProjectListItemDto,
  type SavedProjectRecordDto,
  type TodayReviewResponseDto,
} from '../../platform/storage/account_api';
import {
  applyPendingOpsToCompletedSet,
  applyPendingOpsToLibraryItems,
  downloadPendingSyncBackup,
  enqueueUserSyncOperation,
  markQueuedOperationsRetry,
  purgeOtherUsersSyncCaches,
  purgeUserSyncCache,
  readUserSyncMeta,
  readUserSyncQueue,
  removeQueuedOperationsById,
  selectPushableOperationsForUser,
  setActiveSyncOwner,
  writeUserSyncMeta,
  type QueuedSyncOperation,
  type SyncDisplayState,
} from '../../platform/storage/sync_queue';
import {
  purgeJourneyUserCache,
  purgeOtherJourneyUserCaches,
  readJourneyPendingOps,
  readJourneySyncMeta,
  readJourneyUserCache,
} from '../../platform/storage/journey_sync_store';
import { validateJourney } from '../../lib/journey/progress_state';
import { classifyAuthHealth } from './auth_availability';

export type AccountSessionStatus = 'loading' | 'guest_only' | 'signed_out' | 'signed_in';

export interface SyncErrorNotice {
  status: number;
  code: string;
  messageFa: string;
  messageEn: string;
}

export interface AccountSessionValue {
  status: AccountSessionStatus;
  authEnabled: boolean;
  /**
   * True only when the backend health probe could not reach the server.
   * A reachable server that reports `authEnabled: false` is intentional guest-only mode, not a failure.
   */
  authProbeFailed: boolean;
  user: AccountUserDto | null;
  profile: AccountProfileDto | null;
  summary: DashboardSummaryDto | null;
  serverCompletedSet: ReadonlySet<string>;
  libraryItems: LibraryItemDto[];
  serverBookmarksSet: ReadonlySet<string>;
  serverNotesMap: ReadonlyMap<string, LibraryItemDto>;
  syncState: SyncDisplayState;
  pendingOps: QueuedSyncOperation[];
  pendingCount: number;
  conflictNotesCount: number;
  lastSyncedAt: string | null;
  isOnline: boolean;
  syncError: SyncErrorNotice | null;
  clearSyncError: () => void;
  /** Re-probe backend health/session (e.g. after auth was unreachable/disabled). */
  retryAuthProbe: () => void;
  refreshSummary: () => Promise<boolean>;
  refreshLibrary: () => Promise<boolean>;
  flushPendingSync: () => Promise<{ ok: boolean; flushedCount: number; conflictCount: number }>;
  exportPendingSyncBackup: () => boolean;
  resolveNoteConflict: (params: {
    primaryNoteId: string;
    conflictNoteId: string;
    contentId: string;
    mode: 'keep_primary' | 'use_conflict' | 'merge';
    mergedBody?: string;
    primaryVersion?: number;
  }) => Promise<{ ok: true } | ApiFailure>;
  login: (email: string, password: string) => Promise<{ ok: true } | ApiFailure>;
  register: (input: {
    email: string;
    password: string;
    displayName?: string;
  }) => Promise<{ ok: true; message: string } | ApiFailure>;
  verifyEmail: (token: string) => Promise<{ ok: true } | ApiFailure>;
  logout: () => Promise<{ ok: true } | ApiFailure>;
  logoutAll: () => Promise<{ ok: true; revokedCount: number } | ApiFailure>;
  forgotPassword: (email: string) => Promise<{ ok: true; message: string } | ApiFailure>;
  resendVerificationEmail: (email: string) => Promise<{ ok: true; message: string } | ApiFailure>;
  resetPassword: (token: string, newPassword: string) => Promise<{ ok: true } | ApiFailure>;
  updateProfile: (patch: {
    displayName?: string;
    avatarUrl?: string | null;
    preferredLang?: 'fa' | 'bi' | 'en';
    preferredTheme?: 'light' | 'dark' | 'sepia';
    activeFacultyId?: string | null;
  }) => Promise<{ ok: true } | ApiFailure>;
  saveExplicitLessonProgress: (
    facultyId: string,
    contentId: string,
    completed: boolean
  ) => Promise<{ ok: true; queuedOffline?: boolean } | ApiFailure>;
  saveStudyPosition: (
    facultyId: string,
    contentId: string,
    opts?: {
      sectionKey?: string;
      sectionIndex?: number | null;
      sectionTotal?: number | null;
      readerProgressPct?: number;
      mediaPositionSec?: number;
    }
  ) => Promise<{ ok: true; queuedOffline?: boolean } | ApiFailure>;
  saveBookmark: (
    contentId: string,
    saved: boolean,
    opts?: { contentKind?: BookmarkContentKindDto; anchorId?: string; label?: string }
  ) => Promise<{ ok: true; queuedOffline?: boolean } | ApiFailure>;
  saveNote: (
    contentId: string,
    body: string,
    opts?: { isDeleted?: boolean; expectedVersion?: number }
  ) => Promise<{ ok: true; conflictPreserved: boolean; queuedOffline?: boolean } | ApiFailure>;
  deleteNoteById: (
    noteId: string,
    contentId?: string
  ) => Promise<{ ok: true; queuedOffline?: boolean } | ApiFailure>;
  todayReview: TodayReviewResponseDto | null;
  examAttempts: ExamAttemptsResponseDto | null;
  sessions: ActiveSessionDto[];
  sessionsLoading: boolean;
  refreshLearningDetails: (reviewLimit?: number) => Promise<boolean>;
  submitFlashcardReview: (
    deckId: string,
    cardId: string,
    rating: ReviewRatingDto
  ) => Promise<{ ok: true } | ApiFailure>;
  recordExamAttempt: (input: {
    attemptId?: string;
    expectedUserId?: string;
    attemptedAt?: string;
    examKind: ExamKindDto;
    examId: string;
    score: number;
    total: number;
    wrongQuestionIds: string[];
  }) => Promise<{ ok: true } | ApiFailure>;
  loadSessions: () => Promise<boolean>;
  revokeSession: (sessionId: string) => Promise<{ ok: true } | ApiFailure>;
  savedProjects: SavedProjectListItemDto[];
  savedProjectsLoading: boolean;
  refreshSavedProjects: (kind?: SavedProjectKindDto) => Promise<boolean>;
  loadSavedProject: (
    projectId: string
  ) => Promise<{ ok: true; project: SavedProjectRecordDto } | ApiFailure>;
  createSavedProject: (input: {
    projectKind: SavedProjectKindDto;
    title: string;
    payload: Record<string, unknown>;
  }) => Promise<{ ok: true; project: SavedProjectRecordDto } | ApiFailure>;
  updateSavedProject: (
    projectId: string,
    input: {
      title: string;
      expectedVersion: number;
      payload: Record<string, unknown>;
    }
  ) => Promise<{ ok: true; project: SavedProjectRecordDto } | ApiFailure>;
  deleteSavedProject: (projectId: string) => Promise<{ ok: true } | ApiFailure>;
  exportAccountData: () => Promise<{ ok: true; data: AccountExportDocumentDto } | ApiFailure>;
  deleteAccount: (input: {
    password: string;
    confirmationText: string;
  }) => Promise<{ ok: true; deletedAt: string } | ApiFailure>;
  accountDeletedNotice: string | null;
  clearAccountDeletedNotice: () => void;
}

const AccountSessionContext = createContext<AccountSessionValue | null>(null);

function isBrowserOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

function toSyncErrorNotice(failure: ApiFailure, actionFa: string, actionEn: string): SyncErrorNotice {
  if (failure.status === 401) {
    return {
      status: 401,
      code: failure.code,
      messageFa: 'نشست کاربری شما منقضی شده است. برای ذخیره روی حساب، دوباره وارد شوید.',
      messageEn: 'Your session expired. Please sign in again to save to your account.',
    };
  }
  return {
    status: failure.status,
    code: failure.code,
    messageFa: `خطا در ${actionFa}: سرور/پایگاه‌داده پاسخ نداد و تغییر در حساب ثبت نشد.`,
    messageEn: `Failed to ${actionEn}: the server/database did not confirm this save.`,
  };
}

export const AccountSessionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [status, setStatus] = useState<AccountSessionStatus>('loading');
  const [authEnabled, setAuthEnabled] = useState<boolean>(false);
  const [authProbeFailed, setAuthProbeFailed] = useState<boolean>(false);
  const [summary, setSummary] = useState<DashboardSummaryDto | null>(null);
  const [rawLibraryItems, setRawLibraryItems] = useState<LibraryItemDto[]>([]);
  const [todayReview, setTodayReview] = useState<TodayReviewResponseDto | null>(null);
  const [examAttempts, setExamAttempts] = useState<ExamAttemptsResponseDto | null>(null);
  const [sessions, setSessions] = useState<ActiveSessionDto[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState<boolean>(false);
  const [savedProjects, setSavedProjects] = useState<SavedProjectListItemDto[]>([]);
  const [savedProjectsLoading, setSavedProjectsLoading] = useState<boolean>(false);
  const [pendingOps, setPendingOps] = useState<QueuedSyncOperation[]>([]);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(() => !isBrowserOffline());
  const [syncError, setSyncError] = useState<SyncErrorNotice | null>(null);
  const [accountDeletedNotice, setAccountDeletedNotice] = useState<string | null>(null);
  const [authProbeNonce, setAuthProbeNonce] = useState(0);

  const flushingRef = useRef<boolean>(false);
  const activeUserIdRef = useRef<string | null>(null);

  const clearSyncError = useCallback(() => setSyncError(null), []);
  const clearAccountDeletedNotice = useCallback(() => setAccountDeletedNotice(null), []);

  const syncUserQueueFromStorage = useCallback((userId: string) => {
    activeUserIdRef.current = userId;
    setActiveSyncOwner(userId);
    const ops = readUserSyncQueue(userId);
    const meta = readUserSyncMeta(userId);
    setPendingOps(ops);
    if (meta.lastSyncedAt) {
      setLastSyncedAt(meta.lastSyncedAt);
    }
    return ops;
  }, []);

  const refreshLibrary = useCallback(async (): Promise<boolean> => {
    const res = await apiGetLibraryItems({ limit: 100 });
    if (res.ok) {
      setRawLibraryItems(res.data.items);
      return true;
    }
    if (res.status === 401) {
      setRawLibraryItems([]);
      return false;
    }
    return false;
  }, []);

  const refreshLearningDetails = useCallback(async (reviewLimit: number = readStudyPreferences().dailyReviewTarget): Promise<boolean> => {
    const [revRes, examRes] = await Promise.all([
      apiGetTodayReview(reviewLimit),
      apiListExamAttempts(30),
    ]);
    if (revRes.ok) {
      setTodayReview(revRes.data);
    } else if (revRes.status === 401) {
      setTodayReview(null);
    }
    if (examRes.ok) {
      setExamAttempts(examRes.data);
    } else if (examRes.status === 401) {
      setExamAttempts(null);
    }
    return revRes.ok && examRes.ok;
  }, []);

  const loadSessions = useCallback(async (): Promise<boolean> => {
    setSessionsLoading(true);
    try {
      const res = await apiListSessions();
      if (res.ok) {
        setSessions(res.data.sessions);
        return true;
      }
      if (res.status === 401) {
        setSessions([]);
      }
      return false;
    } finally {
      setSessionsLoading(false);
    }
  }, []);

  const refreshSavedProjects = useCallback(async (kind?: SavedProjectKindDto): Promise<boolean> => {
    setSavedProjectsLoading(true);
    try {
      const res = await apiListSavedProjects(kind, 50);
      if (res.ok) {
        setSavedProjects(res.data.items);
        return true;
      }
      if (res.status === 401) {
        setSavedProjects([]);
      }
      return false;
    } finally {
      setSavedProjectsLoading(false);
    }
  }, []);

  const refreshSummary = useCallback(async (): Promise<boolean> => {
    const res = await apiGetDashboardSummary();
    if (res.ok) {
      const uid = res.data.user.id;
      activeUserIdRef.current = uid;
      setSummary(res.data);
      setStatus('signed_in');
      setSyncError(null);
      setLastSyncedAt(res.data.serverTime);
      const meta = readUserSyncMeta(uid);
      writeUserSyncMeta({
        ownerUserId: uid,
        cursor: Math.max(meta.cursor, res.data.resume?.serverSeq ?? 0),
        lastSyncedAt: res.data.serverTime,
      });
      syncUserQueueFromStorage(uid);
      await Promise.all([refreshLibrary(), refreshLearningDetails(), refreshSavedProjects()]);
      return true;
    }
    if (res.status === 401) {
      activeUserIdRef.current = null;
      setSummary(null);
      setRawLibraryItems([]);
      setTodayReview(null);
      setExamAttempts(null);
      setSessions([]);
      setSavedProjects([]);
      setPendingOps([]);
      setStatus('signed_out');
      return false;
    }
    if (!isTransientSyncFailure(res)) {
      setSyncError(
        toSyncErrorNotice(res, 'دریافت وضعیت میز مطالعه', 'load your Study Desk summary')
      );
    }
    return false;
  }, [refreshLibrary, refreshLearningDetails, refreshSavedProjects, syncUserQueueFromStorage]);

  const flushPendingSync = useCallback(async (): Promise<{
    ok: boolean;
    flushedCount: number;
    conflictCount: number;
  }> => {
    const uid = activeUserIdRef.current ?? summary?.user.id ?? null;
    if (!uid || flushingRef.current) {
      return { ok: true, flushedCount: 0, conflictCount: 0 };
    }
    if (isBrowserOffline()) {
      setIsOnline(false);
      return { ok: false, flushedCount: 0, conflictCount: 0 };
    }

    const storedQueue = readUserSyncQueue(uid);
    const pushable = selectPushableOperationsForUser(storedQueue, uid, 50);
    if (pushable.length === 0) {
      setPendingOps([]);
      // Still pull incremental multi-device updates from server cursor
      const meta = readUserSyncMeta(uid);
      const pullRes = await apiSyncPull(meta.cursor, 50);
      if (pullRes.ok) {
        writeUserSyncMeta({
          ownerUserId: uid,
          cursor: pullRes.data.nextCursor,
          lastSyncedAt: pullRes.data.serverTime,
        });
        setLastSyncedAt(pullRes.data.serverTime);
        if (pullRes.data.operations.length > 0) {
          await refreshSummary();
        }
      }
      return { ok: true, flushedCount: 0, conflictCount: 0 };
    }

    flushingRef.current = true;
    setIsSyncing(true);
    try {
      const pushRes = await apiSyncPush(pushable);
      if (!pushRes.ok) {
        if (pushRes.status === 401) {
          activeUserIdRef.current = null;
          setSummary(null);
          setRawLibraryItems([]);
          setSavedProjects([]);
          setPendingOps([]);
          setStatus('signed_out');
          setSyncError(toSyncErrorNotice(pushRes, 'ارسال صف همگام‌سازی', 'flush offline sync queue'));
          return { ok: false, flushedCount: 0, conflictCount: 0 };
        }
        const batchIds = new Set(pushable.map((o) => o.opId));
        const updatedQueue = markQueuedOperationsRetry(uid, batchIds, pushRes.message);
        setPendingOps(updatedQueue);
        if (!isTransientSyncFailure(pushRes)) {
          setSyncError(toSyncErrorNotice(pushRes, 'ارسال صف همگام‌سازی', 'flush offline sync queue'));
        }
        return { ok: false, flushedCount: 0, conflictCount: 0 };
      }

      const settledIds = new Set<string>();
      let conflictCount = 0;
      for (const r of pushRes.data.results) {
        settledIds.add(r.opId);
        if (r.status === 'conflict') conflictCount += 1;
      }

      const remaining = removeQueuedOperationsById(uid, settledIds);
      setPendingOps(remaining);
      const prevMeta = readUserSyncMeta(uid);
      writeUserSyncMeta({
        ownerUserId: uid,
        cursor: Math.max(prevMeta.cursor, pushRes.data.serverSeq),
        lastSyncedAt: pushRes.data.serverTime,
      });
      setLastSyncedAt(pushRes.data.serverTime);
      setSyncError(null);

      // Refresh authoritative summary & library (including any conflict copies or newer server resume)
      await refreshSummary();
      return { ok: true, flushedCount: settledIds.size, conflictCount };
    } finally {
      flushingRef.current = false;
      setIsSyncing(false);
    }
  }, [summary?.user.id, refreshSummary]);

  // Monitor browser online/offline status & automatically flush pending queue on reconnect
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleOnline = () => {
      setIsOnline(true);
      if (status === 'signed_in') {
        void flushPendingSync();
      } else if (status === 'guest_only') {
        setAuthProbeNonce((n) => n + 1);
      }
    };
    const handleOffline = () => {
      setIsOnline(false);
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [status, flushPendingSync]);

  // Exponential backoff retry scheduler whenever signed in, online, and pending ops exist
  useEffect(() => {
    if (typeof window === 'undefined' || status !== 'signed_in' || !isOnline || pendingOps.length === 0) {
      return;
    }
    const now = Date.now();
    const nextDue = pendingOps.reduce(
      (minAt, op) => Math.min(minAt, op.nextRetryAt > 0 ? op.nextRetryAt : now + 1000),
      Number.POSITIVE_INFINITY
    );
    const delay = Math.max(500, Math.min(30_000, nextDue - now));
    const timer = window.setTimeout(() => {
      void flushPendingSync();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [status, isOnline, pendingOps, flushPendingSync]);

  const retryAuthProbe = useCallback(() => {
    setStatus((prev) => (prev === 'signed_in' ? prev : 'loading'));
    setAuthProbeNonce((n) => n + 1);
  }, []);

  // Probe /api/v1/health on mount and on retryAuthProbe(); never auto-upload guest localStorage on sign-in!
  useEffect(() => {
    let active = true;
    void (async () => {
      const health = await fetchBackendHealth();
      if (!active) return;
      const healthOutcome = classifyAuthHealth(health);
      if (healthOutcome === 'unreachable') {
        // Server unreachable / probe failed: guest mode with a visible retry banner.
        setAuthEnabled(false);
        setAuthProbeFailed(true);
        setStatus('guest_only');
        return;
      }
      setAuthProbeFailed(false);
      if (healthOutcome === 'guest_only') {
        // Server is healthy and sign-in is deliberately disabled (guest-only deployment).
        setAuthEnabled(false);
        setStatus('guest_only');
        return;
      }
      setAuthEnabled(true);
      const sessionRes = await fetchSessionStatus();
      if (!active) return;
      if (!sessionRes.ok) {
        setSummary(null);
        setRawLibraryItems([]);
        setSavedProjects([]);
        setPendingOps([]);
        setStatus('signed_out');
        setSyncError(
          toSyncErrorNotice(sessionRes, 'بررسی نشست کاربری', 'verify your account session')
        );
        return;
      }
      if (!sessionRes.data.authenticated) {
        activeUserIdRef.current = null;
        setSummary(null);
        setRawLibraryItems([]);
        setSavedProjects([]);
        setPendingOps([]);
        setStatus('signed_out');
        return;
      }
      const [res, libRes, revRes, examRes, projRes] = await Promise.all([
        apiGetDashboardSummary(),
        apiGetLibraryItems({ limit: 100 }),
        apiGetTodayReview(readStudyPreferences().dailyReviewTarget),
        apiListExamAttempts(30),
        apiListSavedProjects(undefined, 50),
      ]);
      if (!active) return;
      if (res.ok) {
        const uid = res.data.user.id;
        // Shared-device safeguard: drop any leftover sync caches from OTHER users on this browser
        purgeOtherUsersSyncCaches(uid);
        purgeOtherJourneyUserCaches(uid);
        activeUserIdRef.current = uid;
        setSummary(res.data);
        setRawLibraryItems(libRes.ok ? libRes.data.items : []);
        setTodayReview(revRes.ok ? revRes.data : null);
        setExamAttempts(examRes.ok ? examRes.data : null);
        setSavedProjects(projRes.ok ? projRes.data.items : []);
        setStatus('signed_in');
        setLastSyncedAt(res.data.serverTime);
        const existingOps = syncUserQueueFromStorage(uid);
        if (existingOps.length > 0 && !isBrowserOffline()) {
          void flushPendingSync();
        }
      } else if (res.status === 401) {
        activeUserIdRef.current = null;
        setSummary(null);
        setRawLibraryItems([]);
        setTodayReview(null);
        setExamAttempts(null);
        setSessions([]);
        setSavedProjects([]);
        setPendingOps([]);
        setStatus('signed_out');
      } else {
        activeUserIdRef.current = null;
        setSummary(null);
        setRawLibraryItems([]);
        setSavedProjects([]);
        setPendingOps([]);
        setStatus('signed_out');
        setSyncError(
          toSyncErrorNotice(res, 'بررسی نشست کاربری', 'verify your account session')
        );
      }
    })();
    return () => {
      active = false;
    };
  }, [syncUserQueueFromStorage, flushPendingSync, authProbeNonce]);

  const login = useCallback(
    async (email: string, password: string): Promise<{ ok: true } | ApiFailure> => {
      const res = await apiLogin({ email, password });
      if (!res.ok) return res;
      const newUserId = res.data.user.id;
      // Strict shared-device isolation: wipe any OTHER user's signed-in sync queue/meta before loading
      purgeOtherUsersSyncCaches(newUserId);
      purgeOtherJourneyUserCaches(newUserId);
      activeUserIdRef.current = newUserId;
      setAccountDeletedNotice(null);
      // Intentionally load server state only — NEVER auto-upload existing guest localStorage
      const loaded = await refreshSummary();
      if (!loaded) {
        return {
          ok: false,
          status: 503,
          code: 'SUMMARY_LOAD_FAILED',
          message: 'Signed in, but could not load study summary from database.',
        };
      }
      const ownedQueue = readUserSyncQueue(newUserId);
      if (ownedQueue.length > 0 && !isBrowserOffline()) {
        void flushPendingSync();
      }
      return { ok: true };
    },
    [refreshSummary, flushPendingSync]
  );

  const register = useCallback(
    async (input: { email: string; password: string; displayName?: string }) => {
      const res = await apiRegister(input);
      if (!res.ok) return res;
      return { ok: true as const, message: res.data.message };
    },
    []
  );

  const verifyEmail = useCallback(async (token: string) => {
    const res = await apiVerifyEmail(token);
    if (!res.ok) return res;
    return { ok: true as const };
  }, []);

  const flushJourneyBeforeSignOut = useCallback(async (uid: string) => {
    if (isBrowserOffline()) return;
    const ops = readJourneyPendingOps(uid).slice(0, 200);
    const meta = readJourneySyncMeta(uid);
    const hasPending = ops.length > 0 || Boolean(meta.preferencesRevision || meta.studyRevision);
    if (!hasPending) return;
    const local = validateJourney(readJourneyUserCache(uid));
    if (!local && ops.length === 0) return;
    try {
      await apiSyncJourney({
        expectedUserId: uid,
        baseServerSeq: meta.serverSeq,
        preferences: meta.preferencesRevision && local
          ? {
              examDate: local.examDate,
              goal: local.goal,
              target: local.target,
              specialty: local.specialty,
              startAt: local.startAt,
              best: local.best,
            }
          : undefined,
        study: meta.studyRevision ? local?.study : undefined,
        placed: local?.placed.length ? local.placed : undefined,
        clientUpdatedAt: new Date().toISOString(),
        pendingAttempts: ops,
      });
    } catch {
      // Best-effort flush before logout; server rejects stale/offline gracefully.
    }
  }, []);

  const logout = useCallback(async () => {
    const uid = activeUserIdRef.current ?? summary?.user.id ?? null;
    if (uid) {
      await flushJourneyBeforeSignOut(uid);
    }
    const res = await apiLogout();
    // Always wipe this signed-in user's local sync cache on logout (shared-device isolation)
    if (uid) {
      purgeUserSyncCache(uid);
      purgeJourneyUserCache(uid);
    }
    if (!res.ok && res.status !== 401 && !isTransientSyncFailure(res)) {
      return res;
    }
    activeUserIdRef.current = null;
    setSummary(null);
    setRawLibraryItems([]);
    setTodayReview(null);
    setExamAttempts(null);
    setSessions([]);
    setSavedProjects([]);
    setPendingOps([]);
    setLastSyncedAt(null);
    setStatus(authEnabled ? 'signed_out' : 'guest_only');
    setSyncError(null);
    return { ok: true as const };
  }, [authEnabled, summary?.user.id, flushJourneyBeforeSignOut]);

  const logoutAll = useCallback(async () => {
    const uid = activeUserIdRef.current ?? summary?.user.id ?? null;
    if (uid) {
      await flushJourneyBeforeSignOut(uid);
    }
    const res = await apiLogoutAll();
    if (uid) {
      purgeUserSyncCache(uid);
      purgeJourneyUserCache(uid);
    }
    if (!res.ok) return res;
    activeUserIdRef.current = null;
    setSummary(null);
    setRawLibraryItems([]);
    setTodayReview(null);
    setExamAttempts(null);
    setSessions([]);
    setSavedProjects([]);
    setPendingOps([]);
    setLastSyncedAt(null);
    setStatus(authEnabled ? 'signed_out' : 'guest_only');
    setSyncError(null);
    return { ok: true as const, revokedCount: res.data.revokedCount };
  }, [authEnabled, summary?.user.id, flushJourneyBeforeSignOut]);

  const forgotPassword = useCallback(async (email: string) => {
    const res = await apiForgotPassword(email);
    if (!res.ok) return res;
    return { ok: true as const, message: res.data.message };
  }, []);

  const resendVerificationEmail = useCallback(async (email: string) => {
    const res = await apiResendVerification(email);
    if (!res.ok) return res;
    return { ok: true as const, message: res.data.message };
  }, []);

  const resetPassword = useCallback(async (token: string, newPassword: string) => {
    const res = await apiResetPassword({ token, newPassword });
    if (!res.ok) return res;
    return { ok: true as const };
  }, []);

  const updateProfile = useCallback(
    async (patch: {
      displayName?: string;
      avatarUrl?: string | null;
      preferredLang?: 'fa' | 'bi' | 'en';
      preferredTheme?: 'light' | 'dark' | 'sepia';
      activeFacultyId?: string | null;
    }) => {
      const res = await apiPatchProfile(patch);
      if (!res.ok) {
        setSyncError(toSyncErrorNotice(res, 'ذخیرهٔ تنظیمات پروفایل', 'save profile preferences'));
        return res;
      }
      setSummary((prev) => (prev ? { ...prev, profile: res.data.profile } : prev));
      setSyncError(null);
      return { ok: true as const };
    },
    []
  );

  const enqueueForCurrentUser = useCallback(
    (input: Parameters<typeof enqueueUserSyncOperation>[1]): boolean => {
      const uid = activeUserIdRef.current ?? summary?.user.id ?? null;
      if (!uid) return false;
      const { queue } = enqueueUserSyncOperation(uid, input);
      setPendingOps(queue);
      return true;
    },
    [summary?.user.id]
  );

  const saveExplicitLessonProgress = useCallback(
    async (facultyId: string, contentId: string, completed: boolean) => {
      if (status !== 'signed_in') {
        return { ok: true as const };
      }
      const nextStatus = completed ? ('completed' as const) : ('not_started' as const);
      if (isBrowserOffline()) {
        setIsOnline(false);
        enqueueForCurrentUser({
          entityType: 'lesson_progress',
          opKind: 'set_state',
          payload: {
            contentKind: 'lesson',
            contentId,
            facultyId,
            status: nextStatus,
          },
        });
        return { ok: true as const, queuedOffline: true };
      }

      const res = await apiPutLessonProgress(contentId, {
        facultyId,
        contentKind: 'lesson',
        status: nextStatus,
      });
      if (!res.ok) {
        if (isTransientSyncFailure(res)) {
          enqueueForCurrentUser({
            entityType: 'lesson_progress',
            opKind: 'set_state',
            payload: {
              contentKind: 'lesson',
              contentId,
              facultyId,
              status: nextStatus,
            },
          });
          return { ok: true as const, queuedOffline: true };
        }
        if (res.status === 401) {
          activeUserIdRef.current = null;
          setSummary(null);
          setRawLibraryItems([]);
          setPendingOps([]);
          setStatus('signed_out');
        }
        setSyncError(toSyncErrorNotice(res, 'ذخیرهٔ تکمیل درس', 'save lesson completion'));
        return res;
      }
      await refreshSummary();
      return { ok: true as const, queuedOffline: false };
    },
    [status, enqueueForCurrentUser, refreshSummary]
  );

  const saveStudyPosition = useCallback(
    async (
      facultyId: string,
      contentId: string,
      opts?: {
        sectionKey?: string;
        sectionIndex?: number | null;
        sectionTotal?: number | null;
        readerProgressPct?: number;
        mediaPositionSec?: number;
      }
    ) => {
      if (status !== 'signed_in') {
        return { ok: true as const };
      }
      const uid = activeUserIdRef.current ?? summary?.user.id ?? null;
      const baseServerSeq = uid ? readUserSyncMeta(uid).cursor : undefined;
      const existingPos =
        (summary?.resume?.contentId === contentId ? summary.resume : null) ??
        summary?.recentPositions.find((p) => p.contentId === contentId) ??
        null;

      const mergedOpts = {
        sectionKey:
          opts?.sectionKey !== undefined
            ? opts.sectionKey
            : existingPos?.sectionKey ?? '',
        sectionIndex:
          opts?.sectionIndex !== undefined
            ? opts.sectionIndex
            : existingPos?.sectionIndex ?? null,
        sectionTotal:
          opts?.sectionTotal !== undefined
            ? opts.sectionTotal
            : existingPos?.sectionTotal ?? null,
        readerProgressPct:
          opts?.readerProgressPct !== undefined
            ? opts.readerProgressPct
            : existingPos?.readerProgressPct ?? 0,
        mediaPositionSec:
          opts?.mediaPositionSec !== undefined
            ? opts.mediaPositionSec
            : existingPos?.mediaPositionSec ?? 0,
      };

      const positionPayload = {
        contentId,
        facultyId,
        ...mergedOpts,
        baseServerSeq,
      };

      if (isBrowserOffline()) {
        setIsOnline(false);
        enqueueForCurrentUser({
          entityType: 'study_position',
          opKind: 'upsert',
          payload: positionPayload,
        });
        return { ok: true as const, queuedOffline: true };
      }

      const res = await apiPutStudyPosition(contentId, {
        facultyId,
        ...mergedOpts,
      });
      if (!res.ok) {
        if (isTransientSyncFailure(res)) {
          enqueueForCurrentUser({
            entityType: 'study_position',
            opKind: 'upsert',
            payload: positionPayload,
          });
          return { ok: true as const, queuedOffline: true };
        }
        if (res.status === 401) {
          activeUserIdRef.current = null;
          setSummary(null);
          setRawLibraryItems([]);
          setPendingOps([]);
          setStatus('signed_out');
        }
        setSyncError(toSyncErrorNotice(res, 'ثبت آخرین موقعیت مطالعه', 'update study resume position'));
        return res;
      }
      setSummary((prev) =>
        prev
          ? {
              ...prev,
              resume: res.data.position,
              recentPositions: [
                res.data.position,
                ...prev.recentPositions.filter((p) => p.contentId !== res.data.position.contentId),
              ].slice(0, 5),
            }
          : prev
      );
      if (uid) {
        const meta = readUserSyncMeta(uid);
        writeUserSyncMeta({
          ownerUserId: uid,
          cursor: Math.max(meta.cursor, res.data.position.serverSeq),
          lastSyncedAt: new Date().toISOString(),
        });
      }
      setSyncError(null);
      return { ok: true as const, queuedOffline: false };
    },
    [status, summary?.user.id, enqueueForCurrentUser]
  );

  const saveBookmark = useCallback(
    async (
      contentId: string,
      saved: boolean,
      opts?: { contentKind?: BookmarkContentKindDto; anchorId?: string; label?: string }
    ) => {
      if (status !== 'signed_in') {
        return { ok: true as const };
      }
      const bmPayload = {
        contentKind: opts?.contentKind ?? ('lesson' as const),
        contentId,
        anchorId: opts?.anchorId ?? '',
        label: opts?.label ?? '',
        saved,
      };
      const opKind = saved ? ('set_state' as const) : ('delete' as const);

      if (isBrowserOffline()) {
        setIsOnline(false);
        enqueueForCurrentUser({
          entityType: 'lesson_bookmark',
          opKind,
          payload: bmPayload,
        });
        return { ok: true as const, queuedOffline: true };
      }

      const res = await apiPutBookmark(contentId, {
        contentKind: bmPayload.contentKind,
        anchorId: bmPayload.anchorId,
        label: bmPayload.label,
        saved,
      });
      if (!res.ok) {
        if (isTransientSyncFailure(res)) {
          enqueueForCurrentUser({
            entityType: 'lesson_bookmark',
            opKind,
            payload: bmPayload,
          });
          return { ok: true as const, queuedOffline: true };
        }
        if (res.status === 401) {
          activeUserIdRef.current = null;
          setSummary(null);
          setRawLibraryItems([]);
          setPendingOps([]);
          setStatus('signed_out');
        }
        setSyncError(toSyncErrorNotice(res, 'ذخیرهٔ نشانک', 'save bookmark'));
        return res;
      }
      await refreshSummary();
      return { ok: true as const, queuedOffline: false };
    },
    [status, enqueueForCurrentUser, refreshSummary]
  );

  const saveNote = useCallback(
    async (
      contentId: string,
      body: string,
      opts?: { isDeleted?: boolean; expectedVersion?: number }
    ) => {
      if (status !== 'signed_in') {
        return { ok: true as const, conflictPreserved: false };
      }
      const opKind = opts?.isDeleted ? ('delete' as const) : ('upsert' as const);
      const notePayload = opts?.isDeleted
        ? { contentId }
        : { contentId, body, expectedVersion: opts?.expectedVersion };

      if (isBrowserOffline()) {
        setIsOnline(false);
        enqueueForCurrentUser({
          entityType: 'lesson_note',
          opKind,
          payload: notePayload,
        });
        return { ok: true as const, conflictPreserved: false, queuedOffline: true };
      }

      const res = await apiPutNote(contentId, {
        body,
        isDeleted: opts?.isDeleted,
        expectedVersion: opts?.expectedVersion,
      });
      if (!res.ok) {
        if (isTransientSyncFailure(res)) {
          enqueueForCurrentUser({
            entityType: 'lesson_note',
            opKind,
            payload: notePayload,
          });
          return { ok: true as const, conflictPreserved: false, queuedOffline: true };
        }
        if (res.status === 401) {
          activeUserIdRef.current = null;
          setSummary(null);
          setRawLibraryItems([]);
          setPendingOps([]);
          setStatus('signed_out');
        }
        setSyncError(toSyncErrorNotice(res, 'ذخیرهٔ یادداشت خصوصی', 'save private note'));
        return res;
      }
      await refreshSummary();
      return {
        ok: true as const,
        conflictPreserved: res.data.conflictPreserved,
        queuedOffline: false,
      };
    },
    [status, enqueueForCurrentUser, refreshSummary]
  );

  const deleteNoteById = useCallback(
    async (noteId: string, contentId?: string) => {
      if (status !== 'signed_in') {
        return { ok: true as const };
      }
      const targetContentId =
        contentId ?? rawLibraryItems.find((i) => i.id === noteId)?.contentId ?? 'note';

      if (isBrowserOffline()) {
        setIsOnline(false);
        enqueueForCurrentUser({
          entityType: 'lesson_note',
          opKind: 'delete',
          payload: {
            contentId: targetContentId,
            noteId: noteId.startsWith('pending-') ? undefined : noteId,
          },
        });
        return { ok: true as const, queuedOffline: true };
      }

      const res = await apiDeleteNoteById(noteId);
      if (!res.ok) {
        if (isTransientSyncFailure(res)) {
          enqueueForCurrentUser({
            entityType: 'lesson_note',
            opKind: 'delete',
            payload: {
              contentId: targetContentId,
              noteId: noteId.startsWith('pending-') ? undefined : noteId,
            },
          });
          return { ok: true as const, queuedOffline: true };
        }
        if (res.status === 401) {
          activeUserIdRef.current = null;
          setSummary(null);
          setRawLibraryItems([]);
          setPendingOps([]);
          setStatus('signed_out');
        }
        setSyncError(toSyncErrorNotice(res, 'حذف یادداشت', 'delete private note'));
        return res;
      }
      await refreshSummary();
      return { ok: true as const, queuedOffline: false };
    },
    [status, rawLibraryItems, enqueueForCurrentUser, refreshSummary]
  );

  const resolveNoteConflict = useCallback(
    async (params: {
      primaryNoteId: string;
      conflictNoteId: string;
      contentId: string;
      mode: 'keep_primary' | 'use_conflict' | 'merge';
      mergedBody?: string;
      primaryVersion?: number;
    }): Promise<{ ok: true } | ApiFailure> => {
      if (status !== 'signed_in') return { ok: true };
      if (params.mode === 'keep_primary') {
        const del = await apiDeleteNoteById(params.conflictNoteId);
        if (!del.ok) {
          setSyncError(toSyncErrorNotice(del, 'حل تداخل یادداشت', 'resolve note conflict'));
          return del;
        }
        await refreshSummary();
        return { ok: true };
      }

      const nextBody = params.mergedBody ?? '';
      const upd = await apiPutNote(params.contentId, {
        body: nextBody,
        expectedVersion: params.primaryVersion,
      });
      if (!upd.ok) {
        setSyncError(toSyncErrorNotice(upd, 'ذخیرهٔ نسخهٔ ادغام‌شده', 'save merged note'));
        return upd;
      }
      const del = await apiDeleteNoteById(params.conflictNoteId);
      if (!del.ok && del.status !== 404) {
        setSyncError(toSyncErrorNotice(del, 'پاک‌سازی نسخهٔ تداخل', 'clean up conflict copy'));
        return del;
      }
      await refreshSummary();
      return { ok: true };
    },
    [status, refreshSummary]
  );

  const exportPendingSyncBackup = useCallback((): boolean => {
    const email = summary?.user.email ?? 'student';
    return downloadPendingSyncBackup(email, pendingOps);
  }, [summary?.user.email, pendingOps]);

  const submitFlashcardReview = useCallback(
    async (
      deckId: string,
      cardId: string,
      rating: ReviewRatingDto
    ): Promise<{ ok: true } | ApiFailure> => {
      if (status !== 'signed_in') return { ok: true };
      const res = await apiSubmitFlashcardReview(deckId, cardId, rating);
      if (!res.ok) {
        setSyncError(toSyncErrorNotice(res, 'ثبت مرور فلش‌کارت', 'save flashcard review'));
        return res;
      }
      await Promise.all([refreshSummary(), refreshLearningDetails()]);
      return { ok: true };
    },
    [status, refreshSummary, refreshLearningDetails]
  );

  const recordExamAttempt = useCallback(
    async (input: {
      attemptId?: string;
      expectedUserId?: string;
      attemptedAt?: string;
      examKind: ExamKindDto;
      examId: string;
      score: number;
      total: number;
      wrongQuestionIds: string[];
    }): Promise<{ ok: true } | ApiFailure> => {
      if (status !== 'signed_in') return { ok: true };
      const res = await apiRecordExamAttempt(input);
      if (!res.ok) {
        setSyncError(toSyncErrorNotice(res, 'ثبت نتیجهٔ آزمون', 'record exam attempt'));
        return res;
      }
      await Promise.all([refreshSummary(), refreshLearningDetails()]);
      return { ok: true };
    },
    [status, refreshSummary, refreshLearningDetails]
  );

  const revokeSession = useCallback(
    async (sessionId: string): Promise<{ ok: true } | ApiFailure> => {
      if (status !== 'signed_in') return { ok: true };
      const target = sessions.find((s) => s.id === sessionId);
      const res = await apiRevokeSession(sessionId);
      if (!res.ok) {
        setSyncError(toSyncErrorNotice(res, 'قطع نشست دستگاه', 'revoke device session'));
        return res;
      }
      if (target?.isCurrent) {
        const uid = activeUserIdRef.current ?? summary?.user.id ?? null;
        if (uid) {
          purgeUserSyncCache(uid);
          purgeJourneyUserCache(uid);
        }
        activeUserIdRef.current = null;
        setSummary(null);
        setRawLibraryItems([]);
        setTodayReview(null);
        setExamAttempts(null);
        setSessions([]);
        setSavedProjects([]);
        setPendingOps([]);
        setStatus(authEnabled ? 'signed_out' : 'guest_only');
        return { ok: true };
      }
      await loadSessions();
      return { ok: true };
    },
    [status, sessions, authEnabled, summary?.user.id, loadSessions]
  );

  const loadSavedProject = useCallback(
    async (
      projectId: string
    ): Promise<{ ok: true; project: SavedProjectRecordDto } | ApiFailure> => {
      if (status !== 'signed_in') {
        return { ok: false, status: 401, code: 'UNAUTHORIZED', message: 'Sign in required' };
      }
      const res = await apiGetSavedProject(projectId);
      if (!res.ok) return res;
      return { ok: true, project: res.data.project };
    },
    [status]
  );

  const createSavedProject = useCallback(
    async (input: {
      projectKind: SavedProjectKindDto;
      title: string;
      payload: Record<string, unknown>;
    }): Promise<{ ok: true; project: SavedProjectRecordDto } | ApiFailure> => {
      if (status !== 'signed_in') {
        return { ok: false, status: 401, code: 'UNAUTHORIZED', message: 'Sign in required' };
      }
      const res = await apiCreateSavedProject(input);
      if (!res.ok) return res;
      const { payload: _payload, ...listItem } = res.data.project;
      setSavedProjects((prev) => [listItem, ...prev.filter((p) => p.id !== listItem.id)]);
      return { ok: true, project: res.data.project };
    },
    [status]
  );

  const updateSavedProject = useCallback(
    async (
      projectId: string,
      input: {
        title: string;
        expectedVersion: number;
        payload: Record<string, unknown>;
      }
    ): Promise<{ ok: true; project: SavedProjectRecordDto } | ApiFailure> => {
      if (status !== 'signed_in') {
        return { ok: false, status: 401, code: 'UNAUTHORIZED', message: 'Sign in required' };
      }
      const res = await apiUpdateSavedProject(projectId, input);
      if (!res.ok) return res;
      const { payload: _payload, ...listItem } = res.data.project;
      setSavedProjects((prev) => [listItem, ...prev.filter((p) => p.id !== listItem.id)]);
      return { ok: true, project: res.data.project };
    },
    [status]
  );

  const deleteSavedProject = useCallback(
    async (projectId: string): Promise<{ ok: true } | ApiFailure> => {
      if (status !== 'signed_in') {
        return { ok: false, status: 401, code: 'UNAUTHORIZED', message: 'Sign in required' };
      }
      const res = await apiDeleteSavedProject(projectId);
      if (!res.ok) return res;
      setSavedProjects((prev) => prev.filter((p) => p.id !== projectId));
      return { ok: true };
    },
    [status]
  );

  const exportAccountData = useCallback(async (): Promise<
    { ok: true; data: AccountExportDocumentDto } | ApiFailure
  > => {
    if (status !== 'signed_in') {
      return { ok: false, status: 401, code: 'UNAUTHORIZED', message: 'Sign in required' };
    }
    const res = await apiExportAccountData();
    if (!res.ok) return res;
    return { ok: true, data: res.data };
  }, [status]);

  const deleteAccount = useCallback(
    async (input: {
      password: string;
      confirmationText: string;
    }): Promise<{ ok: true; deletedAt: string } | ApiFailure> => {
      if (status !== 'signed_in') {
        return { ok: false, status: 401, code: 'UNAUTHORIZED', message: 'Sign in required' };
      }
      const uid = activeUserIdRef.current ?? summary?.user.id ?? null;
      const res = await apiDeleteAccount(input);
      if (!res.ok) return res;

      if (uid) {
        purgeUserSyncCache(uid);
        purgeJourneyUserCache(uid);
      }
      activeUserIdRef.current = null;
      setSummary(null);
      setRawLibraryItems([]);
      setTodayReview(null);
      setExamAttempts(null);
      setSessions([]);
      setSavedProjects([]);
      setPendingOps([]);
      setLastSyncedAt(null);
      setSyncError(null);
      setStatus(authEnabled ? 'signed_out' : 'guest_only');
      setAccountDeletedNotice(res.data.deletedAt);
      return { ok: true, deletedAt: res.data.deletedAt };
    },
    [status, authEnabled, summary?.user.id]
  );

  const serverCompletedSet = useMemo(
    () => applyPendingOpsToCompletedSet(summary?.completedContentIds ?? [], pendingOps),
    [summary?.completedContentIds, pendingOps]
  );

  const libraryItems = useMemo(
    () => applyPendingOpsToLibraryItems(rawLibraryItems, pendingOps),
    [rawLibraryItems, pendingOps]
  );

  const serverBookmarksSet = useMemo(() => {
    const out = new Set<string>();
    for (const item of libraryItems) {
      if (item.itemType === 'bookmark' && item.contentKind === 'lesson' && !item.anchorId) {
        out.add(item.contentId);
      }
    }
    return out;
  }, [libraryItems]);

  const serverNotesMap = useMemo(() => {
    const out = new Map<string, LibraryItemDto>();
    for (const item of libraryItems) {
      if (item.itemType === 'note' && item.conflictParentId === null && !out.has(item.contentId)) {
        out.set(item.contentId, item);
      }
    }
    return out;
  }, [libraryItems]);

  const conflictNotesCount = useMemo(
    () => libraryItems.filter((i) => i.itemType === 'note' && i.conflictParentId !== null).length,
    [libraryItems]
  );

  const syncState: SyncDisplayState = useMemo(() => {
    if (status !== 'signed_in') return 'local_only';
    if (isSyncing) return 'syncing';
    if (pendingOps.length > 0) return 'pending_sync';
    if (conflictNotesCount > 0) return 'conflict';
    return 'synced';
  }, [status, isSyncing, pendingOps.length, conflictNotesCount]);

  const value = useMemo<AccountSessionValue>(
    () => ({
      status,
      authEnabled,
      authProbeFailed,
      user: summary?.user ?? null,
      profile: summary?.profile ?? null,
      summary,
      serverCompletedSet,
      libraryItems,
      serverBookmarksSet,
      serverNotesMap,
      syncState,
      pendingOps,
      pendingCount: pendingOps.length,
      conflictNotesCount,
      lastSyncedAt,
      isOnline,
      syncError,
      clearSyncError,
      retryAuthProbe,
      refreshSummary,
      refreshLibrary,
      flushPendingSync,
      exportPendingSyncBackup,
      resolveNoteConflict,
      login,
      register,
      verifyEmail,
      logout,
      logoutAll,
      forgotPassword,
      resendVerificationEmail,
      resetPassword,
      updateProfile,
      saveExplicitLessonProgress,
      saveStudyPosition,
      saveBookmark,
      saveNote,
      deleteNoteById,
      todayReview,
      examAttempts,
      sessions,
      sessionsLoading,
      refreshLearningDetails,
      submitFlashcardReview,
      recordExamAttempt,
      loadSessions,
      revokeSession,
      savedProjects,
      savedProjectsLoading,
      refreshSavedProjects,
      loadSavedProject,
      createSavedProject,
      updateSavedProject,
      deleteSavedProject,
      exportAccountData,
      deleteAccount,
      accountDeletedNotice,
      clearAccountDeletedNotice,
    }),
    [
      status,
      authEnabled,
      authProbeFailed,
      summary,
      serverCompletedSet,
      libraryItems,
      serverBookmarksSet,
      serverNotesMap,
      syncState,
      pendingOps,
      conflictNotesCount,
      lastSyncedAt,
      isOnline,
      syncError,
      clearSyncError,
      retryAuthProbe,
      refreshSummary,
      refreshLibrary,
      flushPendingSync,
      exportPendingSyncBackup,
      resolveNoteConflict,
      login,
      register,
      verifyEmail,
      logout,
      logoutAll,
      forgotPassword,
      resendVerificationEmail,
      resetPassword,
      updateProfile,
      saveExplicitLessonProgress,
      saveStudyPosition,
      saveBookmark,
      saveNote,
      deleteNoteById,
      todayReview,
      examAttempts,
      sessions,
      sessionsLoading,
      refreshLearningDetails,
      submitFlashcardReview,
      recordExamAttempt,
      loadSessions,
      revokeSession,
      savedProjects,
      savedProjectsLoading,
      refreshSavedProjects,
      loadSavedProject,
      createSavedProject,
      updateSavedProject,
      deleteSavedProject,
      exportAccountData,
      deleteAccount,
      accountDeletedNotice,
      clearAccountDeletedNotice,
    ]
  );

  return <AccountSessionContext.Provider value={value}>{children}</AccountSessionContext.Provider>;
};

export function useOptionalAccountSession(): AccountSessionValue | null {
  return useContext(AccountSessionContext);
}

export function useAccountSession(): AccountSessionValue {
  const ctx = useContext(AccountSessionContext);
  if (!ctx) {
    throw new Error('useAccountSession must be used inside AccountSessionProvider');
  }
  return ctx;
}
