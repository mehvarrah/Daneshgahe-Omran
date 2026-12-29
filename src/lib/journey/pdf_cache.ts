/**
 * Pure bounded LRU cache with deterministic resource cleanup on eviction.
 * Used to cap PDF.js document handles and offscreen page canvases so memory
 * never grows unbounded during long study or exam review sessions.
 */
export interface BoundedLruCache<V> {
  get: (key: string) => V | undefined;
  set: (key: string, value: V) => void;
  delete: (key: string, evict?: boolean) => boolean;
  clear: () => void;
  size: () => number;
}

export function createBoundedLruCache<V>(
  maxEntries: number,
  onEvict?: (value: V, key: string) => void
): BoundedLruCache<V> {
  const limit = Math.max(1, Math.floor(maxEntries));
  const store = new Map<string, V>();

  return {
    get(key: string): V | undefined {
      const value = store.get(key);
      if (value === undefined) return undefined;
      // Refresh recency
      store.delete(key);
      store.set(key, value);
      return value;
    },
    set(key: string, value: V): void {
      if (store.has(key)) {
        const prev = store.get(key)!;
        store.delete(key);
        if (prev !== value) {
          onEvict?.(prev, key);
        }
      }
      store.set(key, value);
      while (store.size > limit) {
        const oldestKey = store.keys().next().value;
        if (oldestKey === undefined) break;
        const oldestValue = store.get(oldestKey)!;
        store.delete(oldestKey);
        onEvict?.(oldestValue, oldestKey);
      }
    },
    delete(key: string, evict = false): boolean {
      const prev = store.get(key);
      if (prev === undefined) return false;
      store.delete(key);
      if (evict) onEvict?.(prev, key);
      return true;
    },
    clear(): void {
      if (onEvict) {
        for (const [key, value] of store.entries()) {
          onEvict(value, key);
        }
      }
      store.clear();
    },
    size(): number {
      return store.size;
    },
  };
}
