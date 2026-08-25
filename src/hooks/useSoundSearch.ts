import { useCallback, useEffect, useReducer, useRef } from "react";
import type { SoundApiClient } from "../api/SoundApiClient";
import { initialSearchState, searchReducer } from "../state/searchReducer";

const DEBOUNCE_MS = 300;

/**
 * Owns the full lifecycle of a search: debouncing keystrokes,
 * cancelling in-flight requests with AbortController, and guarding
 * against out-of-order ("stale") responses via a monotonic requestId
 * that the reducer checks before applying a result.
 */
export function useSoundSearch(client: SoundApiClient) {
  const [state, dispatch] = useReducer(searchReducer, initialSearchState);

  const requestIdRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const runSearch = useCallback(
    (query: string, cursor: string | null | undefined) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      const requestId = ++requestIdRef.current;
      dispatch({ type: "SEARCH_START", query, requestId });

      client
        .search(query, cursor, controller.signal)
        .then((page) => {
          dispatch({ type: "SEARCH_SUCCESS", page, requestId });
        })
        .catch((err: unknown) => {
          if (err instanceof DOMException && err.name === "AbortError") return; // cancelled, not an error
          const message = err instanceof Error ? err.message : "Something went wrong.";
          dispatch({ type: "SEARCH_ERROR", message, requestId });
        });
    },
    [client]
  );

  /** Debounced entry point for text-box typing. Cancels any pending debounce + in-flight request. */
  const searchDebounced = useCallback(
    (query: string) => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      if (!query.trim()) {
        abortControllerRef.current?.abort();
        dispatch({ type: "RESET" });
        return;
      }
      debounceTimerRef.current = setTimeout(() => {
        runSearch(query, null);
      }, DEBOUNCE_MS);
    },
    [runSearch]
  );

  /** Immediate (non-debounced) search — used for explicit submit, recent-search clicks, and paging. */
  const searchNow = useCallback(
    (query: string, cursor: string | null | undefined = null) => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      runSearch(query, cursor);
    },
    [runSearch]
  );

  const goNext = useCallback(() => {
    if (state.nextCursor) searchNow(state.query, state.nextCursor);
  }, [searchNow, state.nextCursor, state.query]);

  const goPrevious = useCallback(() => {
    if (state.previousCursor) searchNow(state.query, state.previousCursor);
  }, [searchNow, state.previousCursor, state.query]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, []);

  return { state, searchDebounced, searchNow, goNext, goPrevious };
}
