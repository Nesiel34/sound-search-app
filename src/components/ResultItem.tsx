import { useRef } from "react";
import type { TrackResult, ViewMode } from "../types";

interface ResultItemProps {
  track: TrackResult;
  viewMode: ViewMode;
  onSelect: (track: TrackResult, originRect: DOMRect) => void;
}

export function ResultItem({ track, viewMode, onSelect }: ResultItemProps) {
  const ref = useRef<HTMLLIElement | null>(null);

  function handleActivate() {
    const rect = ref.current?.getBoundingClientRect();
    if (rect) onSelect(track, rect);
  }

  return (
    <li
      ref={ref}
      className={`result-item result-item--${viewMode}`}
      tabIndex={0}
      role="button"
      aria-label={`Play ${track.title} by ${track.authorName}`}
      onClick={handleActivate}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleActivate();
        }
      }}
    >
      {viewMode === "tile" && track.imageUrl && (
        <img src={track.imageUrl} alt="" className="result-item__thumb" loading="lazy" />
      )}
      <div className="result-item__text">
        <span className="result-item__title">{track.title}</span>
        <span className="result-item__author">{track.authorName}</span>
      </div>
    </li>
  );
}
