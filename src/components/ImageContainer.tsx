import { forwardRef } from "react";
import type { TrackResult } from "../types";

interface ImageContainerProps {
  track: TrackResult | null;
  showImage: boolean;
  isPlaying: boolean;
  onImageClick: () => void;
}

/** forwardRef so App can measure this box's position for the fly-to-image animation. */
export const ImageContainer = forwardRef<HTMLDivElement, ImageContainerProps>(
  ({ track, showImage, isPlaying, onImageClick }, ref) => {
    return (
      <section className="image-container" aria-label="Now viewing" ref={ref}>
        {track ? (
          <>
            <button
              type="button"
              className={`image-container__image-button ${showImage ? "is-visible" : ""}`}
              onClick={onImageClick}
              aria-label={isPlaying ? `Now playing ${track.title}` : `Play ${track.title}`}
            >
              {track.imageUrl ? (
                <img src={track.imageUrl} alt={`${track.title} by ${track.authorName}`} />
              ) : (
                <div className="image-container__placeholder" />
              )}
              {!isPlaying && <span className="image-container__play-hint">▶</span>}
            </button>
            <p className="image-container__caption">
              {track.title} — {track.authorName}
            </p>
            {isPlaying && (
              <iframe
                className="image-container__player"
                title={`Player for ${track.title}`}
                src={track.embedUrl}
                allow="autoplay"
              />
            )}
          </>
        ) : (
          <div className="image-container__empty">Select a result to see it here</div>
        )}
      </section>
    );
  }
);

ImageContainer.displayName = "ImageContainer";
