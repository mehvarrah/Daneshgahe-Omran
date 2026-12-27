/**
 * Lightweight bounded LRU-like Map cache for pure string transformations
 * (e.g. AST LaTeX compilation and KaTeX HTML rendering).
 * Prevents unbounded memory growth while giving O(1) hits on repeated
 * engineering symbols and formulas across lessons, chapters, and calculators.
 */
export class BoundedCache<V> {
  private readonly store = new Map<string, V>();
  private _hits = 0;
  private _misses = 0;

  constructor(private readonly maxEntries = 4000) {}

  get(key: string): V | undefined {
    const val = this.store.get(key);
    if (val !== undefined) {
      this._hits += 1;
      // Refresh recency for true LRU eviction
      this.store.delete(key);
      this.store.set(key, val);
      return val;
    }
    this._misses += 1;
    return undefined;
  }

  set(key: string, value: V): void {
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }
    this.store.set(key, value);
  }

  has(key: string): boolean {
    return this.store.has(key);
  }

  get size(): number {
    return this.store.size;
  }

  get hits(): number {
    return this._hits;
  }

  get misses(): number {
    return this._misses;
  }

  clear(): void {
    this.store.clear();
    this._hits = 0;
    this._misses = 0;
  }
}
