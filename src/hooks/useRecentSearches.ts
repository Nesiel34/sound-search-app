import { useMemo, useState, useCallback } from "react";
import { RecentSearchesStore } from "../storage/recentSearches";
import { getBrowserStorage } from "../storage/StorageBackend";

export function useRecentSearches() {
  const store = useMemo(() => new RecentSearchesStore(getBrowserStorage()), []);
  const [terms, setTerms] = useState<string[]>(() => store.load());

  const record = useCallback(
    (term: string) => {
      setTerms(store.record(term));
    },
    [store]
  );

  return { terms, record };
}
