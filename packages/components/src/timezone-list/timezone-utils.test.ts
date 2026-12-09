import { describe, expect, it } from 'vitest';
import {
  availableTimeZones,
  formatTimeZoneLabel,
  formatTimeZoneOffset,
  isValidTimeZone,
  matchesTimeZoneQuery,
  resolveTimeZoneInstant,
  timeZoneCity,
  timeZoneRegion,
} from './timezone-utils.js';

describe('timezone utils', () => {
  it('exposes IANA zones with UTC available', () => {
    const zones = availableTimeZones();
    expect(zones).toContain('UTC');
    expect(zones).toContain('Europe/Madrid');
    expect(zones.every(isValidTimeZone)).toBe(true);
  });

  it('validates IANA identifiers', () => {
    expect(isValidTimeZone('Europe/Madrid')).toBe(true);
    expect(isValidTimeZone('UTC')).toBe(true);
    expect(isValidTimeZone('Mars/Olympus')).toBe(false);
    expect(isValidTimeZone('')).toBe(false);
  });

  it('formats region and city labels', () => {
    expect(timeZoneRegion('Europe/Madrid')).toBe('Europe');
    expect(timeZoneCity('Europe/Madrid')).toBe('Madrid');
    expect(timeZoneCity('America/Argentina/Buenos_Aires')).toBe('Argentina / Buenos Aires');
    expect(formatTimeZoneLabel('Europe/Madrid')).toBe('Europe / Madrid');
    expect(formatTimeZoneLabel('Europe/Madrid', 'city')).toBe('Madrid');
    expect(formatTimeZoneLabel('UTC')).toBe('UTC');
  });

  it('calculates offsets at a specific instant with DST', () => {
    const winter = formatTimeZoneOffset('Europe/Madrid', '2026-01-15T12:00:00Z', 'en-US');
    const summer = formatTimeZoneOffset('Europe/Madrid', '2026-07-15T12:00:00Z', 'en-US');
    expect(winter).toMatch(/GMT|UTC/);
    expect(summer).toMatch(/GMT|UTC/);
    expect(winter).not.toBe(summer);
  });

  it('matches typeahead queries by city, region, identifier and offset', () => {
    const at = '2026-07-15T12:00:00Z';
    expect(matchesTimeZoneQuery('Europe/Madrid', 'madrid', 'en-US', at, 'full')).toBe(true);
    expect(matchesTimeZoneQuery('America/New_York', 'new york', 'en-US', at, 'full')).toBe(true);
    expect(matchesTimeZoneQuery('Europe/Madrid', 'europe', 'en-US', at, 'city')).toBe(true);
    expect(matchesTimeZoneQuery('Europe/Madrid', 'gmt+2', 'en-US', at, 'full')).toBe(true);
    expect(matchesTimeZoneQuery('Europe/Madrid', 'tokyo', 'en-US', at, 'full')).toBe(false);
  });

  it('falls back to now for an invalid instant', () => {
    const date = resolveTimeZoneInstant('not-a-date');
    expect(Number.isNaN(date.getTime())).toBe(false);
    expect(Math.abs(Date.now() - date.getTime())).toBeLessThan(1000);
  });
});
