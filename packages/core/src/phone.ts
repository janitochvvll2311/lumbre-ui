import {
  AsYouType,
  getCountries,
  getCountryCallingCode,
  isSupportedCountry,
  parsePhoneNumberFromString,
  type CountryCode,
  type PhoneNumber,
} from 'libphonenumber-js/min';

/** ISO 3166-1 alpha-2 country code supported by the phone metadata. */
export type PhoneCountry = CountryCode;
/** Output format for a parsed phone number. */
export type PhoneNumberFormat = 'national' | 'international' | 'e164' | 'rfc3966';

export interface PhoneFormatOptions {
  /** Country used to interpret national numbers such as `600 123 456`. */
  defaultCountry?: string;
  /** Output format. Defaults to `international`. */
  format?: PhoneNumberFormat;
}

const countryNameCache = new Map<string, string>();

function asCountry(country: string | undefined): PhoneCountry | undefined {
  if (!country) return undefined;
  const code = country.trim().toUpperCase();
  return isSupportedCountry(code) ? code : undefined;
}

/** Returns whether a string is a country code with phone metadata. */
export function isPhoneCountry(country: string): country is PhoneCountry {
  return asCountry(country) !== undefined;
}

/**
 * Parses a national or international phone number.
 *
 * Pass `defaultCountry` for national input. Returns `undefined` when the text
 * cannot be parsed.
 */
export function parsePhoneNumber(value: string, defaultCountry?: string): PhoneNumber | undefined {
  const text = value.trim();
  if (!text) return undefined;
  return parsePhoneNumberFromString(text, asCountry(defaultCountry));
}

/**
 * Formats a phone number.
 *
 * Returns an empty string when the text cannot be parsed. Formatting does not
 * require the number to be valid, so possible numbers can still be displayed
 * while the user is editing.
 */
export function formatPhoneNumber(value: string, options: PhoneFormatOptions = {}): string {
  const number = parsePhoneNumber(value, options.defaultCountry);
  if (!number) return '';

  switch (options.format ?? 'international') {
    case 'national':
      return number.formatNational();
    case 'e164':
      return number.format('E.164');
    case 'rfc3966':
      return number.format('RFC3966');
    default:
      return number.formatInternational();
  }
}

/** Returns the E.164 value when the number is valid; otherwise an empty string. */
export function normalizePhoneNumber(value: string, defaultCountry?: string): string {
  const number = parsePhoneNumber(value, defaultCountry);
  return number?.isValid() ? number.number : '';
}

/** Formats an incomplete number while the user is typing. */
export function formatPhoneAsYouType(value: string, defaultCountry?: string): string {
  return new AsYouType(asCountry(defaultCountry)).input(value);
}

/** Returns whether the text is a valid phone number. */
export function isPhoneNumber(value: string, defaultCountry?: string): boolean {
  return parsePhoneNumber(value, defaultCountry)?.isValid() ?? false;
}

/** Returns the supported country codes sorted alphabetically. */
export function getPhoneCountries(): PhoneCountry[] {
  return getCountries().slice().sort();
}

/** Returns the calling code without `+`, or an empty string. */
export function getPhoneCountryCallingCode(country: string): string {
  const code = asCountry(country);
  return code ? getCountryCallingCode(code) : '';
}

/** Returns a localized country name, falling back to the country code. */
export function getPhoneCountryName(country: string, locale = 'en'): string {
  const code = asCountry(country);
  if (!code) return '';

  const key = `${locale || 'en'}|${code}`;
  const cached = countryNameCache.get(key);
  if (cached) return cached;

  let name: string;
  try {
    name = new Intl.DisplayNames([locale || 'en'], { type: 'region' }).of(code) || code;
  } catch {
    name = code;
  }
  countryNameCache.set(key, name);
  return name;
}
