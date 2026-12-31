import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  HOME_STUDY_PROGRESS_EVENT,
  readCompletedLessonIdsLite,
  readLastStudiedLessonLite,
  readLessonBookmarksLite,
  readLessonNotesLite,
} from '../../data/home_catalog_lite';
import {
  buildSmartUniversityReminders,
  computeNotificationStats,
  isWithinQuietHours,
  sanitizeNotificationRoute,
  type NotificationCategory,
  type NotificationStats,
  type UniversityNotificationItem,
} from '../../lib/notifications/notification_engine';
import {
  readStudyPreferences,
  type StudyDeskPreferences,
} from '../../platform/preferences/study_preferences';
import {
  apiClearReadNotifications,
  apiDeleteNotification,
  apiGetDashboardSummary,
  apiListNotifications,
  apiMarkAllNotificationsRead,
  apiUpdateNotification,
  type NotificationRecordDto,
} from '../../platform/storage/account_api';
import { getSafe, setSafe } from '../../platform/storage/safe_storage';
import { useOptionalAccountSession } from '../account/AccountSessionContext';
import { notifyGlassToast } from '../university-glass';

const LOCAL_NOTIF_STATE_KEY_PREFIX = 'omran_local_notif_state_v1:';
const STUDY_PREFS_UPDATED_EVENT = 'omran:study-prefs-updated';
const DASHBOARD_OPEN_TAB_EVENT = 'omran:dashboard-open-tab';

interface LocalReminderState {
  readIds: Record<string, string>;
  archivedIds: Record<string, string>;
  deletedIds: Record<string, true>;
}

const EMPTY_LOCAL_STATE: LocalReminderState = {
  readIds: {},
  archivedIds: {},
  deletedIds: {},
};

function readLocalState(scopeKey: string): LocalReminderState {
  const raw = getSafe(`${LOCAL_NOTIF_STATE_KEY_PREFIX}${scopeKey}`);
  if (!raw) return EMPTY_LOCAL_STATE;
  try {
    const parsed = JSON.parse(raw) as Partial<LocalReminderState>;
    return {
      readIds: parsed.readIds && typeof parsed.readIds === 'object' ? parsed.readIds : {},
      archivedIds:
        parsed.archivedIds && typeof parsed.archivedIds === 'object' ? parsed.archivedIds : {},
      deletedIds:
        parsed.deletedIds && typeof parsed.deletedIds === 'object' ? parsed.deletedIds : {},
    };
  } catch {
    return EMPTY_LOCAL_STATE;
  }
}

function writeLocalState(scopeKey: string, state: LocalReminderState): void {
  setSafe(`${LOCAL_NOTIF_STATE_KEY_PREFIX}${scopeKey}`, JSON.stringify(state));
}

function mapServerDto(dto: NotificationRecordDto): UniversityNotificationItem {
  return {
    id: dto.id,
    source: 'server',
    category: dto.category,
    priority: dto.priority,
    titleFa: dto.titleFa,
    titleEn: dto.titleEn,
    bodyFa: dto.bodyFa,
    bodyEn: dto.bodyEn,
    actionRoute: sanitizeNotificationRoute(dto.actionRoute),
    actionLabelFa: dto.actionLabelFa,
    actionLabelEn: dto.actionLabelEn,
    readAt: dto.readAt,
    archivedAt: dto.archivedAt,
    createdAt: dto.createdAt,
  };
}

function playGentleNotificationChime(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [587.33, 880]; // D5 -> A5 subtle bell
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.06, now + idx * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.09 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.26);
    });
    window.setTimeout(() => {
      void ctx.close().catch(() => undefined);
    }, 600);
  } catch {
    // Audio playback blocked before user gesture; fail silently
  }
}

function readLocalJourneyPulse(ownerKey: string): { xp: number; streak: number } {
  try {
    const raw =
      getSafe(`omran_journey_study_v2:${ownerKey}`) ||
      getSafe('omran_journey_study_v2:guest') ||
      getSafe('omran_journey_study_v1');
    if (!raw) return { xp: 0, streak: 0 };
    const parsed = JSON.parse(raw) as { xp?: unknown; streak?: unknown };
    return {
      xp: typeof parsed.xp === 'number' && Number.isFinite(parsed.xp) ? parsed.xp : 0,
      streak: typeof parsed.streak === 'number' && Number.isFinite(parsed.streak) ? parsed.streak : 0,
    };
  } catch {
    return { xp: 0, streak: 0 };
  }
}

export type DashboardTabTarget =
  | 'overview'
  | 'analytics'
  | 'notifications'
  | 'review'
  | 'library'
  | 'settings'
  | 'admin';

let pendingDashboardTab: DashboardTabTarget | null = null;

export function consumePendingDashboardTab(): DashboardTabTarget | null {
  const target = pendingDashboardTab;
  pendingDashboardTab = null;
  return target;
}

export function dispatchStudyPrefsUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(STUDY_PREFS_UPDATED_EVENT));
  }
}

export function dispatchOpenDashboardTab(tab: DashboardTabTarget): void {
  pendingDashboardTab = tab;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(DASHBOARD_OPEN_TAB_EVENT, { detail: { tab } }));
  }
}

export interface NotificationCenterValue {
  items: UniversityNotificationItem[];
  stats: NotificationStats;
  loading: boolean;
  streamConnected: boolean;
  refresh: () => Promise<void>;
  markRead: (item: UniversityNotificationItem, read: boolean) => Promise<void>;
  setArchived: (item: UniversityNotificationItem, archived: boolean) => Promise<void>;
  deleteItem: (item: UniversityNotificationItem) => Promise<void>;
  markAllRead: (category?: NotificationCategory) => Promise<void>;
  clearRead: () => Promise<void>;
  navigateToAction: (item: UniversityNotificationItem) => void;
  openNotificationCenter: () => void;
}

const NotificationCenterContext = createContext<NotificationCenterValue | null>(null);

export const NotificationCenterProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const account = useOptionalAccountSession();
  const isSignedIn = account?.status === 'signed_in' && Boolean(account.user?.id);
  const userId = isSignedIn ? account!.user!.id : 'guest';

  const [serverItems, setServerItems] = useState<UniversityNotificationItem[]>([]);
  const [localState, setLocalState] = useState<LocalReminderState>(() => readLocalState(userId));
  const [loading, setLoading] = useState(false);
  const [streamConnected, setStreamConnected] = useState(false);
  const [prefs, setPrefs] = useState<StudyDeskPreferences>(() => readStudyPreferences());
  const [pulseTick, setPulseTick] = useState(0);
  const [serverPulse, setServerPulse] = useState<{
    completedLessonsCount: number;
    dueReviewsCount: number;
    examsCount: number;
    bookmarksCount: number;
    notesCount: number;
    hasResumeLesson: boolean;
    resumeFacultyId: string | null;
    hasPodcastResume: boolean;
  } | null>(null);

  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;

  // Keep local reminder state scoped strictly to the active user/guest
  useEffect(() => {
    setLocalState(readLocalState(userId));
  }, [userId]);

  // Listen for study preferences & progress updates across the entire university
  useEffect(() => {
    const onPrefs = () => setPrefs(readStudyPreferences());
    const onProgress = () => setPulseTick((t) => t + 1);
    window.addEventListener(STUDY_PREFS_UPDATED_EVENT, onPrefs);
    window.addEventListener(HOME_STUDY_PROGRESS_EVENT, onProgress);
    window.addEventListener('storage', onPrefs);
    return () => {
      window.removeEventListener(STUDY_PREFS_UPDATED_EVENT, onPrefs);
      window.removeEventListener(HOME_STUDY_PROGRESS_EVENT, onProgress);
      window.removeEventListener('storage', onPrefs);
    };
  }, []);

  const refresh = useCallback(async () => {
    if (!isSignedIn) {
      setServerItems([]);
      setServerPulse(null);
      return;
    }
    setLoading(true);
    const [inboxRes, archivedRes, summaryRes] = await Promise.all([
      apiListNotifications({ status: 'all', limit: 80 }),
      apiListNotifications({ status: 'archived', limit: 40 }),
      apiGetDashboardSummary(),
    ]);
    setLoading(false);

    if (inboxRes.ok) {
      const merged = new Map<string, UniversityNotificationItem>();
      for (const n of inboxRes.data.notifications) {
        merged.set(n.id, mapServerDto(n));
      }
      if (archivedRes.ok) {
        for (const n of archivedRes.data.notifications) {
          if (!merged.has(n.id)) merged.set(n.id, mapServerDto(n));
        }
      }
      setServerItems(Array.from(merged.values()));
    }

    if (summaryRes.ok) {
      const s = summaryRes.data;
      setServerPulse({
        completedLessonsCount: s.counts.completedTotal,
        dueReviewsCount: (s.counts.dueFlashcardsCount ?? 0) + (s.counts.wrongAnswersCount ?? 0),
        examsCount: (s.counts.liveExamsCount ?? 0) + (s.counts.importedExamsCount ?? 0),
        bookmarksCount: s.counts.bookmarksCount,
        notesCount: s.counts.notesCount,
        hasResumeLesson: Boolean(s.resume),
        resumeFacultyId: s.resume?.facultyId ?? null,
        hasPodcastResume: Boolean(s.resume && s.resume.mediaPositionSec > 10),
      });
    }
  }, [isSignedIn]);

  // Initial fetch on sign-in / user switch
  useEffect(() => {
    void refresh();
  }, [refresh, userId]);

  const handleIncomingLiveNotification = useCallback((raw: NotificationRecordDto) => {
    const mapped = mapServerDto(raw);
    setServerItems((prev) => {
      if (prev.some((x) => x.id === mapped.id)) return prev;
      return [mapped, ...prev];
    });

    const curPrefs = prefsRef.current;
    if (!curPrefs.notificationsEnabled) return;
    if (!curPrefs.notificationsCategories[mapped.category]) return;

    const quietNow =
      curPrefs.notificationsQuietHoursEnabled &&
      isWithinQuietHours(
        new Date(),
        curPrefs.notificationsQuietStartHour,
        curPrefs.notificationsQuietEndHour
      );
    // Urgent security alerts bypass quiet hours so the user is never blind to account changes
    const allowInterrupt = !quietNow || mapped.priority === 'urgent' || mapped.category === 'security';
    if (!allowInterrupt) return;

    if (curPrefs.notificationsToastEnabled) {
      notifyGlassToast(mapped.titleFa, {
        description: mapped.bodyFa.slice(0, 120),
        variant:
          mapped.category === 'security' || mapped.priority === 'urgent'
            ? 'error'
            : mapped.category === 'exam' || mapped.category === 'academic'
              ? 'success'
              : 'default',
      });
    }

    if (curPrefs.soundEffectsEnabled && curPrefs.notificationsSoundEnabled) {
      playGentleNotificationChime();
    }

    if (
      curPrefs.notificationsBrowserPushEnabled &&
      typeof window !== 'undefined' &&
      'Notification' in window &&
      window.Notification.permission === 'granted' &&
      document.visibilityState === 'hidden'
    ) {
      try {
        new window.Notification(mapped.titleFa, {
          body: mapped.bodyFa.slice(0, 140),
          icon: '/images/university_crest.webp',
        });
      } catch {
        // Ignore browser notification errors in restricted iframes
      }
    }
  }, []);

  // Real-time Server-Sent Events (SSE) subscription with automatic reconnect reconciliation
  useEffect(() => {
    if (!isSignedIn || typeof window === 'undefined' || typeof EventSource === 'undefined') {
      setStreamConnected(false);
      return;
    }

    let closed = false;
    let source: EventSource | null = null;
    let reconnectTimer: number | null = null;
    let reconnectAttempts = 0;

    const connect = () => {
      if (closed) return;
      source = new EventSource('/api/v1/notifications/stream', { withCredentials: true });

      source.addEventListener('connected', () => {
        setStreamConnected(true);
        if (reconnectAttempts > 0) {
          // Reconcile state after reconnect so missed notifications appear immediately
          void refresh();
        }
        reconnectAttempts = 0;
      });

      source.addEventListener('notification:created', (evt) => {
        try {
          const payload = JSON.parse((evt as MessageEvent).data) as {
            notification?: NotificationRecordDto;
          };
          if (payload.notification) {
            handleIncomingLiveNotification(payload.notification);
          }
        } catch {
          // Ignore malformed event
        }
      });

      source.addEventListener('notification:updated', (evt) => {
        try {
          const payload = JSON.parse((evt as MessageEvent).data) as {
            notification?: NotificationRecordDto;
          };
          if (payload.notification) {
            const mapped = mapServerDto(payload.notification);
            setServerItems((prev) => prev.map((x) => (x.id === mapped.id ? mapped : x)));
          }
        } catch {
          // Ignore malformed event
        }
      });

      source.addEventListener('notification:deleted', (evt) => {
        try {
          const payload = JSON.parse((evt as MessageEvent).data) as { notificationId?: string };
          if (payload.notificationId) {
            setServerItems((prev) => prev.filter((x) => x.id !== payload.notificationId));
          }
        } catch {
          // Ignore malformed event
        }
      });

      source.addEventListener('notification:bulk_sync', () => {
        void refresh();
      });

      source.onerror = () => {
        setStreamConnected(false);
        source?.close();
        source = null;
        if (closed) return;
        reconnectAttempts += 1;
        const backoffMs = Math.min(30_000, 1500 * Math.pow(2, Math.min(reconnectAttempts, 4)));
        reconnectTimer = window.setTimeout(connect, backoffMs);
      };
    };

    connect();

    return () => {
      closed = true;
      setStreamConnected(false);
      if (reconnectTimer !== null) window.clearTimeout(reconnectTimer);
      source?.close();
    };
  }, [isSignedIn, userId, handleIncomingLiveNotification, refresh]);

  // Build smart university-wide reminders covering all parts of Daneshgahe Omran
  const smartItems = useMemo<UniversityNotificationItem[]>(() => {
    void pulseTick;
    const localLessons = readCompletedLessonIdsLite();
    const localLast = readLastStudiedLessonLite();
    const localBookmarks = readLessonBookmarksLite();
    const localNotes = readLessonNotesLite();
    const journey = readLocalJourneyPulse(userId);

    const rawReminders = buildSmartUniversityReminders({
      isSignedIn,
      completedLessonsCount: serverPulse
        ? Math.max(serverPulse.completedLessonsCount, localLessons.length)
        : localLessons.length,
      dueReviewsCount: serverPulse?.dueReviewsCount ?? 0,
      examsCount: serverPulse?.examsCount ?? 0,
      bookmarksCount: serverPulse ? serverPulse.bookmarksCount : localBookmarks.length,
      notesCount: serverPulse ? serverPulse.notesCount : Object.keys(localNotes).length,
      savedProjectsCount: 0,
      journeyXp: journey.xp,
      journeyStreak: journey.streak,
      hasResumeLesson: serverPulse ? serverPulse.hasResumeLesson : Boolean(localLast),
      resumeFacultyId: serverPulse ? serverPulse.resumeFacultyId : localLast?.facultyId ?? null,
      hasPodcastResume: serverPulse?.hasPodcastResume ?? false,
    });

    return rawReminders
      .filter((r) => !localState.deletedIds[r.id])
      .map((r) => ({
        ...r,
        readAt: localState.readIds[r.id] ?? r.readAt,
        archivedAt: localState.archivedIds[r.id] ?? r.archivedAt,
      }));
  }, [isSignedIn, userId, serverPulse, localState, pulseTick]);

  // Combine server notifications + smart reminders, applying category preference visibility
  const items = useMemo<UniversityNotificationItem[]>(() => {
    const combined = [...serverItems, ...smartItems];
    const filtered = prefs.notificationsEnabled
      ? combined.filter((item) => {
          // Security alerts always remain visible in inbox so user never misses account warnings
          if (item.category === 'security') return true;
          return prefs.notificationsCategories[item.category];
        })
      : combined.filter((item) => item.category === 'security');
    return filtered.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  }, [serverItems, smartItems, prefs]);

  const stats = useMemo(() => computeNotificationStats(items), [items]);

  const updateLocal = useCallback(
    (updater: (prev: LocalReminderState) => LocalReminderState) => {
      setLocalState((prev) => {
        const next = updater(prev);
        writeLocalState(userId, next);
        return next;
      });
    },
    [userId]
  );

  const markRead = useCallback(
    async (item: UniversityNotificationItem, read: boolean) => {
      const nowIso = new Date().toISOString();
      if (item.source === 'smart_local') {
        updateLocal((prev) => {
          const readIds = { ...prev.readIds };
          if (read) readIds[item.id] = nowIso;
          else delete readIds[item.id];
          return { ...prev, readIds };
        });
        return;
      }
      // Optimistic update with rollback on error
      setServerItems((prev) =>
        prev.map((x) => (x.id === item.id ? { ...x, readAt: read ? nowIso : null } : x))
      );
      const res = await apiUpdateNotification(item.id, { read });
      if (res.ok) {
        const updated = mapServerDto(res.data.notification);
        setServerItems((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
      } else {
        void refresh();
      }
    },
    [updateLocal, refresh]
  );

  const setArchived = useCallback(
    async (item: UniversityNotificationItem, archived: boolean) => {
      const nowIso = new Date().toISOString();
      if (item.source === 'smart_local') {
        updateLocal((prev) => {
          const archivedIds = { ...prev.archivedIds };
          const readIds = { ...prev.readIds };
          if (archived) {
            archivedIds[item.id] = nowIso;
            readIds[item.id] = readIds[item.id] ?? nowIso;
          } else {
            delete archivedIds[item.id];
          }
          return { ...prev, archivedIds, readIds };
        });
        return;
      }
      setServerItems((prev) =>
        prev.map((x) =>
          x.id === item.id
            ? {
                ...x,
                archivedAt: archived ? nowIso : null,
                readAt: archived ? x.readAt ?? nowIso : x.readAt,
              }
            : x
        )
      );
      const res = await apiUpdateNotification(item.id, { archived });
      if (res.ok) {
        const updated = mapServerDto(res.data.notification);
        setServerItems((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
      } else {
        void refresh();
      }
    },
    [updateLocal, refresh]
  );

  const deleteItem = useCallback(
    async (item: UniversityNotificationItem) => {
      if (item.source === 'smart_local') {
        updateLocal((prev) => ({
          ...prev,
          deletedIds: { ...prev.deletedIds, [item.id]: true },
        }));
        return;
      }
      setServerItems((prev) => prev.filter((x) => x.id !== item.id));
      const res = await apiDeleteNotification(item.id);
      if (!res.ok) void refresh();
    },
    [updateLocal, refresh]
  );

  const markAllRead = useCallback(
    async (category?: NotificationCategory) => {
      const nowIso = new Date().toISOString();
      updateLocal((prev) => {
        const readIds = { ...prev.readIds };
        for (const s of smartItems) {
          if (s.archivedAt || s.readAt) continue;
          if (category && s.category !== category) continue;
          readIds[s.id] = nowIso;
        }
        return { ...prev, readIds };
      });
      if (isSignedIn) {
        setServerItems((prev) =>
          prev.map((x) => {
            if (x.archivedAt || x.readAt) return x;
            if (category && x.category !== category) return x;
            return { ...x, readAt: nowIso };
          })
        );
        const res = await apiMarkAllNotificationsRead(category);
        if (!res.ok) void refresh();
      }
    },
    [isSignedIn, smartItems, updateLocal, refresh]
  );

  const clearRead = useCallback(async () => {
    updateLocal((prev) => {
      const deletedIds = { ...prev.deletedIds };
      for (const s of smartItems) {
        if (s.readAt || s.archivedAt) deletedIds[s.id] = true;
      }
      return { ...prev, deletedIds };
    });
    if (isSignedIn) {
      setServerItems((prev) => prev.filter((x) => !x.readAt && !x.archivedAt));
      const res = await apiClearReadNotifications();
      if (!res.ok) void refresh();
    }
  }, [isSignedIn, smartItems, updateLocal, refresh]);

  const navigateToAction = useCallback(
    (item: UniversityNotificationItem) => {
      if (!item.readAt) {
        void markRead(item, true);
      }
      const safeRoute = sanitizeNotificationRoute(item.actionRoute);
      if (!safeRoute) return;

      // Support dashboard tab deep-links cleanly (e.g. #/dashboard?tab=review)
      const tabMatch = /^#\/dashboard\?tab=(overview|analytics|notifications|review|library|settings|admin)$/.exec(
        safeRoute
      );
      if (tabMatch) {
        const targetTab = tabMatch[1] as
          | 'overview'
          | 'analytics'
          | 'notifications'
          | 'review'
          | 'library'
          | 'settings'
          | 'admin';
        if (window.location.hash !== '#/dashboard') {
          window.location.hash = '#/dashboard';
        }
        window.setTimeout(() => dispatchOpenDashboardTab(targetTab), 60);
        return;
      }

      window.location.hash = safeRoute;
    },
    [markRead]
  );

  const openNotificationCenter = useCallback(() => {
    if (window.location.hash !== '#/dashboard') {
      window.location.hash = '#/dashboard';
    }
    window.setTimeout(() => dispatchOpenDashboardTab('notifications'), 60);
  }, []);

  const value = useMemo<NotificationCenterValue>(
    () => ({
      items,
      stats,
      loading,
      streamConnected,
      refresh,
      markRead,
      setArchived,
      deleteItem,
      markAllRead,
      clearRead,
      navigateToAction,
      openNotificationCenter,
    }),
    [
      items,
      stats,
      loading,
      streamConnected,
      refresh,
      markRead,
      setArchived,
      deleteItem,
      markAllRead,
      clearRead,
      navigateToAction,
      openNotificationCenter,
    ]
  );

  return (
    <NotificationCenterContext.Provider value={value}>
      {children}
    </NotificationCenterContext.Provider>
  );
};

export function useNotificationCenter(): NotificationCenterValue {
  const ctx = useContext(NotificationCenterContext);
  if (!ctx) {
    throw new Error('useNotificationCenter must be used inside NotificationCenterProvider');
  }
  return ctx;
}

export function useOptionalNotificationCenter(): NotificationCenterValue | null {
  return useContext(NotificationCenterContext);
}
