import type { SearchPage } from "../types";

/**
 * Anything that can search for tracks and return a page of results
 * implements this. To use a different sound provider (SoundCloud,
 * Jamendo, etc.) implement this interface and swap the instance
 * passed to the app in App.tsx — no other file needs to change.
 */
export interface SoundApiClient {
  /**
   * @param query   Free-text search query.
   * @param cursor  Opaque paging cursor previously returned by this
   *                same client (nextCursor / previousCursor). Pass
   *                null/undefined for the first page.
   * @param signal  AbortSignal to cancel an in-flight request.
   */
  search(query: string, cursor: string | null | undefined, signal: AbortSignal): Promise<SearchPage>;
}

export class SoundApiError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = "SoundApiError";
  }
}
