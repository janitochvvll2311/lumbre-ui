import { describe, expect, it } from 'vitest';
import {
  formatPhoneAsYouType,
  formatPhoneNumber,
  getPhoneCountries,
  getPhoneCountryCallingCode,
  getPhoneCountryName,
  isPhoneCountry,
  isPhoneNumber,
  normalizePhoneNumber,
  parsePhoneNumber,
} from './phone.js';

describe('phone formatting', () => {
  it('formats a number in every supported format', () => {
    const value = '+34 600 123 456';

    expect(formatPhoneNumber(value, { format: 'national' })).toBe('600 12 34 56');
    expect(formatPhoneNumber(value, { format: 'international' })).toBe('+34 600 12 34 56');
    expect(formatPhoneNumber(value, { format: 'e164' })).toBe('+34600123456');
    expect(formatPhoneNumber(value, { format: 'rfc3966' })).toBe('tel:+34600123456');
    expect(formatPhoneNumber(value)).toBe('+34 600 12 34 56');
  });

  it('parses national numbers with a default country', () => {
    expect(formatPhoneNumber('600 123 456', { defaultCountry: 'es', format: 'e164' })).toBe(
      '+34600123456',
    );
    expect(parsePhoneNumber('600 123 456', 'ES')?.country).toBe('ES');
    expect(parsePhoneNumber('600 123 456')).toBeUndefined();
  });

  it('formats incomplete numbers while typing', () => {
    expect(formatPhoneAsYouType('6', 'ES')).toBe('6');
    expect(formatPhoneAsYouType('60012', 'ES')).toBe('600 12');
    expect(formatPhoneAsYouType('600123456', 'ES')).toBe('600 12 34 56');
    expect(formatPhoneAsYouType('+34600', 'ES')).toBe('+34 600');
  });

  it('returns an empty string when the text cannot be parsed', () => {
    expect(formatPhoneNumber('')).toBe('');
    expect(formatPhoneNumber('not a phone')).toBe('');
    expect(normalizePhoneNumber('123')).toBe('');
  });

  it('normalizes and validates numbers', () => {
    expect(normalizePhoneNumber('+34 600-123-456')).toBe('+34600123456');
    expect(normalizePhoneNumber('600123456', 'ES')).toBe('+34600123456');
    expect(isPhoneNumber('+34 600 123 456')).toBe(true);
    expect(isPhoneNumber('+34 600 123')).toBe(false);
    expect(isPhoneNumber('600 123 456', 'ES')).toBe(true);
  });

  it('resolves supported countries, calling codes and names', () => {
    const countries = getPhoneCountries();

    expect(countries.length).toBeGreaterThan(200);
    expect(countries).toContain('ES');
    expect(countries).toContain('US');
    expect(countries).toEqual([...countries].sort());

    expect(getPhoneCountryCallingCode('es')).toBe('34');
    expect(getPhoneCountryCallingCode('US')).toBe('1');
    expect(getPhoneCountryCallingCode('not-a-country')).toBe('');

    expect(isPhoneCountry('ES')).toBe(true);
    expect(isPhoneCountry('es')).toBe(true);
    expect(isPhoneCountry('ZZ')).toBe(false);

    expect(getPhoneCountryName('es', 'en')).toBe('Spain');
    expect(getPhoneCountryName('ES', 'es')).toBe('España');
    expect(getPhoneCountryName('zz')).toBe('');
  });
});
