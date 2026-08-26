import { useMemo, useRef, useState } from "react";
import { MixcloudApiClient } from "./api/MixcloudApiClient";
import { useSoundSearch } from "./hooks/useSoundSearch";
import { useRecentSearches } from "./hooks/useRecentSearches";
import { useViewMode } from "./hooks/useViewMode";
import { SearchBar } from "./components/SearchBar";
import { ResultsList } from "./components/ResultsList";
import { Pagination } from "./components/Pagination";
import { ViewToggle } from "./components/ViewToggle";
import { RecentSearches } from "./components/RecentSearches";
import { ImageContainer } from "./components/ImageContainer";
import { FlyingThumbnail } from "./components/FlyingThumbnail";
import { LoadingView, EmptyView, ErrorView } from "./components/StateViews";
import type { TrackResult } from "./types";
import "./App.css";

interface FlightState {
  track: TrackResult;
  originRect: DOMRect;
  targetRect: DOMRect;
}

// Swap this single line to point the whole app at a different Sound API provider.
const soundApiClient = new MixcloudApiClient();

export default function App() {
  const { state, searchDebounced, searchNow, goNext, goPrevious } = useSoundSearch(soundApiClient);
  const { terms: recentTerms, record: recordRecentSearch } = useRecentSearches();
  const { mode: viewMode, setViewMode } = useViewMode();

  const imageContainerRef = useRef<HTMLDivElement | null>(null);

  const [flight, setFlight] = useState<FlightState | null>(null);
  const [activeTrack, setActiveTrack] = useState<TrackResult | null>(null);
  const [imageVisible, setImageVisible] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  function performSearch(term: string) {
    const trimmed = term.trim();
    if (!trimmed) return;
    searchNow(trimmed, null);
    recordRecentSearch(trimmed);
  }

  function handleSelectResult(track: TrackResult, originRect: DOMRect) {
    const targetRect = imageContainerRef.current?.getBoundingClientRect();
    if (!targetRect) return;
    setImageVisible(false);
    setIsPlaying(false);
    setFlight({ track, originRect, targetRect });
  }

  function handleFlightArrived() {
    if (!flight) return;
    setActiveTrack(flight.track);
    setFlight(null);
    // Let the browser paint the (hidden) image first, then fade it in.
    requestAnimationFrame(() => requestAnimationFrame(() => setImageVisible(true)));
  }

  function handleImageClick() {
    if (activeTrack) setIsPlaying(true);
  }

  const resultsBody = useMemo(() => {
    switch (state.status) {
      case "loading":
        return <LoadingView />;
      case "error":
        return (
          <ErrorView
            message={state.errorMessage ?? "Unknown error"}
            onRetry={() => searchNow(state.query, null)}
          />
        );
      case "empty":
        return <EmptyView query={state.query} />;
      case "success":
        return <ResultsList items={state.items} viewMode={viewMode} onSelect={handleSelectResult} />;
      default:
        return null;
    }
  }, [state, viewMode]);

  return (
    <div className="app">
      <h1>Sound Search</h1>

      <div className="layout">
        <section className="search-container" aria-label="Search">
          <SearchBar onChangeDebounced={searchDebounced} onSubmit={performSearch} />

          <div className="search-container__results">{resultsBody}</div>

          <div className="search-container__footer">
            <Pagination
              hasPrevious={Boolean(state.previousCursor) && state.status !== "loading"}
              hasNext={Boolean(state.nextCursor) && state.status !== "loading"}
              onPrevious={goPrevious}
              onNext={goNext}
            />
            <ViewToggle mode={viewMode} onChange={setViewMode} />
          </div>

          <RecentSearches terms={recentTerms} onSelect={performSearch} />
        </section>

        <ImageContainer
          ref={imageContainerRef}
          track={activeTrack}
          showImage={imageVisible}
          isPlaying={isPlaying}
          onImageClick={handleImageClick}
        />
      </div>

      {flight && (
        <FlyingThumbnail
          imageUrl={flight.track.imageUrl}
          originRect={flight.originRect}
          targetRect={flight.targetRect}
          onArrived={handleFlightArrived}
        />
      )}
    </div>
  );
}
