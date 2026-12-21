import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  apiDeleteNoteById,
  apiForgotPassword,
  apiGetDashboardSummary,
  apiGetLibraryItems,
  apiLogin,
  apiLogout,
  apiLogoutAll,
  apiPatchProfile,
  apiPutBookmark,
  apiPutLessonProgress,
  apiPutNote,
  apiPutStudyPosition,
  apiRegister,
  apiResetPassword,
  apiVerifyEmail,
  fetchBackendHealth,
  fetchSessionStatus,
  type AccountProfileDto,
  type AccountUserDto,
  type ApiFailure,
  type BookmarkContentKindDto,
  type DashboardSummaryDto,
  type LibraryItemDto,
} from '../../platform/account_api';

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
  user: AccountUserDto | null;
  profile: AccountProfileDto | null;
  summary: DashboardSummaryDto | null;
  serverCompletedSet: ReadonlySet<string>;
  libraryItems: LibraryItemDto[];
  serverBookmarksSet: ReadonlySet<string>;
  serverNotesMap: ReadonlyMap<string, LibraryItemDto>;
  syncError: SyncErrorNotice | null;
  clearSyncError: () => void;
  refreshSummary: () => Promise<boolean>;
  refreshLibrary: () => Promise<boolean>;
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
  resetPassword: (token: string, newPassword: string) => Promise<{ ok: true } | ApiFailure>;
  updateProfile: (patch: {
    displayName?: string;
    preferredLang?: 'fa' | 'bi' | 'en';
    preferredTheme?: 'light' | 'dark' | 'sepia';
    activeFacultyId?: string | null;
  }) => Promise<{ ok: true } | ApiFailure>;
  saveExplicitLessonProgress: (
    facultyId: string,
    contentId: string,
    completed: boolean
  ) => Promise<{ ok: true } | ApiFailure>;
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
  ) => Promise<{ ok: true } | ApiFailure>;
  saveBookmark: (
    contentId: string,
    saved: boolean,
    opts?: { contentKind?: BookmarkContentKindDto; anchorId?: string; label?: string }
  ) => Promise<{ ok: true } | ApiFailure>;
  saveNote: (
    contentId: string,
    body: string,
    opts?: { isDeleted?: boolean; expectedVersion?: number }
  ) => Promise<{ ok: true; conflictPreserved: boolean } | ApiFailure>;
  deleteNoteById: (noteId: string) => Promise<{ ok: true } | ApiFailure>;
}

const AccountSessionContext = createContext<AccountSessionValue | null>(null);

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
  const [summary, setSummary] = useState<DashboardSummaryDto | null>(null);
  const [libraryItems, setLibraryItems] = useState<LibraryItemDto[]>([]);
  const [syncError, setSyncError] = useState<SyncErrorNotice | null>(null);

  const clearSyncError = useCallback(() => setSyncError(null), []);

  const refreshLibrary = useCallback(async (): Promise<boolean> => {
    const res = await apiGetLibraryItems({ limit: 100 });
    if (res.ok) {
      setLibraryItems(res.data.items);
      return true;
    }
    if (res.status === 401) {
      setLibraryItems([]);
      return false;
    }
    return false;
  }, []);

  const refreshSummary = useCallback(async (): Promise<boolean> => {
    const res = await apiGetDashboardSummary();
    if (res.ok) {
      setSummary(res.data);
      setStatus('signed_in');
      setSyncError(null);
      void refreshLibrary();
      return true;
    }
    if (res.status === 401) {
      setSummary(null);
      setLibraryItems([]);
      setStatus('signed_out');
      return false;
    }
    setSyncError(
      toSyncErrorNotice(res, 'دریافت وضعیت میز مطالعه', 'load your Study Desk summary')
    );
    return false;
  }, [refreshLibrary]);

  // Probe /api/v1/health once on mount; never auto-upload localStorage guest data on sign-in!
  useEffect(() => {
    let active = true;
    void (async () => {
      const health = await fetchBackendHealth();
      if (!active) return;
      if (!health.ok || !health.data.authEnabled) {
        setAuthEnabled(false);
        setStatus('guest_only');
        return;
      }
      setAuthEnabled(true);
      const sessionRes = await fetchSessionStatus();
      if (!active) return;
      if (!sessionRes.ok) {
        setSummary(null);
        setLibraryItems([]);
        setStatus('signed_out');
        setSyncError(
          toSyncErrorNotice(sessionRes, 'بررسی نشست کاربری', 'verify your account session')
        );
        return;
      }
      if (!sessionRes.data.authenticated) {
        setSummary(null);
        setLibraryItems([]);
        setStatus('signed_out');
        return;
      }
      const [res, libRes] = await Promise.all([
        apiGetDashboardSummary(),
        apiGetLibraryItems({ limit: 100 }),
      ]);
      if (!active) return;
      if (res.ok) {
        setSummary(res.data);
        setLibraryItems(libRes.ok ? libRes.data.items : []);
        setStatus('signed_in');
      } else if (res.status === 401) {
        setSummary(null);
        setLibraryItems([]);
        setStatus('signed_out');
      } else {
        setSummary(null);
        setLibraryItems([]);
        setStatus('signed_out');
        setSyncError(
          toSyncErrorNotice(res, 'بررسی نشست کاربری', 'verify your account session')
        );
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<{ ok: true } | ApiFailure> => {
      const res = await apiLogin({ email, password });
      if (!res.ok) return res;
      // Intentionally load server state only — NEVER auto-upload existing localStorage guest data
      const loaded = await refreshSummary();
      if (!loaded) {
        return {
          ok: false,
          status: 503,
          code: 'SUMMARY_LOAD_FAILED',
          message: 'Signed in, but could not load study summary from database.',
        };
      }
      return { ok: true };
    },
    [refreshSummary]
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

  const logout = useCallback(async () => {
    const res = await apiLogout();
    if (!res.ok) return res;
    setSummary(null);
    setLibraryItems([]);
    setStatus(authEnabled ? 'signed_out' : 'guest_only');
    setSyncError(null);
    return { ok: true as const };
  }, [authEnabled]);

  const logoutAll = useCallback(async () => {
    const res = await apiLogoutAll();
    if (!res.ok) return res;
    setSummary(null);
    setLibraryItems([]);
    setStatus(authEnabled ? 'signed_out' : 'guest_only');
    setSyncError(null);
    return { ok: true as const, revokedCount: res.data.revokedCount };
  }, [authEnabled]);

  const forgotPassword = useCallback(async (email: string) => {
    const res = await apiForgotPassword(email);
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

  const saveExplicitLessonProgress = useCallback(
    async (facultyId: string, contentId: string, completed: boolean) => {
      if (status !== 'signed_in') {
        return { ok: true as const };
      }
      const res = await apiPutLessonProgress(contentId, {
        facultyId,
        contentKind: 'lesson',
        status: completed ? 'completed' : 'not_started',
      });
      if (!res.ok) {
        if (res.status === 401) {
          setSummary(null);
          setLibraryItems([]);
          setStatus('signed_out');
        }
        setSyncError(toSyncErrorNotice(res, 'ذخیرهٔ تکمیل درس', 'save lesson completion'));
        return res;
      }
      await refreshSummary();
      return { ok: true as const };
    },
    [status, refreshSummary]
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
      const res = await apiPutStudyPosition(contentId, {
        facultyId,
        ...opts,
      });
      if (!res.ok) {
        if (res.status === 401) {
          setSummary(null);
          setLibraryItems([]);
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
      setSyncError(null);
      return { ok: true as const };
    },
    [status]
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
      const res = await apiPutBookmark(contentId, {
        contentKind: opts?.contentKind ?? 'lesson',
        anchorId: opts?.anchorId ?? '',
        label: opts?.label ?? '',
        saved,
      });
      if (!res.ok) {
        if (res.status === 401) {
          setSummary(null);
          setLibraryItems([]);
          setStatus('signed_out');
        }
        setSyncError(toSyncErrorNotice(res, 'ذخیرهٔ نشانک', 'save bookmark'));
        return res;
      }
      await refreshSummary();
      return { ok: true as const };
    },
    [status, refreshSummary]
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
      const res = await apiPutNote(contentId, {
        body,
        isDeleted: opts?.isDeleted,
        expectedVersion: opts?.expectedVersion,
      });
      if (!res.ok) {
        if (res.status === 401) {
          setSummary(null);
          setLibraryItems([]);
          setStatus('signed_out');
        }
        setSyncError(toSyncErrorNotice(res, 'ذخیرهٔ یادداشت خصوصی', 'save private note'));
        return res;
      }
      await refreshSummary();
      return { ok: true as const, conflictPreserved: res.data.conflictPreserved };
    },
    [status, refreshSummary]
  );

  const deleteNoteById = useCallback(
    async (noteId: string) => {
      if (status !== 'signed_in') {
        return { ok: true as const };
      }
      const res = await apiDeleteNoteById(noteId);
      if (!res.ok) {
        if (res.status === 401) {
          setSummary(null);
          setLibraryItems([]);
          setStatus('signed_out');
        }
        setSyncError(toSyncErrorNotice(res, 'حذف یادداشت', 'delete private note'));
        return res;
      }
      await refreshSummary();
      return { ok: true as const };
    },
    [status, refreshSummary]
  );

  const serverCompletedSet = useMemo(
    () => new Set<string>(summary?.completedContentIds ?? []),
    [summary?.completedContentIds]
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

  const value = useMemo<AccountSessionValue>(
    () => ({
      status,
      authEnabled,
      user: summary?.user ?? null,
      profile: summary?.profile ?? null,
      summary,
      serverCompletedSet,
      libraryItems,
      serverBookmarksSet,
      serverNotesMap,
      syncError,
      clearSyncError,
      refreshSummary,
      refreshLibrary,
      login,
      register,
      verifyEmail,
      logout,
      logoutAll,
      forgotPassword,
      resetPassword,
      updateProfile,
      saveExplicitLessonProgress,
      saveStudyPosition,
      saveBookmark,
      saveNote,
      deleteNoteById,
    }),
    [
      status,
      authEnabled,
      summary,
      serverCompletedSet,
      libraryItems,
      serverBookmarksSet,
      serverNotesMap,
      syncError,
      clearSyncError,
      refreshSummary,
      refreshLibrary,
      login,
      register,
      verifyEmail,
      logout,
      logoutAll,
      forgotPassword,
      resetPassword,
      updateProfile,
      saveExplicitLessonProgress,
      saveStudyPosition,
      saveBookmark,
      saveNote,
      deleteNoteById,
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
