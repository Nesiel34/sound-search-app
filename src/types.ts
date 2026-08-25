/**
 * Provider-agnostic domain types.
 * The UI and state layers only ever talk to these shapes,
 * never to a specific provider's raw response format.
 */

export interface TrackResult {
  id: string;
  title: string;
  authorName: string;
  imageUrl: string;
  /** URL usable inside an <iframe> to embed + play the track. */
  embedUrl: string;
  /** Link to the track on the provider's own site. */
  sourceUrl: string;
}

export interface SearchPage {
  items: TrackResult[];
  /** Opaque cursor for the next page, or null if there is no next page. */
  nextCursor: string | null;
  /** Opaque cursor for the previous page, or null if there is no previous page. */
  previousCursor: string | null;
}

export type ViewMode = "list" | "tile";
