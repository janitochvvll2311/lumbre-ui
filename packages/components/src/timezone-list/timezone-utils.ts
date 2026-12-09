export type TimeZoneLabelFormat = 'full' | 'city';

const FALLBACK_ZONES = [
  'UTC',
  'Africa/Cairo',
  'Africa/Johannesburg',
  'Africa/Lagos',
  'Africa/Nairobi',
  'America/Anchorage',
  'America/Argentina/Buenos_Aires',
  'America/Bogota',
  'America/Chicago',
  'America/Denver',
  'America/Lima',
  'America/Los_Angeles',
  'America/Mexico_City',
  'America/New_York',
  'America/Phoenix',
  'America/Sao_Paulo',
  'America/Toronto',
  'Asia/Bangkok',
  'Asia/Dhaka',
  'Asia/Dubai',
  'Asia/Hong_Kong',
  'Asia/Jakarta',
  'Asia/Karachi',
  'Asia/Kolkata',
  'Asia/Seoul',
  'Asia/Shanghai',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Australia/Adelaide',
  'Australia/Brisbane',
  'Australia/Perth',
  'Australia/Sydney',
  'Europe/Amsterdam',
  'Europe/Athens',
  'Europe/Berlin',
  'Europe/Brussels',
  'Europe/Dublin',
  'Europe/Helsinki',
  'Europe/Istanbul',
  'Europe/Kyiv',
  'Europe/Lisbon',
  'Europe/London',
  'Europe/Madrid',
  'Europe/Moscow',
  'Europe/Paris',
  'Europe/Prague',
  'Europe/Rome',
  'Europe/Vienna',
  'Europe/Warsaw',
  'Europe/Zurich',
  'Pacific/Auckland',
  'Pacific/Honolulu',
];

const offsetCache = new Map<string, string>();
let availableCache: string[] | null = null;

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

/** Returns whether a string is a valid IANA time zone. */
export function isValidTimeZone(zone: string): boolean {
  if (!zone) return false;
  try {
    new Intl.DateTimeFormat('en', { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

/** Returns the available IANA zones, with a curated fallback. */
export function availableTimeZones(): string[] {
  if (availableCache) return availableCache;

  let zones: string[] = [];
  try {
    const supported = (
      Intl as typeof Intl & { supportedValuesOf?: (key: string) => string[] }
    ).supportedValuesOf?.('timeZone');
    if (supported?.length) zones = supported;
  } catch {
    zones = [];
  }

  if (zones.length === 0) zones = FALLBACK_ZONES;
  if (!zones.includes('UTC')) zones = ['UTC', ...zones];
  availableCache = zones.filter(isValidTimeZone);
  return availableCache;
}

/** Returns the city segment of a zone identifier. */
export function timeZoneCity(zone: string): string {
  if (zone === 'UTC' || !zone.includes('/')) return zone;
  return zone.split('/').slice(1).join(' / ').replaceAll('_', ' ');
}

/** Returns the region segment of a zone identifier. */
export function timeZoneRegion(zone: string): string {
  if (!zone.includes('/')) return zone;
  return zone.split('/')[0] ?? zone;
}

/** Formats a zone for display as `Region / City` or only the city. */
export function formatTimeZoneLabel(zone: string, format: TimeZoneLabelFormat = 'full'): string {
  if (format === 'city' || !zone.includes('/')) return timeZoneCity(zone);
  return `${timeZoneRegion(zone)} / ${timeZoneCity(zone)}`;
}

/** Resolves an instant from an optional ISO string, falling back to now. */
export function resolveTimeZoneInstant(value: string): Date {
  if (!value) return new Date();
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

/** Returns the short UTC offset for a zone at an instant, such as `GMT+2`. */
export function formatTimeZoneOffset(zone: string, at: string, locale: string): string {
  if (!isValidTimeZone(zone)) return '';
  const instant = resolveTimeZoneInstant(at);
  const key = `${locale}|${zone}|${Math.floor(instant.getTime() / 60_000)}`;
  const cached = offsetCache.get(key);
  if (cached !== undefined) return cached;

  let offset: string;
  try {
    const formatter = new Intl.DateTimeFormat(locale, {
      timeZone: zone,
      timeZoneName: 'shortOffset',
    });
    offset =
      formatter.formatToParts(instant).find((part) => part.type === 'timeZoneName')?.value ?? '';
  } catch {
    offset = '';
  }

  if (offsetCache.size > 500) offsetCache.clear();
  offsetCache.set(key, offset);
  return offset;
}

/** Normalizes a query and a zone into comparable searchable text. */
export function timeZoneSearchText(
  zone: string,
  locale: string,
  at: string,
  labelFormat: TimeZoneLabelFormat,
): string {
  return normalize(
    `${zone} ${formatTimeZoneLabel(zone, labelFormat)} ${formatTimeZoneOffset(zone, at, locale)}`,
  );
}

/** Returns whether a zone matches a normalized typeahead query. */
export function matchesTimeZoneQuery(
  zone: string,
  query: string,
  locale: string,
  at: string,
  labelFormat: TimeZoneLabelFormat,
): boolean {
  const normalized = normalize(query);
  if (!normalized) return true;

  const text = normalize(`${zone} ${formatTimeZoneLabel(zone, labelFormat)}`);
  if (text.includes(normalized)) return true;

  // Offset search is expensive, so only try it for queries with digits.
  if (!/\d/.test(normalized)) return false;
  return normalize(formatTimeZoneOffset(zone, at, locale)).includes(normalized);
}
