import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth, authFetch, logOut as firebaseLogOut, signInWithGoogle } from '../../lib/firebase';
import {
  ALLOWED_CLOUD_STATE_KEYS,
  classifyDynamicStorageKey,
  CLOUD_DYNAMIC_BUCKET_KEYS,
  CLOUD_LOCAL_CHANGED_EVENT,
  CLOUD_STATE_STORAGE_MAP,
  CLOUD_UNION_ARRAY_KEYS,
  isCloudStringStateKey,
  isDynamicCloudBucketKey,
  STATIC_CLOUD_STATE_KEYS,
  type CloudStateKey,
  type DynamicCloudBucketKey,
  type StaticCloudStateKey,
} from '../../platform/storage/cloud_state_keys';

export interface CloudUserProfile {
  uid: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  preferredLang: string | null;
  preferredTheme: string | null;
  activeFacultyId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CloudAuthContextValue {
  status: 'loading' | 'signed_out' | 'signed_in';
  isSignedIn: boolean;
  user: CloudUserProfile | null;
  syncing: boolean;
  lastSyncedAt: string | null;
  error: string | null;
  clearError: () => void;
  signInWithGoogleAccount: () => Promise<boolean>;
  signOutCloud: () => Promise<void>;
  syncNow: () => Promise<boolean>;
  updateCloudProfile: (patch: {
    displayName?: string | null;
    preferredLang?: 'fa' | 'en' | 'bi' | null;
    preferredTheme?: 'light' | 'dark' | 'sepia' | null;
    activeFacultyId?: string | null;
  }) => Promise<boolean>;
}

const CloudAuthContext = createContext<CloudAuthContextValue | null>(null);

const LAST_SYNCED_STORAGE_KEY = 'omran_cloud_synced_at_v1';
const MAX_SINGLE_DYNAMIC_VALUE_LEN = 512_000;
const MAX_BUCKET_ENTRIES = 250;

const RESTORE_EVENTS = [
  'omran:home-study-progress-updated',
  'daneshkade-study-progress-updated',
  'fac04-study-updated',
  'fac03-study-updated',
  'daneshkade-fac10-updated',
  'omran:study-prefs-updated',
  'omran:cloud-state-restored',
] as const;

const LOCAL_UPDATE_EVENTS = [
  CLOUD_LOCAL_CHANGED_EVENT,
  'omran:home-study-progress-updated',
  'daneshkade-study-progress-updated',
  'fac04-study-updated',
  'fac03-study-updated',
  'daneshkade-fac10-updated',
  'omran:study-prefs-updated',
] as const;

export function isGoogleAvatarUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && parsed.hostname.endsWith('.googleusercontent.com');
  } catch {
    return false;
  }
}

interface LocalSnapshotEntry {
  stateKey: CloudStateKey;
  raw: string;
  payload: unknown;
}

function stableStringifyRecord(record: Record<string, string>): string {
  const sorted: Record<string, string> = {};
  for (const key of Object.keys(record).sort()) {
    sorted[key] = record[key];
  }
  return JSON.stringify(sorted);
}

function sanitizeDynamicRecord(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, string> = {};
  let count = 0;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    if (typeof v !== 'string') continue;
    if (v.length > MAX_SINGLE_DYNAMIC_VALUE_LEN) continue;
    if (classifyDynamicStorageKey(k) === null) continue;
    out[k] = v;
    count += 1;
    if (count >= MAX_BUCKET_ENTRIES) break;
  }
  return out;
}

function readLocalStateEntries(): LocalSnapshotEntry[] {
  if (typeof window === 'undefined') return [];
  const entries: LocalSnapshotEntry[] = [];

  // 1. Static mapped university keys (both JSON and plain-string encodings)
  for (const stateKey of STATIC_CLOUD_STATE_KEYS) {
    const storageKey = CLOUD_STATE_STORAGE_MAP[stateKey];
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw === null || raw.length === 0) continue;
      if (isCloudStringStateKey(stateKey)) {
        entries.push({ stateKey, raw, payload: raw });
        continue;
      }
      const parsed: unknown = JSON.parse(raw);
      if (parsed === null || parsed === undefined) continue;
      entries.push({ stateKey, raw, payload: parsed });
    } catch {
      // Skip malformed or inaccessible local entries
    }
  }

  // 2. Dynamic / future-proof university keys grouped into bucket rows
  const buckets: Record<DynamicCloudBucketKey, Record<string, string>> = {
    chopra_reading_parts: {},
    lesson_note_drafts: {},
    arshad_1264_drafts: {},
    english_voices: {},
    university_extra_state: {},
  };

  try {
    const len = window.localStorage.length;
    for (let i = 0; i < len; i += 1) {
      const storageKey = window.localStorage.key(i);
      if (!storageKey) continue;
      const bucketKey = classifyDynamicStorageKey(storageKey);
      if (!bucketKey) continue;
      const rawVal = window.localStorage.getItem(storageKey);
      if (rawVal === null || rawVal.length > MAX_SINGLE_DYNAMIC_VALUE_LEN) continue;
      const bucket = buckets[bucketKey];
      if (Object.keys(bucket).length < MAX_BUCKET_ENTRIES) {
        bucket[storageKey] = rawVal;
      }
    }
  } catch {
    // Ignore storage enumeration errors
  }

  for (const bucketKey of CLOUD_DYNAMIC_BUCKET_KEYS) {
    const bucket = buckets[bucketKey];
    if (Object.keys(bucket).length === 0) continue;
    entries.push({
      stateKey: bucketKey,
      raw: stableStringifyRecord(bucket),
      payload: bucket,
    });
  }

  return entries;
}

function readLocalSyncTimestamp(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(LAST_SYNCED_STORAGE_KEY);
    if (!raw) return 0;
    const ms = Date.parse(raw);
    return Number.isFinite(ms) ? ms : 0;
  } catch {
    return 0;
  }
}

function writeLocalSyncTimestamp(iso: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LAST_SYNCED_STORAGE_KEY, iso);
  } catch {
    // Ignore storage quota / private-mode errors
  }
}

function scoreJourneyRichness(value: unknown): number {
  if (!value || typeof value !== 'object') return 0;
  const obj = value as Record<string, unknown>;
  const xp = typeof obj.xp === 'number' && Number.isFinite(obj.xp) ? obj.xp : 0;
  const recordsCount =
    obj.records && typeof obj.records === 'object' ? Object.keys(obj.records as object).length : 0;
  const placedCount = Array.isArray(obj.placed) ? obj.placed.length : 0;
  const daysCount =
    obj.days && typeof obj.days === 'object' ? Object.keys(obj.days as object).length : 0;
  return xp * 10 + recordsCount * 50 + placedCount * 40 + daysCount * 15;
}

function isEmptyJsonLike(value: unknown): boolean {
  if (value === null || value === undefined || value === '') return true;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value as object).length === 0;
  return false;
}

function serializeStaticPayload(stateKey: StaticCloudStateKey, payload: unknown): string | null {
  if (isCloudStringStateKey(stateKey)) {
    return typeof payload === 'string' ? payload : null;
  }
  try {
    return JSON.stringify(payload);
  } catch {
    return null;
  }
}

function writeStaticEntry(stateKey: StaticCloudStateKey, payload: unknown): string | null {
  if (typeof window === 'undefined') return null;
  const storageKey = CLOUD_STATE_STORAGE_MAP[stateKey];
  const serialized = serializeStaticPayload(stateKey, payload);
  if (serialized === null) return null;
  try {
    window.localStorage.setItem(storageKey, serialized);
    return serialized;
  } catch {
    return null;
  }
}

function writeDynamicBucketEntries(record: Record<string, string>): string | null {
  if (typeof window === 'undefined') return null;
  const applied: Record<string, string> = {};
  for (const [storageKey, rawVal] of Object.entries(record)) {
    if (classifyDynamicStorageKey(storageKey) === null) continue;
    try {
      window.localStorage.setItem(storageKey, rawVal);
      applied[storageKey] = rawVal;
    } catch {
      // Ignore quota errors for individual keys
    }
  }
  return stableStringifyRecord(applied);
}

function mergeStringArrays(a: unknown, b: unknown): string[] | null {
  if (!Array.isArray(a) || !Array.isArray(b)) return null;
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of [...a, ...b]) {
    if (typeof item === 'string' && !seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

function shouldRestoreStaticRemoteEntry(
  stateKey: StaticCloudStateKey,
  localEntry: LocalSnapshotEntry | undefined,
  remoteEntry: { payload: unknown; updatedAt: string },
  lastLocalSyncMs: number
): boolean {
  if (!localEntry) return true;
  const remoteRaw = serializeStaticPayload(stateKey, remoteEntry.payload);
  if (remoteRaw === null || localEntry.raw === remoteRaw) return false;

  // Never let an empty cloud array/object wipe populated local progress
  if (isEmptyJsonLike(remoteEntry.payload) && !isEmptyJsonLike(localEntry.payload)) {
    return false;
  }
  // Always restore populated cloud data over fresh empty defaults on reload
  if (isEmptyJsonLike(localEntry.payload) && !isEmptyJsonLike(remoteEntry.payload)) {
    return true;
  }

  if (stateKey === 'journey') {
    const localScore = scoreJourneyRichness(localEntry.payload);
    const remoteScore = scoreJourneyRichness(remoteEntry.payload);
    if (localScore !== remoteScore) {
      return remoteScore > localScore;
    }
  }

  const remoteMs = Date.parse(remoteEntry.updatedAt);
  if (lastLocalSyncMs > 0 && Number.isFinite(remoteMs)) {
    return remoteMs > lastLocalSyncMs;
  }

  // On a browser with no prior sync mark, prefer saved cloud language/theme over app mount defaults
  if (stateKey === 'lang_mode' || stateKey === 'theme_mode' || stateKey === 'guest_avatar') {
    return true;
  }
  if (Array.isArray(localEntry.payload) && Array.isArray(remoteEntry.payload)) {
    return remoteEntry.payload.length >= localEntry.payload.length;
  }
  return remoteRaw.length >= localEntry.raw.length;
}

export const CloudAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [status, setStatus] = useState<'loading' | 'signed_out' | 'signed_in'>('loading');
  const [user, setUser] = useState<CloudUserProfile | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const hydratedUidRef = useRef<string | null>(null);
  const uploadTimerRef = useRef<number | null>(null);
  const isApplyingRemoteRef = useRef(false);
  const isUploadingRef = useRef(false);
  const lastSyncedRawRef = useRef<Map<CloudStateKey, string>>(new Map());

  const clearError = useCallback(() => setError(null), []);

  const fetchCloudWithRetry = useCallback(
    async (url: string, init: RequestInit = {}): Promise<Response> => {
      let res = await authFetch(url, init);
      if (res.status === 401 && auth.currentUser) {
        res = await authFetch(url, init, { forceRefreshToken: true });
      }
      const retryable = new Set([429, 502, 503, 504]);
      const delays = [600, 1500];
      for (const delay of delays) {
        if (!retryable.has(res.status)) break;
        await new Promise((resolve) => window.setTimeout(resolve, delay));
        res = await authFetch(url, init);
      }
      return res;
    },
    []
  );

  const uploadChangedEntries = useCallback(
    async (options: { forceAll?: boolean } = {}): Promise<boolean> => {
      if (!auth.currentUser || hydratedUidRef.current !== auth.currentUser.uid) {
        return false;
      }
      if (isUploadingRef.current || isApplyingRemoteRef.current) {
        return false;
      }
      const localEntries = readLocalStateEntries();
      const changed = options.forceAll
        ? localEntries
        : localEntries.filter(
            (entry) => lastSyncedRawRef.current.get(entry.stateKey) !== entry.raw
          );
      if (changed.length === 0) return true;

      isUploadingRef.current = true;
      setSyncing(true);
      setError(null);
      try {
        const res = await fetchCloudWithRetry('/api/cloud/state', {
          method: 'PUT',
          body: JSON.stringify({
            entries: changed.map(({ stateKey, payload }) => ({ stateKey, payload })),
          }),
        });
        if (!res.ok) {
          throw new Error(`Snapshot upload failed (HTTP ${res.status})`);
        }
        const json = (await res.json()) as { updatedAt?: string };
        const ts = json.updatedAt ?? new Date().toISOString();
        for (const entry of changed) {
          lastSyncedRawRef.current.set(entry.stateKey, entry.raw);
        }
        writeLocalSyncTimestamp(ts);
        setLastSyncedAt(ts);
        return true;
      } catch (err) {
        console.error('Cloud snapshot upload failed:', err);
        setError('ذخیرهٔ تغییرات در حساب با خطا مواجه شد.');
        return false;
      } finally {
        isUploadingRef.current = false;
        setSyncing(false);
      }
    },
    [fetchCloudWithRetry]
  );

  const hydrateFromCloud = useCallback(
    async (fbUser: FirebaseUser) => {
      setSyncing(true);
      setError(null);
      try {
        const meRes = await fetchCloudWithRetry('/api/cloud/me');

        if (!meRes.ok) {
          const contentType = meRes.headers.get('content-type') ?? '';
          const body = contentType.includes('application/json')
            ? ((await meRes.json().catch(() => ({}))) as { error?: string })
            : {};
          throw new Error(
            body.error ||
              `Could not load account profile (HTTP ${meRes.status}${contentType ? `, ${contentType.split(';')[0]}` : ''}).`
          );
        }
        const meJson = (await meRes.json()) as { user: CloudUserProfile };
        setUser(meJson.user);
        setStatus('signed_in');

        const stateRes = await fetchCloudWithRetry('/api/cloud/state');

        if (stateRes.ok) {
          const stateJson = (await stateRes.json()) as {
            state: Record<string, { payload: unknown; updatedAt: string }>;
          };
          const remoteMap = stateJson.state ?? {};
          const localEntries = readLocalStateEntries();
          const localByKey = new Map<CloudStateKey, LocalSnapshotEntry>(
            localEntries.map((entry) => [entry.stateKey, entry])
          );
          const lastLocalSyncMs = readLocalSyncTimestamp();

          const syncedRawMap = new Map<CloudStateKey, string>();
          const toUpload: LocalSnapshotEntry[] = [];
          let restoredCount = 0;

          isApplyingRemoteRef.current = true;
          try {
            for (const stateKey of ALLOWED_CLOUD_STATE_KEYS) {
              const localEntry = localByKey.get(stateKey);
              const remoteEntry = remoteMap[stateKey];

              if (isDynamicCloudBucketKey(stateKey)) {
                const localRecord =
                  localEntry && localEntry.payload && typeof localEntry.payload === 'object'
                    ? (localEntry.payload as Record<string, string>)
                    : {};
                const remoteRecord = remoteEntry ? sanitizeDynamicRecord(remoteEntry.payload) : {};
                const remoteMs = remoteEntry ? Date.parse(remoteEntry.updatedAt) : 0;
                const remoteIsNewer = lastLocalSyncMs > 0 && Number.isFinite(remoteMs) && remoteMs > lastLocalSyncMs;
                const merged: Record<string, string> = remoteIsNewer
                  ? { ...localRecord, ...remoteRecord }
                  : { ...remoteRecord, ...localRecord };
                if (Object.keys(merged).length === 0) continue;

                const mergedRaw = stableStringifyRecord(merged);
                const remoteRaw = stableStringifyRecord(remoteRecord);
                const localRaw = stableStringifyRecord(localRecord);

                if (mergedRaw !== localRaw) {
                  const written = writeDynamicBucketEntries(merged);
                  if (written !== null) {
                    restoredCount += 1;
                    syncedRawMap.set(stateKey, written);
                  }
                } else {
                  syncedRawMap.set(stateKey, localRaw);
                }

                if (mergedRaw !== remoteRaw) {
                  syncedRawMap.set(stateKey, remoteRaw);
                  toUpload.push({ stateKey, raw: mergedRaw, payload: merged });
                }
                continue;
              }

              // Static university keys
              if (remoteEntry && remoteEntry.payload !== undefined) {
                const remoteRaw = serializeStaticPayload(stateKey, remoteEntry.payload);
                if (remoteRaw === null) continue;

                // On first sync in a fresh browser, union-merge completion/bookmark arrays so nothing is lost
                if (
                  lastLocalSyncMs === 0 &&
                  localEntry &&
                  CLOUD_UNION_ARRAY_KEYS.has(stateKey) &&
                  !isEmptyJsonLike(localEntry.payload) &&
                  !isEmptyJsonLike(remoteEntry.payload)
                ) {
                  const merged = mergeStringArrays(remoteEntry.payload, localEntry.payload);
                  if (merged) {
                    const mergedRaw = JSON.stringify(merged);
                    if (mergedRaw !== localEntry.raw) {
                      const written = writeStaticEntry(stateKey, merged);
                      if (written !== null) restoredCount += 1;
                    }
                    if (mergedRaw !== remoteRaw) {
                      syncedRawMap.set(stateKey, remoteRaw);
                      toUpload.push({ stateKey, raw: mergedRaw, payload: merged });
                    } else {
                      syncedRawMap.set(stateKey, mergedRaw);
                    }
                    continue;
                  }
                }

                if (
                  shouldRestoreStaticRemoteEntry(stateKey, localEntry, remoteEntry, lastLocalSyncMs)
                ) {
                  const written = writeStaticEntry(stateKey, remoteEntry.payload);
                  if (written !== null) {
                    syncedRawMap.set(stateKey, written);
                    restoredCount += 1;
                  }
                } else if (localEntry && localEntry.raw === remoteRaw) {
                  syncedRawMap.set(stateKey, localEntry.raw);
                } else if (localEntry) {
                  syncedRawMap.set(stateKey, remoteRaw);
                  toUpload.push(localEntry);
                }
              } else if (localEntry) {
                toUpload.push(localEntry);
              }
            }

            if (restoredCount > 0) {
              for (const evName of RESTORE_EVENTS) {
                window.dispatchEvent(new Event(evName));
              }
            }
          } finally {
            window.setTimeout(() => {
              isApplyingRemoteRef.current = false;
            }, 400);
          }

          lastSyncedRawRef.current = syncedRawMap;

          if (toUpload.length > 0) {
            const seedRes = await fetchCloudWithRetry('/api/cloud/state', {
              method: 'PUT',
              body: JSON.stringify({
                entries: toUpload.map(({ stateKey, payload }) => ({ stateKey, payload })),
              }),
            });
            if (seedRes.ok) {
              const seedJson = (await seedRes.json()) as { updatedAt?: string };
              const ts = seedJson.updatedAt ?? new Date().toISOString();
              for (const entry of toUpload) {
                lastSyncedRawRef.current.set(entry.stateKey, entry.raw);
              }
              writeLocalSyncTimestamp(ts);
              setLastSyncedAt(ts);
            }
          } else {
            const ts = new Date().toISOString();
            writeLocalSyncTimestamp(ts);
            setLastSyncedAt(ts);
          }
        }

        hydratedUidRef.current = fbUser.uid;
      } catch (err) {
        console.error('Cloud account hydration failed:', err);
        setUser({
          uid: fbUser.uid,
          email: fbUser.email ?? '',
          displayName: fbUser.displayName,
          avatarUrl: fbUser.photoURL,
          preferredLang: null,
          preferredTheme: null,
          activeFacultyId: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
        setStatus('signed_in');
        setError('همگام‌سازی حساب انجام نشد. دوباره تلاش کنید.');
      } finally {
        setSyncing(false);
      }
    },
    [fetchCloudWithRetry]
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (!fbUser) {
        hydratedUidRef.current = null;
        lastSyncedRawRef.current = new Map();
        setUser(null);
        setStatus('signed_out');
        setLastSyncedAt(null);
        return;
      }
      void hydrateFromCloud(fbUser);
    });
    return () => unsubscribe();
  }, [hydrateFromCloud]);

  // Real-time debounced auto-save for the entire university, cross-tab storage events,
  // visibility/pagehide flush, and a lightweight 5s dirty-check poll for raw localStorage writes.
  useEffect(() => {
    if (status !== 'signed_in' || typeof window === 'undefined') return;

    const scheduleUpload = () => {
      if (isApplyingRemoteRef.current) return;
      if (uploadTimerRef.current !== null) {
        window.clearTimeout(uploadTimerRef.current);
      }
      uploadTimerRef.current = window.setTimeout(() => {
        uploadTimerRef.current = null;
        void uploadChangedEntries();
      }, 1200);
    };

    const flushImmediately = () => {
      if (isApplyingRemoteRef.current) return;
      if (uploadTimerRef.current !== null) {
        window.clearTimeout(uploadTimerRef.current);
        uploadTimerRef.current = null;
      }
      void uploadChangedEntries();
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushImmediately();
      }
    };

    const onStorageChange = (ev: StorageEvent) => {
      if (ev.storageArea === window.localStorage && ev.key !== LAST_SYNCED_STORAGE_KEY) {
        scheduleUpload();
      }
    };

    for (const evName of LOCAL_UPDATE_EVENTS) {
      window.addEventListener(evName, scheduleUpload);
    }
    window.addEventListener('storage', onStorageChange);
    window.addEventListener('pagehide', flushImmediately);
    document.addEventListener('visibilitychange', onVisibilityChange);

    const dirtyInterval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void uploadChangedEntries();
      }
    }, 5000);

    return () => {
      if (uploadTimerRef.current !== null) {
        window.clearTimeout(uploadTimerRef.current);
        uploadTimerRef.current = null;
      }
      window.clearInterval(dirtyInterval);
      window.removeEventListener('storage', onStorageChange);
      window.removeEventListener('pagehide', flushImmediately);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      for (const evName of LOCAL_UPDATE_EVENTS) {
        window.removeEventListener(evName, scheduleUpload);
      }
    };
  }, [status, uploadChangedEntries]);

  const signInWithGoogleAccount = useCallback(async (): Promise<boolean> => {
    setError(null);
    try {
      await signInWithGoogle();
      return true;
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return false;
      }
      if (code === 'auth/network-request-failed') {
        setError(
          'اتصال مرورگر به سرویس ورود گوگل برقرار نشد (احتمالاً به‌دلیل فیلترشکن، محدودیت اینترنت یا مسدودکنندهٔ تبلیغات). لطفاً اتصال یا فیلترشکن خود را بررسی کرده و دوباره تلاش کنید.'
        );
        return false;
      }
      if (code === 'auth/popup-blocked') {
        setError(
          'مرورگر پنجرهٔ ورود گوگل را مسدود کرد. لطفاً اجازهٔ باز شدن پنجرهٔ بازشو (Popup) را فعال کنید و دوباره امتحان کنید.'
        );
        return false;
      }
      if (code === 'auth/unauthorized-domain') {
        setError('این دامنه هنوز برای ورود با گوگل مجاز نشده است.');
        return false;
      }
      console.error('Google sign-in failed:', err);
      setError('ورود با حساب گوگل انجام نشد. لطفاً دوباره تلاش کنید.');
      return false;
    }
  }, []);

  const signOutCloud = useCallback(async (): Promise<void> => {
    setError(null);
    if (uploadTimerRef.current !== null) {
      window.clearTimeout(uploadTimerRef.current);
      uploadTimerRef.current = null;
    }
    hydratedUidRef.current = null;
    lastSyncedRawRef.current = new Map();
    await firebaseLogOut();
  }, []);

  const syncNow = useCallback(async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    if (hydratedUidRef.current !== auth.currentUser.uid) {
      await hydrateFromCloud(auth.currentUser);
      return true;
    }
    return uploadChangedEntries({ forceAll: true });
  }, [hydrateFromCloud, uploadChangedEntries]);

  const updateCloudProfile = useCallback(
    async (patch: {
      displayName?: string | null;
      preferredLang?: 'fa' | 'en' | 'bi' | null;
      preferredTheme?: 'light' | 'dark' | 'sepia' | null;
      activeFacultyId?: string | null;
    }): Promise<boolean> => {
      if (!auth.currentUser) return false;
      try {
        const res = await fetchCloudWithRetry('/api/cloud/me', {
          method: 'PATCH',
          body: JSON.stringify(patch),
        });
        if (!res.ok) return false;
        const json = (await res.json()) as { user: CloudUserProfile };
        setUser(json.user);
        return true;
      } catch {
        return false;
      }
    },
    [fetchCloudWithRetry]
  );

  const value = useMemo<CloudAuthContextValue>(
    () => ({
      status,
      isSignedIn: status === 'signed_in' && user !== null,
      user,
      syncing,
      lastSyncedAt,
      error,
      clearError,
      signInWithGoogleAccount,
      signOutCloud,
      syncNow,
      updateCloudProfile,
    }),
    [
      status,
      user,
      syncing,
      lastSyncedAt,
      error,
      clearError,
      signInWithGoogleAccount,
      signOutCloud,
      syncNow,
      updateCloudProfile,
    ]
  );

  return <CloudAuthContext.Provider value={value}>{children}</CloudAuthContext.Provider>;
};

export function useOptionalCloudAuth(): CloudAuthContextValue | null {
  return useContext(CloudAuthContext);
}
