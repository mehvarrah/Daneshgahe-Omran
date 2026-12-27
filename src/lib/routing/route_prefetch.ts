/**
 * Connection-aware, deduplicated route & data prefetch utility.
 *
 * Pre-warms lazy route chunks and per-faculty lesson bundles on pointer/focus
 * intent so navigation transitions avoid 2-step serial waterfalls while respecting
 * Save-Data and slow cellular connections (`slow-2g` / `2g`).
 */


export interface NetworkConnectionLike {
  saveData?: boolean;
  effectiveType?: string;
}

const prefetchedKeys = new Set<string>();

export function shouldAllowPrefetch(connection?: NetworkConnectionLike | null): boolean {
  if (!connection) return true;
  if (connection.saveData === true) return false;
  const eff = (connection.effectiveType || '').toLowerCase();
  if (eff === 'slow-2g' || eff === '2g') return false;
  return true;
}

function getBrowserConnection(): NetworkConnectionLike | null {
  if (typeof navigator === 'undefined') return null;
  const nav = navigator as Navigator & { connection?: NetworkConnectionLike };
  return nav.connection ?? null;
}

/**
 * Runs an async module/data loader at most once per session key, respecting
 * user data-saver settings. Never throws on transient network failures.
 */
export function prefetchOnce(
  key: string,
  loader: () => Promise<unknown>,
  connection: NetworkConnectionLike | null = getBrowserConnection()
): boolean {
  if (!shouldAllowPrefetch(connection)) return false;
  if (prefetchedKeys.has(key)) return false;
  prefetchedKeys.add(key);
  try {
    void loader().catch(() => {
      // Allow retry if a transient network glitch aborted prefetch
      prefetchedKeys.delete(key);
    });
  } catch {
    prefetchedKeys.delete(key);
    return false;
  }
  return true;
}

/**
 * Parallel-prefetches both the FacultiesPortalView chunk AND the specific
 * faculty's lesson data chunk so clicking a Faculty card or deep-linking
 * avoids a 2-step serial waterfall.
 */
export function prefetchFacultyRoute(
  facultyId: string | null,
  portalLoader: () => Promise<unknown>,
  connection: NetworkConnectionLike | null = getBrowserConnection()
): void {
  prefetchOnce('view:faculties', portalLoader, connection);
  if (facultyId) {
    prefetchOnce(
      `faculty-data:${facultyId}`,
      () => import('../faculty/faculty_lessons_loader').then((m) => m.loadFacultyLessons(facultyId)),
      connection
    );
  }
}

/** Exposed strictly for deterministic unit tests */
export function resetPrefetchRegistryForTests(): void {
  prefetchedKeys.clear();
}
