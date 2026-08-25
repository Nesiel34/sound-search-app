import type { StorageBackend } from "./StorageBackend";

export const MAX_RECENT_SEARCHES = 5;
const STORAGE_KEY = "soundSearch.recentSearches";

/**
 * Pure function: given the current recent-search list and a newly
 * searched term, returns the next list.
 * - Case-insensitive de-duplication (re-searching a term moves it to top).
 * - Newest first.
 * - Capped at MAX_RECENT_SEARCHES.
 * No I/O, no DOM — trivial to unit test.
 */
export function addRecentSearch(current: string[], term: string): string[] {
  const trimmed = term.trim();
  if (!trimmed) return current;

  const withoutDuplicate = current.filter(
    (existing) => existing.toLowerCase() !== trimmed.toLowerCase()
  );

  return [trimmed, ...withoutDuplicate].slice(0, MAX_RECENT_SEARCHES);
}

export class RecentSearchesStore {
  constructor(private readonly backend: StorageBackend) {}

  load(): string[] {
    const raw = this.backend.getItem(STORAGE_KEY);
    if (!raw) return [];
    try {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.every((item) => typeof item === "string")) {
        return parsed;
      }
      return [];
    } catch {
      return [];
    }
  }

  save(terms: string[]): void {
    this.backend.setItem(STORAGE_KEY, JSON.stringify(terms));
  }

  record(term: string): string[] {
    const next = addRecentSearch(this.load(), term);
    this.save(next);
    return next;
  }
}
