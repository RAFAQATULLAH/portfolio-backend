export interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

export class TTLCache<T> {
  readonly #entries = new Map<string, CacheEntry<T>>();
  readonly #pending = new Map<string, Promise<T>>();

  constructor(readonly ttlMilliseconds = 60_000) {
    if (!Number.isFinite(ttlMilliseconds) || ttlMilliseconds <= 0) {
      throw new RangeError('Cache TTL must be a positive number of milliseconds');
    }
  }

  get(key: string): T | undefined {
    const entry = this.#entries.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt <= Date.now()) {
      this.#entries.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key: string, value: T): void {
    this.#entries.set(key, { value, expiresAt: Date.now() + this.ttlMilliseconds });
  }

  async getOrLoad(key: string, loader: () => Promise<T>): Promise<T> {
    const cached = this.get(key);
    if (cached !== undefined) return cached;

    const pending = this.#pending.get(key);
    if (pending) return pending;

    const loadPromise = loader();
    this.#pending.set(key, loadPromise);
    try {
      const value = await loadPromise;
      this.set(key, value);
      return value;
    } finally {
      if (this.#pending.get(key) === loadPromise) this.#pending.delete(key);
    }
  }

  clear(): void {
    this.#entries.clear();
    this.#pending.clear();
  }
}
