const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** Parses a strict `YYYY-MM-DD` string into a UTC date, or returns `null`. */
export function parseISODate(value: string): Date | null {
  const match = ISO_DATE.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

/** Formats a date as a strict `YYYY-MM-DD` string. */
export function formatISODate(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

/** Returns today's local date as `YYYY-MM-DD`. */
export function todayISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Adds days to an ISO date. */
export function addDays(value: string, days: number): string {
  const date = parseISODate(value);
  if (!date) return value;
  date.setUTCDate(date.getUTCDate() + days);
  return formatISODate(date);
}

/** Adds months, clamping the day to the target month. */
export function addMonths(value: string, months: number): string {
  const date = parseISODate(value);
  if (!date) return value;

  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  date.setUTCDate(Math.min(day, lastDay));
  return formatISODate(date);
}

/** Returns the first day of the month for an ISO date or month key. */
export function startOfMonth(value: string): string {
  const date = parseISODate(value);
  if (date) return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-01`;

  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return value;
  return `${match[1]}-${match[2]}-01`;
}

/** Returns the ISO month key (`YYYY-MM`) for an ISO date. */
export function monthKey(value: string): string {
  return value.slice(0, 7);
}

/** Returns the UTC day of week: 0 = Sunday, 6 = Saturday. */
export function dayOfWeek(value: string): number {
  return parseISODate(value)?.getUTCDay() ?? 0;
}

/** Returns the number of days in the month that contains the ISO date. */
export function daysInMonth(value: string): number {
  const date = parseISODate(value);
  if (!date) return 31;
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
}

/** Compares two ISO dates lexicographically. */
export function compareISODate(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Returns whether an ISO date is within inclusive `min` and `max` bounds. */
export function isWithinBounds(value: string, min: string, max: string): boolean {
  if (min && compareISODate(value, min) < 0) return false;
  if (max && compareISODate(value, max) > 0) return false;
  return true;
}

/** Clamps an ISO date to inclusive `min` and `max` bounds. */
export function clampISODate(value: string, min: string, max: string): string {
  if (min && compareISODate(value, min) < 0) return min;
  if (max && compareISODate(value, max) > 0) return max;
  return value;
}
