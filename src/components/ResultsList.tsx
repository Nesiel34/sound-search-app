import type { TrackResult, ViewMode } from "../types";
import { ResultItem } from "./ResultItem";

interface ResultsListProps {
  items: TrackResult[];
  viewMode: ViewMode;
  onSelect: (track: TrackResult, originRect: DOMRect) => void;
}

export function ResultsList({ items, viewMode, onSelect }: ResultsListProps) {
  return (
    <ul className={`results results--${viewMode}`} aria-label="Search results">
      {items.map((track) => (
        <ResultItem key={track.id} track={track} viewMode={viewMode} onSelect={onSelect} />
      ))}
    </ul>
  );
}
