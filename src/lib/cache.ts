interface CacheEntry<T> {
  data: T;
  expiresAt: number;
  lastAccessed: number;
}

export class MemoryCache {
  private store = new Map<string, CacheEntry<unknown>>();
  private maxSize: number;

  constructor(maxSize = 1000) {
    this.maxSize = maxSize;
  }

  get<T>(key: string): T | null {
    const entry = this.store.get(key) as CacheEntry<T> | undefined;
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    entry.lastAccessed = Date.now();
    return entry.data;
  }

  set<T>(key: string, data: T, ttlMs: number): void {
    // LRU eviction if at capacity
    if (this.store.size >= this.maxSize && !this.store.has(key)) {
      let oldestKey: string | null = null;
      let oldestTime = Infinity;
      for (const [k, v] of this.store) {
        if (v.lastAccessed < oldestTime) {
          oldestTime = v.lastAccessed;
          oldestKey = k;
        }
      }
      if (oldestKey) this.store.delete(oldestKey);
    }
    const now = Date.now();
    this.store.set(key, { data, expiresAt: now + ttlMs, lastAccessed: now });
  }

  delete(key: string): void {
    this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }
}

export const priceCache = new MemoryCache(500);
export const profileCache = new MemoryCache(200);
export const searchCache = new MemoryCache(100);
