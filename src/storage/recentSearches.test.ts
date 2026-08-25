import { describe, it, expect } from "vitest";
import { addRecentSearch, MAX_RECENT_SEARCHES, RecentSearchesStore } from "./recentSearches";
import { createMemoryStorage } from "./StorageBackend";

describe("addRecentSearch", () => {
  it("adds a new term to the front", () => {
    expect(addRecentSearch([], "adele")).toEqual(["adele"]);
    expect(addRecentSearch(["adele"], "queen")).toEqual(["queen", "adele"]);
  });

  it("moves a re-searched term to the top instead of duplicating it", () => {
    const result = addRecentSearch(["queen", "adele", "drake"], "adele");
    expect(result).toEqual(["adele", "queen", "drake"]);
    expect(result.filter((t) => t === "adele")).toHaveLength(1);
  });

  it("de-duplicates case-insensitively", () => {
    const result = addRecentSearch(["Adele"], "adele");
    expect(result).toEqual(["adele"]);
  });

  it("ignores blank input", () => {
    expect(addRecentSearch(["adele"], "   ")).toEqual(["adele"]);
  });

  it("caps the list at MAX_RECENT_SEARCHES", () => {
    const seed = ["a", "b", "c", "d", "e"];
    expect(seed).toHaveLength(MAX_RECENT_SEARCHES);
    const result = addRecentSearch(seed, "f");
    expect(result).toHaveLength(MAX_RECENT_SEARCHES);
    expect(result).toEqual(["f", "a", "b", "c", "d"]);
  });
});

describe("RecentSearchesStore", () => {
  it("persists and reloads terms via the injected backend", () => {
    const backend = createMemoryStorage();
    const store = new RecentSearchesStore(backend);

    expect(store.load()).toEqual([]);
    store.record("adele");
    store.record("queen");

    const reloaded = new RecentSearchesStore(backend);
    expect(reloaded.load()).toEqual(["queen", "adele"]);
  });

  it("recovers gracefully from corrupted storage content", () => {
    const backend = createMemoryStorage();
    backend.setItem("soundSearch.recentSearches", "{not valid json");
    const store = new RecentSearchesStore(backend);
    expect(store.load()).toEqual([]);
  });
});
