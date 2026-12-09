const ISO_TIME = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/;

export type TimePrecision = 'hour' | 'minute' | 'second';
export type HourFormat = 'auto' | '12' | '24';

export interface TimeParts {
  hours: number;
  minutes: number;
  seconds: number;
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** Parses a strict local time (`HH:mm` or `HH:mm:ss`) into parts, or returns `null`. */
export function parseTime(value: string): TimeParts | null {
  const match = ISO_TIME.exec(value);
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = Number(match[3] ?? 0);

  if (hours > 23 || minutes > 59 || seconds > 59) return null;
  return { hours, minutes, seconds };
}

/** Formats time parts using the canonical precision. */
export function formatTime(parts: TimeParts, precision: TimePrecision = 'minute'): string {
  const base = `${pad(parts.hours)}:${pad(parts.minutes)}`;
  return precision === 'second' ? `${base}:${pad(parts.seconds)}` : base;
}

/** Formats a second offset from midnight using the canonical precision. */
export function formatTimeFromSeconds(
  seconds: number,
  precision: TimePrecision = 'minute',
): string {
  const normalized = ((Math.floor(seconds) % 86400) + 86400) % 86400;
  return formatTime(
    {
      hours: Math.floor(normalized / 3600),
      minutes: Math.floor((normalized % 3600) / 60),
      seconds: normalized % 60,
    },
    precision,
  );
}

/** Total seconds since midnight, used for range comparisons. */
export function timeToSeconds(value: string): number | null {
  const parts = parseTime(value);
  if (!parts) return null;
  return parts.hours * 3600 + parts.minutes * 60 + parts.seconds;
}

/** Returns `-1`, `0` or `1` comparing two local times. */
export function compareTime(a: string, b: string): number {
  const left = timeToSeconds(a);
  const right = timeToSeconds(b);
  if (left === null || right === null) return 0;
  return left < right ? -1 : left > right ? 1 : 0;
}

/** Returns whether a time is inside inclusive bounds. */
export function isTimeWithinBounds(value: string, min: string, max: string): boolean {
  if (min && compareTime(value, min) < 0) return false;
  if (max && compareTime(value, max) > 0) return false;
  return true;
}

/**
 * Normalizes an input time to the canonical precision and step grid.
 *
 * Minutes snap down to the nearest `step`; seconds are preserved only for the
 * `second` precision. Invalid values return an empty string.
 */
export function normalizeTime(
  value: string,
  precision: TimePrecision = 'minute',
  step = 15,
): string {
  const parts = parseTime(value);
  if (!parts) return '';

  const safeStep = Math.max(1, Math.floor(step));
  const minutes = precision === 'hour' ? 0 : Math.floor(parts.minutes / safeStep) * safeStep;
  return formatTime(
    {
      hours: parts.hours,
      minutes,
      seconds: precision === 'second' ? parts.seconds : 0,
    },
    precision,
  );
}

/** Resolves whether a locale displays a 12-hour clock. */
export function localeUses12Hours(locale: string): boolean {
  try {
    return Boolean(new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions().hour12);
  } catch {
    return false;
  }
}

/** Resolves `auto` to a concrete 12/24-hour format. */
export function resolveHourFormat(format: HourFormat, locale: string): '12' | '24' {
  if (format === '12' || format === '24') return format;
  return localeUses12Hours(locale) ? '12' : '24';
}

/** Formats an hour option label, including the meridiem when using a 12-hour clock. */
export function formatHourLabel(hours: number, format: '12' | '24', locale: string): string {
  if (format === '24') return pad(hours);

  try {
    return new Intl.DateTimeFormat(locale, {
      hour: 'numeric',
      hour12: true,
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(2000, 0, 1, hours)));
  } catch {
    return pad(hours);
  }
}
