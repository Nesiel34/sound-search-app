import type { ViewMode } from "../types";

interface ViewToggleProps {
  mode: ViewMode;
  onChange: (mode: ViewMode) => void;
}

export function ViewToggle({ mode, onChange }: ViewToggleProps) {
  return (
    <div className="view-toggle" role="group" aria-label="Results view">
      <button
        type="button"
        aria-pressed={mode === "list"}
        onClick={() => onChange("list")}
        title="List view"
      >
        ☰
      </button>
      <button
        type="button"
        aria-pressed={mode === "tile"}
        onClick={() => onChange("tile")}
        title="Tile view"
      >
        ▦
      </button>
    </div>
  );
}
