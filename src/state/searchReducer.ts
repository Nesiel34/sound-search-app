import type { SearchPage, TrackResult } from "../types";

export type SearchStatus = "idle" | "loading" | "success" | "empty" | "error";

export interface SearchState {
  status: SearchStatus;
  query: string;
  items: TrackResult[];
  nextCursor: string | null;
  previousCursor: string | null;
  /** Monotonically increasing id used to ignore stale async responses. */
  requestId: number;
  errorMessage: string | null;
}

export const initialSearchState: SearchState = {
  status: "idle",
  query: "",
  items: [],
  nextCursor: null,
  previousCursor: null,
  requestId: 0,
  errorMessage: null,
};

export type SearchAction =
  | { type: "SEARCH_START"; query: string; requestId: number }
  | { type: "SEARCH_SUCCESS"; page: SearchPage; requestId: number }
  | { type: "SEARCH_ERROR"; message: string; requestId: number }
  | { type: "RESET" };

/**
 * Pure reducer: no fetch calls, no timers, no DOM. Every branch is
 * driven only by its inputs, so it's fully unit-testable and is the
 * single source of truth for "what should the UI show right now".
 *
 * Stale-response protection: an action whose requestId doesn't match
 * the *next* expected id relative to what's in state is only accepted
 * if it's >= the id already stored — callers pass a fresh, ever-
 * incrementing requestId per request and we simply keep the latest.
 */
export function searchReducer(state: SearchState, action: SearchAction): SearchState {
  switch (action.type) {
    case "SEARCH_START":
      return {
        ...state,
        status: "loading",
        query: action.query,
        requestId: action.requestId,
        errorMessage: null,
      };

    case "SEARCH_SUCCESS": {
      if (action.requestId !== state.requestId) return state; // stale response, ignore
      return {
        ...state,
        status: action.page.items.length === 0 ? "empty" : "success",
        items: action.page.items,
        nextCursor: action.page.nextCursor,
        previousCursor: action.page.previousCursor,
        errorMessage: null,
      };
    }

    case "SEARCH_ERROR": {
      if (action.requestId !== state.requestId) return state; // stale response, ignore
      return {
        ...state,
        status: "error",
        errorMessage: action.message,
      };
    }

    case "RESET":
      return initialSearchState;

    default:
      return state;
  }
}
