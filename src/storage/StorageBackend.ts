/**
 * Minimal key/value contract. Production code uses window.localStorage;
 * tests use an in-memory fake — no jsdom required, and the storage
 * layer stays decoupled from the DOM.
 */
export interface StorageBackend {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function createMemoryStorage(): StorageBackend {
  const map = new Map<string, string>();
  return {
    getItem: (key) => (map.has(key) ? map.get(key)! : null),
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
}

export function getBrowserStorage(): StorageBackend {
  return window.localStorage;
}
