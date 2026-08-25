import type { StorageBackend } from "./StorageBackend";
import type { ViewMode } from "../types";

const STORAGE_KEY = "soundSearch.viewMode";

export class ViewModeStore {
  constructor(private readonly backend: StorageBackend) {}

  load(): ViewMode {
    const raw = this.backend.getItem(STORAGE_KEY);
    return raw === "tile" ? "tile" : "list";
  }

  save(mode: ViewMode): void {
    this.backend.setItem(STORAGE_KEY, mode);
  }
}
