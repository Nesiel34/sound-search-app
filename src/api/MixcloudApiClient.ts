import type { SearchPage, TrackResult } from "../types";
import { SoundApiClient, SoundApiError } from "./SoundApiClient";

const PAGE_SIZE = 6;
const BASE_URL = "https://api.mixcloud.com/search/";

interface MixcloudPictures {
  small?: string;
  medium?: string;
  large?: string;
  extra_large?: string;
  thumbnail?: string;
}

interface MixcloudUser {
  name: string;
  username: string;
}

interface MixcloudCloudcast {
  key: string;
  name: string;
  url: string;
  pictures: MixcloudPictures;
  user: MixcloudUser;
}

interface MixcloudSearchResponse {
  data: MixcloudCloudcast[];
  paging: {
    next: string | null;
    previous: string | null;
  };
}

function mapCloudcast(item: MixcloudCloudcast): TrackResult {
  const image =
    item.pictures.extra_large ??
    item.pictures.large ??
    item.pictures.medium ??
    item.pictures.small ??
    item.pictures.thumbnail ??
    "";

  return {
    id: item.key,
    title: item.name,
    authorName: item.user.name,
    imageUrl: image,
    embedUrl: `https://www.mixcloud.com/widget/iframe/?feed=${encodeURIComponent(
      item.url
    )}&autoplay=1&hide_cover=1&light=1`,
    sourceUrl: item.url,
  };
}

/**
 * Sound API client backed by Mixcloud's public search API.
 * https://www.mixcloud.com/developers/
 *
 * Paging uses Mixcloud's own cursor URLs (response.paging.next /
 * response.paging.previous) rather than a hand-rolled offset, per
 * the exam's requirement to rely on the API's real paging cursor.
 */
export class MixcloudApiClient implements SoundApiClient {
  async search(
    query: string,
    cursor: string | null | undefined,
    signal: AbortSignal
  ): Promise<SearchPage> {
    const url = cursor
      ? cursor
      : `${BASE_URL}?q=${encodeURIComponent(query)}&type=cloudcast&limit=${PAGE_SIZE}`;

    let response: Response;
    try {
      response = await fetch(url, { signal });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        throw err; // let callers distinguish cancellation from real errors
      }
      throw new SoundApiError("Network error while contacting Mixcloud.", err);
    }

    if (!response.ok) {
      throw new SoundApiError(`Mixcloud responded with status ${response.status}.`);
    }

    let json: MixcloudSearchResponse;
    try {
      json = (await response.json()) as MixcloudSearchResponse;
    } catch (err) {
      throw new SoundApiError("Could not parse Mixcloud's response.", err);
    }

    return {
      items: json.data.map(mapCloudcast),
      nextCursor: json.paging?.next ?? null,
      previousCursor: json.paging?.previous ?? null,
    };
  }
}
