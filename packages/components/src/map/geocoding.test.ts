import { describe, expect, it, vi } from 'vitest';
import {
  createNominatimGeocoder,
  geocode,
  parseNominatimResults,
  reverseGeocode,
} from './geocoding.js';

const SAMPLE = [
  {
    place_id: 123,
    display_name: 'Madrid, Spain',
    lat: '40.4168',
    lon: '-3.7038',
    type: 'city',
    boundingbox: ['40.31', '40.64', '-3.88', '-3.51'],
  },
];

function fakeFetch(payload: unknown, status = 200) {
  return vi.fn(async (_url: string, _init?: RequestInit) => {
    void _url;
    void _init;
    return new Response(JSON.stringify(payload), { status });
  });
}

describe('map geocoding utilities', () => {
  it('parses and normalizes Nominatim results', () => {
    const results = parseNominatimResults(SAMPLE);
    expect(results).toEqual([
      {
        id: '123',
        label: 'Madrid, Spain',
        longitude: -3.7038,
        latitude: 40.4168,
        type: 'city',
        boundingBox: [-3.88, 40.31, -3.51, 40.64],
        properties: SAMPLE[0],
      },
    ]);
  });

  it('searches with query options and headers', async () => {
    const fetch = fakeFetch(SAMPLE);
    const provider = createNominatimGeocoder({
      endpoint: 'https://geo.example/',
      language: 'es',
      limit: 3,
      headers: { 'User-Agent': 'lumbre-test' },
      fetch: fetch as unknown as typeof globalThis.fetch,
    });
    const results = await provider.search({
      q: 'Madrid',
      countryCodes: ['ES'],
      bbox: [-10, 35, 5, 45],
    });

    expect(results[0]?.label).toBe('Madrid, Spain');
    expect(fetch).toHaveBeenCalledOnce();
    const url = new URL(String(fetch.mock.calls[0]?.[0]));
    expect(url.origin + url.pathname).toBe('https://geo.example/search');
    expect(url.searchParams.get('q')).toBe('Madrid');
    expect(url.searchParams.get('limit')).toBe('3');
    expect(url.searchParams.get('accept-language')).toBe('es');
    expect(url.searchParams.get('countrycodes')).toBe('ES');
    expect(url.searchParams.get('viewbox')).toBe('-10,35,5,45');
    expect(url.searchParams.get('bounded')).toBe('1');
    expect(fetch.mock.calls[0]?.[1]?.headers).toMatchObject({ 'User-Agent': 'lumbre-test' });
  });

  it('returns no results for blank queries and validates coordinates', async () => {
    const fetch = fakeFetch([]);
    const provider = createNominatimGeocoder({
      fetch: fetch as unknown as typeof globalThis.fetch,
    });
    expect(await provider.search({ q: '   ' })).toEqual([]);
    expect(fetch).not.toHaveBeenCalled();
    expect(await provider.reverse?.(Number.NaN, 0)).toBeNull();
  });

  it('reverse geocodes one coordinate', async () => {
    const fetch = fakeFetch(SAMPLE[0]);
    const result = await reverseGeocode(40.4168, -3.7038, {
      fetch: fetch as unknown as typeof globalThis.fetch,
    });
    expect(result?.label).toBe('Madrid, Spain');
    const url = new URL(String(fetch.mock.calls[0]?.[0]));
    expect(url.pathname).toBe('/reverse');
    expect(url.searchParams.get('lat')).toBe('40.4168');
    expect(url.searchParams.get('lon')).toBe('-3.7038');
  });

  it('trims multiple trailing slashes from endpoints', async () => {
    const fetch = fakeFetch(SAMPLE);
    const provider = createNominatimGeocoder({
      endpoint: 'https://geo.example///',
      fetch: fetch as unknown as typeof globalThis.fetch,
    });
    await provider.search({ q: 'Madrid' });
    const url = new URL(String(fetch.mock.calls[0]?.[0]));
    expect(url.origin + url.pathname).toBe('https://geo.example/search');
  });

  it('supports the convenience geocode helper and reports HTTP errors', async () => {
    const fetch = fakeFetch(SAMPLE);
    const results = await geocode('Madrid', {
      fetch: fetch as unknown as typeof globalThis.fetch,
    });
    expect(results).toHaveLength(1);

    const failing = createNominatimGeocoder({
      fetch: fakeFetch({}, 503) as unknown as typeof globalThis.fetch,
    });
    await expect(failing.search({ q: 'Madrid' })).rejects.toThrow('503');
  });
});
