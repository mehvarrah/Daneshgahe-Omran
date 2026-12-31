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
  CLOUD_STATE_STORAGE_MAP,
  type CloudStateKey,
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

const RESTORE_EVENTS = [
  'omran:home-study-progress-updated',
  'fac04-study-updated',
  'fac03-study-updated',
  'daneshkade-fac10-updated',
  'omran:cloud-state-restored',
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

function readLocalStateEntries(): Array<{ stateKey: CloudStateKey; payload: unknown }> {
  if (typeof window === 'undefined') return [];
  const entries: Array<{ stateKey: CloudStateKey; payload: unknown }> = [];
  for (const stateKey of ALLOWED_CLOUD_STATE_KEYS) {
    const storageKey = CLOUD_STATE_STORAGE_MAP[stateKey];
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) continue;
      const parsed: unknown = JSON.parse(raw);
      if (parsed === null || parsed === undefined) continue;
      entries.push({ stateKey, payload: parsed });
    } catch {
      // Skip malformed or inaccessible local entries
    }
  }
  return entries;
}

function applyCloudStateToLocalStorage(
  stateMap: Record<string, { payload: unknown; updatedAt: string }>
): number {
  if (typeof window === 'undefined') return 0;
  let restoredCount = 0;
  for (const stateKey of ALLOWED_CLOUD_STATE_KEYS) {
    const entry = stateMap[stateKey];
    if (!entry || entry.payload === undefined) continue;
    const storageKey = CLOUD_STATE_STORAGE_MAP[stateKey];
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(entry.payload));
      restoredCount += 1;
    } catch {
      // Ignore quota / private-mode failures
    }
  }
  if (restoredCount > 0) {
    for (const evName of RESTORE_EVENTS) {
      window.dispatchEvent(new Event(evName));
    }
  }
  return restoredCount;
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

  const hydrateFromCloud = useCallback(async (fbUser: FirebaseUser) => {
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
          body.error || `Could not load account profile (HTTP ${meRes.status}${contentType ? `, ${contentType.split(';')[0]}` : ''}).`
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
        const remoteKeys = Object.keys(remoteMap);

        if (remoteKeys.length > 0) {
          isApplyingRemoteRef.current = true;
          try {
            applyCloudStateToLocalStorage(remoteMap);
          } finally {
            window.setTimeout(() => {
              isApplyingRemoteRef.current = false;
            }, 300);
          }
          setLastSyncedAt(new Date().toISOString());
        } else {
          // First sign-in on a brand-new account: seed cloud storage with existing local progress.
          const localEntries = readLocalStateEntries();
          if (localEntries.length > 0) {
            const seedRes = await fetchCloudWithRetry('/api/cloud/state', {
              method: 'PUT',
              body: JSON.stringify({ entries: localEntries }),
            });
            if (seedRes.ok) {
              const seedJson = (await seedRes.json()) as { updatedAt?: string };
              setLastSyncedAt(seedJson.updatedAt ?? new Date().toISOString());
            }
          } else {
            setLastSyncedAt(new Date().toISOString());
          }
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
  }, [fetchCloudWithRetry]);

  const uploadLocalSnapshot = useCallback(async (): Promise<boolean> => {
    if (!auth.currentUser || hydratedUidRef.current !== auth.currentUser.uid) {
      return false;
    }
    const entries = readLocalStateEntries();
    if (entries.length === 0) return true;
    setSyncing(true);
    setError(null);
    try {
      const res = await fetchCloudWithRetry('/api/cloud/state', {
        method: 'PUT',
        body: JSON.stringify({ entries }),
      });
      if (!res.ok) {
        throw new Error(`Snapshot upload failed (HTTP ${res.status})`);
      }
      const json = (await res.json()) as { updatedAt?: string };
      setLastSyncedAt(json.updatedAt ?? new Date().toISOString());
      return true;
    } catch (err) {
      console.error('Cloud snapshot upload failed:', err);
      setError('ذخیرهٔ تغییرات در حساب با خطا مواجه شد.');
      return false;
    } finally {
      setSyncing(false);
    }
  }, [fetchCloudWithRetry]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (!fbUser) {
        hydratedUidRef.current = null;
        setUser(null);
        setStatus('signed_out');
        setLastSyncedAt(null);
        return;
      }
      void hydrateFromCloud(fbUser);
    });
    return () => unsubscribe();
  }, [hydrateFromCloud]);

  // Debounced auto-save when study progress updates while signed in
  useEffect(() => {
    if (status !== 'signed_in' || typeof window === 'undefined') return;
    const scheduleUpload = () => {
      if (isApplyingRemoteRef.current) return;
      if (uploadTimerRef.current !== null) {
        window.clearTimeout(uploadTimerRef.current);
      }
      uploadTimerRef.current = window.setTimeout(() => {
        uploadTimerRef.current = null;
        void uploadLocalSnapshot();
      }, 2500);
    };

    const events = [
      'omran:home-study-progress-updated',
      'omran:cloud-local-changed',
      'fac04-study-updated',
      'fac03-study-updated',
      'daneshkade-fac10-updated',
    ] as const;
    for (const evName of events) {
      window.addEventListener(evName, scheduleUpload);
    }
    return () => {
      if (uploadTimerRef.current !== null) {
        window.clearTimeout(uploadTimerRef.current);
        uploadTimerRef.current = null;
      }
      for (const evName of events) {
        window.removeEventListener(evName, scheduleUpload);
      }
    };
  }, [status, uploadLocalSnapshot]);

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
    await firebaseLogOut();
  }, []);

  const syncNow = useCallback(async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    if (hydratedUidRef.current !== auth.currentUser.uid) {
      await hydrateFromCloud(auth.currentUser);
      return true;
    }
    const uploaded = await uploadLocalSnapshot();
    if (!uploaded) return false;
    return true;
  }, [hydrateFromCloud, uploadLocalSnapshot]);

  const updateCloudProfile = useCallback(
    async (patch: {
      displayName?: string | null;
      preferredLang?: 'fa' | 'en' | 'bi' | null;
      preferredTheme?: 'light' | 'dark' | 'sepia' | null;
      activeFacultyId?: string | null;
    }): Promise<boolean> => {
      if (!auth.currentUser) return false;
      try {
        const res = await authFetch('/api/cloud/me', {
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
    []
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
