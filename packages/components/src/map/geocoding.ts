import { msg } from '@lumbre-ui/core/i18n';
/** Options for one geocoding query. */
export interface GeocodingQuery {
  /** Free-text place query. */
  q: string;
  /** Maximum number of results; defaults to 5. */
  limit?: number;
  /** Preferred result language as a BCP 47 tag. */
  language?: string;
  /** Restricts results to ISO 3166-1 alpha-2 country codes. */
  countryCodes?: readonly string[];
  /** Restricts results to `[west, south, east, north]` degrees. */
  bbox?: readonly [number, number, number, number];
  /** Cancels the request when aborted. */
  signal?: AbortSignal;
}

/** Options for reverse geocoding. */
export interface ReverseGeocodingOptions {
  /** Preferred result language as a BCP 47 tag. */
  language?: string;
  /** Cancels the request when aborted. */
  signal?: AbortSignal;
}

/** One normalized geocoding result. */
export interface GeocodingResult {
  /** Provider identifier as a string. */
  id: string;
  /** Human-readable place label. */
  label: string;
  /** Longitude in degrees. */
  longitude: number;
  /** Latitude in degrees. */
  latitude: number;
  /** Bounding box as `[west, south, east, north]`. */
  boundingBox?: readonly [number, number, number, number];
  /** Provider place category when available. */
  type?: string;
  /** Raw provider payload. */
  properties?: Record<string, unknown>;
}

/** Geocoding engine contract. */
export interface GeocodingProvider {
  /** Stable provider id. */
  id: string;
  /** Searches places matching the query. */
  search(query: GeocodingQuery): Promise<GeocodingResult[]>;
  /** Resolves a coordinate to the nearest place. */
  reverse?(
    latitude: number,
    longitude: number,
    options?: ReverseGeocodingOptions,
  ): Promise<GeocodingResult | null>;
}

/** Options of the Nominatim geocoder. */
export interface NominatimOptions {
  /** Base URL; defaults to `https://nominatim.openstreetmap.org`. */
  endpoint?: string;
  /** Default result language. */
  language?: string;
  /** Default result limit between 1 and 40. */
  limit?: number;
  /** Extra request headers. */
  headers?: Record<string, string>;
  /** Fetch implementation, useful in tests or non-browser runtimes. */
  fetch?: typeof fetch;
}

interface NominatimPlace {
  place_id?: string | number;
  display_name?: string;
  lat?: string | number;
  lon?: string | number;
  type?: string;
  boundingbox?: readonly (string | number)[];
  [key: string]: unknown;
}

const DEFAULT_ENDPOINT = 'https://nominatim.openstreetmap.org';

/** Parses a Nominatim JSON payload into normalized results. */
export function parseNominatimResults(data: unknown): GeocodingResult[] {
  if (!Array.isArray(data)) return [];
  const results: GeocodingResult[] = [];
  for (const raw of data as NominatimPlace[]) {
    if (!raw || typeof raw !== 'object') continue;
    const latitude = Number(raw.lat);
    const longitude = Number(raw.lon);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) continue;
    const id = raw.place_id ?? `${longitude},${latitude}`;
    const result: GeocodingResult = {
      id: String(id),
      label: String(raw.display_name ?? ''),
      longitude,
      latitude,
      properties: raw,
    };
    if (raw.type) result.type = String(raw.type);
    if (raw.boundingbox?.length === 4) {
      const [south, north, west, east] = raw.boundingbox.map(Number);
      if (
        Number.isFinite(south) &&
        Number.isFinite(north) &&
        Number.isFinite(west) &&
        Number.isFinite(east)
      ) {
        result.boundingBox = [west!, south!, east!, north!];
      }
    }
    results.push(result);
  }
  return results;
}

async function requestJson(
  url: string,
  options: NominatimOptions,
  signal: AbortSignal | undefined,
): Promise<unknown> {
  const fetcher = options.fetch ?? globalThis.fetch;
  if (!fetcher) {
    throw new Error(
      msg('No fetch implementation is available for geocoding.', {
        id: 'geocoding.noFetch',
      }),
    );
  }
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(options.headers ?? {}),
  };
  const response = await fetcher(url, {
    method: 'GET',
    headers,
    ...(signal ? { signal } : {}),
  });
  if (!response.ok) {
    throw new Error(
      `${msg('Geocoding request failed.', { id: 'geocoding.httpError' })} (${response.status})`,
    );
  }
  return response.json();
}

function endpointOf(options: NominatimOptions): string {
  const raw = options.endpoint ?? DEFAULT_ENDPOINT;
  let end = raw.length;
  while (end > 0 && raw.charCodeAt(end - 1) === 47) end -= 1;
  return raw.slice(0, end);
}

/**
 * Creates a Nominatim-backed geocoding provider.
 *
 * The provider uses the public Nominatim endpoint by default. Production apps
 * should point `endpoint` at their own instance or a commercial provider and
 * follow the public usage policy.
 */
export function createNominatimGeocoder(options: NominatimOptions = {}): GeocodingProvider {
  const defaultLimit = Math.min(40, Math.max(1, options.limit ?? 5));
  return {
    id: 'nominatim',
    async search(query: GeocodingQuery): Promise<GeocodingResult[]> {
      const text = query.q.trim();
      if (!text) return [];
      const params = new URLSearchParams({
        format: 'jsonv2',
        q: text,
        addressdetails: '1',
        limit: String(Math.min(40, Math.max(1, query.limit ?? defaultLimit))),
      });
      const language = query.language ?? options.language;
      if (language) params.set('accept-language', language);
      if (query.countryCodes?.length) params.set('countrycodes', query.countryCodes.join(','));
      if (query.bbox) params.set('viewbox', query.bbox.join(','));
      if (query.bbox) params.set('bounded', '1');
      const data = await requestJson(
        `${endpointOf(options)}/search?${params.toString()}`,
        options,
        query.signal,
      );
      return parseNominatimResults(data);
    },
    async reverse(
      latitude: number,
      longitude: number,
      reverseOptions: ReverseGeocodingOptions = {},
    ): Promise<GeocodingResult | null> {
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
      const params = new URLSearchParams({
        format: 'jsonv2',
        lat: String(latitude),
        lon: String(longitude),
        addressdetails: '1',
      });
      const language = reverseOptions.language ?? options.language;
      if (language) params.set('accept-language', language);
      const data = await requestJson(
        `${endpointOf(options)}/reverse?${params.toString()}`,
        options,
        reverseOptions.signal,
      );
      const parsed = parseNominatimResults(Array.isArray(data) ? data : [data]);
      return parsed[0] ?? null;
    },
  };
}

/** Searches places with the default Nominatim geocoder. */
export function geocode(query: string, options: NominatimOptions = {}): Promise<GeocodingResult[]> {
  return createNominatimGeocoder(options).search({ q: query });
}

/** Resolves a coordinate with the default Nominatim geocoder. */
export function reverseGeocode(
  latitude: number,
  longitude: number,
  options: NominatimOptions = {},
): Promise<GeocodingResult | null> {
  const provider = createNominatimGeocoder(options);
  return provider.reverse ? provider.reverse(latitude, longitude) : Promise.resolve(null);
}
