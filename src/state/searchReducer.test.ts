import { describe, it, expect } from "vitest";
import { initialSearchState, searchReducer } from "./searchReducer";
import type { SearchPage } from "../types";

const samplePage = (overrides: Partial<SearchPage> = {}): SearchPage => ({
  items: [
    {
      id: "/a/b/",
      title: "Track",
      authorName: "Someone",
      imageUrl: "http://img",
      embedUrl: "http://embed",
      sourceUrl: "http://src",
    },
  ],
  nextCursor: "cursor-2",
  previousCursor: null,
  ...overrides,
});

describe("searchReducer", () => {
  it("moves to loading on SEARCH_START", () => {
    const state = searchReducer(initialSearchState, {
      type: "SEARCH_START",
      query: "adele",
      requestId: 1,
    });
    expect(state.status).toBe("loading");
    expect(state.query).toBe("adele");
  });

  it("moves to success with items on SEARCH_SUCCESS", () => {
    let state = searchReducer(initialSearchState, {
      type: "SEARCH_START",
      query: "adele",
      requestId: 1,
    });
    state = searchReducer(state, { type: "SEARCH_SUCCESS", page: samplePage(), requestId: 1 });
    expect(state.status).toBe("success");
    expect(state.items).toHaveLength(1);
    expect(state.nextCursor).toBe("cursor-2");
  });

  it("moves to empty when the page has no items", () => {
    let state = searchReducer(initialSearchState, {
      type: "SEARCH_START",
      query: "zzzzz",
      requestId: 1,
    });
    state = searchReducer(state, {
      type: "SEARCH_SUCCESS",
      page: samplePage({ items: [] }),
      requestId: 1,
    });
    expect(state.status).toBe("empty");
  });

  it("moves to error on SEARCH_ERROR", () => {
    let state = searchReducer(initialSearchState, {
      type: "SEARCH_START",
      query: "adele",
      requestId: 1,
    });
    state = searchReducer(state, { type: "SEARCH_ERROR", message: "boom", requestId: 1 });
    expect(state.status).toBe("error");
    expect(state.errorMessage).toBe("boom");
  });

  it("ignores a stale SEARCH_SUCCESS whose requestId doesn't match the latest request", () => {
    // Two searches fired in quick succession: request 1 then request 2.
    let state = searchReducer(initialSearchState, {
      type: "SEARCH_START",
      query: "first",
      requestId: 1,
    });
    state = searchReducer(state, { type: "SEARCH_START", query: "second", requestId: 2 });

    // The stale response for request 1 arrives late.
    state = searchReducer(state, { type: "SEARCH_SUCCESS", page: samplePage(), requestId: 1 });

    // It must be ignored: state should still reflect the loading second request.
    expect(state.status).toBe("loading");
    expect(state.query).toBe("second");
  });

  it("ignores a stale SEARCH_ERROR the same way", () => {
    let state = searchReducer(initialSearchState, {
      type: "SEARCH_START",
      query: "first",
      requestId: 1,
    });
    state = searchReducer(state, { type: "SEARCH_START", query: "second", requestId: 2 });
    state = searchReducer(state, { type: "SEARCH_ERROR", message: "stale-error", requestId: 1 });
    expect(state.status).toBe("loading");
    expect(state.errorMessage).toBeNull();
  });

  it("RESET returns to the initial state", () => {
    let state = searchReducer(initialSearchState, {
      type: "SEARCH_START",
      query: "adele",
      requestId: 1,
    });
    state = searchReducer(state, { type: "RESET" });
    expect(state).toEqual(initialSearchState);
  });
});
