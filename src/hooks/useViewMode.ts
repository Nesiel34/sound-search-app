import { useMemo, useState, useCallback } from "react";
import { ViewModeStore } from "../storage/viewMode";
import { getBrowserStorage } from "../storage/StorageBackend";
import type { ViewMode } from "../types";

export function useViewMode() {
  const store = useMemo(() => new ViewModeStore(getBrowserStorage()), []);
  const [mode, setMode] = useState<ViewMode>(() => store.load());

  const setViewMode = useCallback(
    (next: ViewMode) => {
      setMode(next);
      store.save(next);
    },
    [store]
  );

  return { mode, setViewMode };
}
