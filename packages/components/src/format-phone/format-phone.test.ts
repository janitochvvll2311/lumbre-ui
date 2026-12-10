import { afterEach, describe, expect, it } from 'vitest';
import type { LmFormatPhone } from './format-phone.js';
import './format-phone.js';

function createPhone(options: Partial<LmFormatPhone> = {}): LmFormatPhone {
  const phone = document.createElement('lm-format-phone') as LmFormatPhone;
  Object.assign(phone, options);
  document.body.append(phone);
  return phone;
}

function text(phone: LmFormatPhone): string | null | undefined {
  return phone.shadowRoot?.querySelector('[part~="base"]')?.textContent;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-format-phone', () => {
  it('formats national and international numbers', async () => {
    const phone = createPhone({ value: '+34 600 123 456' });
    await phone.updateComplete;
    expect(text(phone)).toBe('600 12 34 56');

    phone.format = 'international';
    await phone.updateComplete;
    expect(text(phone)).toBe('+34 600 12 34 56');
  });

  it('formats E.164 and RFC 3966 values', async () => {
    const phone = createPhone({ value: '+1 202 555 0173', format: 'e164' });
    await phone.updateComplete;
    expect(text(phone)).toBe('+12025550173');

    phone.format = 'rfc3966';
    await phone.updateComplete;
    expect(text(phone)).toBe('tel:+12025550173');
  });

  it('uses the country for national input', async () => {
    const phone = createPhone({ value: '600 123 456', country: 'ES', format: 'e164' });
    await phone.updateComplete;
    expect(text(phone)).toBe('+34600123456');
  });

  it('renders unparseable values as provided', async () => {
    const phone = createPhone({ value: '  not a phone  ' });
    await phone.updateComplete;
    expect(text(phone)).toBe('not a phone');
  });

  it('renders empty text for an empty value', async () => {
    const phone = createPhone();
    await phone.updateComplete;
    expect(text(phone)).toBe('');
  });
});
