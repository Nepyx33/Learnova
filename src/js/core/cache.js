// In-memory cache for GET requests with time-to-live.
// Keys are request URLs with serialized params; writes invalidate a whole resource by prefix.
export class Cache {
  constructor(ttl = 30000) {
    this.ttl = ttl;
    this.map = new Map();
  }

  get(key) {
    const entry = this.map.get(key);
    if (!entry) {
      return undefined;
    }
    if (Date.now() > entry.expires) {
      this.map.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key, value) {
    this.map.set(key, { value, expires: Date.now() + this.ttl });
    return value;
  }

  invalidate(prefix) {
    [...this.map.keys()].filter((key) => key.startsWith(prefix)).forEach((key) => this.map.delete(key));
  }

  // Returns a cached promise result or runs the loader once
  async wrap(key, loader) {
    const cached = this.get(key);
    if (cached !== undefined) {
      return cached;
    }
    const value = await loader();
    return this.set(key, value);
  }
}

export const cache = new Cache(30000);
