import { afterEach, describe, expect, it, vi } from 'vitest';
import type { LmPhoneInput } from './phone-input.js';
import './phone-input.js';

function createPhone(options: Partial<LmPhoneInput> = {}): LmPhoneInput {
  const phone = document.createElement('lm-phone-input') as LmPhoneInput;
  Object.assign(phone, options);
  document.body.append(phone);
  return phone;
}

function input(phone: LmPhoneInput): HTMLInputElement {
  const element = phone.shadowRoot?.querySelector<HTMLInputElement>('input');
  if (!element) throw new Error('Missing phone input');
  return element;
}

function type(phone: LmPhoneInput, value: string): void {
  edit(phone, value, 'insertText');
}

function edit(phone: LmPhoneInput, value: string, inputType: string): void {
  const element = input(phone);
  element.value = value;
  element.setSelectionRange(value.length, value.length);
  element.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true, inputType }));
}

function blur(phone: LmPhoneInput): void {
  input(phone).dispatchEvent(new FocusEvent('blur', { bubbles: false }));
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-phone-input', () => {
  it('renders a virtualized window of single-line country options', async () => {
    const phone = createPhone({ country: 'ES' });
    await phone.updateComplete;

    const trigger = phone.shadowRoot?.querySelector('.country-trigger');
    expect(trigger?.textContent).toContain('+34');
    expect(trigger?.textContent).not.toContain('Spain');

    const list = phone.shadowRoot?.querySelector('[part~="country-list"]');
    const options = [...(list?.querySelectorAll('lm-option') ?? [])];
    expect(options.length).toBeGreaterThan(0);
    expect(options.length).toBeLessThan(30);

    const first = options[0]!;
    expect(first.textContent).toContain('+');
    expect(first.getAttribute('label')).toMatch(/ \+[0-9]+$/);
    expect(first.querySelector('lm-flag')?.getAttribute('country')).toBe(
      first.getAttribute('value'),
    );
    expect(first.querySelector('[slot="label"]')).not.toBeNull();
    expect(first.querySelector('[slot="description"]')).not.toBeNull();
    expect(phone.shadowRoot?.querySelector('.country-window')).not.toBeNull();

    expect(
      phone.shadowRoot?.querySelector('.country-trigger lm-flag')?.getAttribute('country'),
    ).toBe('ES');
  });

  it('normalizes national input to E.164 and emits input events', async () => {
    const phone = createPhone({ country: 'ES' });
    const onInput = vi.fn();
    phone.addEventListener('lm-input', onInput);
    await phone.updateComplete;

    type(phone, '600123456');
    await phone.updateComplete;

    expect(phone.value).toBe('+34600123456');
    expect((onInput.mock.lastCall?.[0] as CustomEvent).detail).toEqual({
      value: '+34600123456',
      text: '600 12 34 56',
    });
  });

  it('keeps the plus sign while typing an international number', async () => {
    const phone = createPhone({ country: 'ES' });
    await phone.updateComplete;

    edit(phone, '+', 'insertText');
    await phone.updateComplete;
    expect(input(phone).value).toBe('+');
    expect(input(phone).selectionStart).toBe(1);

    edit(phone, '+3', 'insertText');
    await phone.updateComplete;
    expect(input(phone).value).toBe('+3');

    edit(phone, '+34600123456', 'insertText');
    await phone.updateComplete;
    expect(input(phone).value).toBe('+34 600 12 34 56');
    expect(phone.value).toBe('+34600123456');
  });

  it('formats the number while typing', async () => {
    const phone = createPhone({ country: 'ES' });
    await phone.updateComplete;

    type(phone, '60012');
    await phone.updateComplete;
    expect(input(phone).value).toBe('600 12');

    type(phone, '600123');
    await phone.updateComplete;
    expect(input(phone).value).toBe('600 12 3');
  });

  it('reformats after deleting a digit', async () => {
    const phone = createPhone({ country: 'ES' });
    await phone.updateComplete;

    type(phone, '600123456');
    await phone.updateComplete;
    expect(input(phone).value).toBe('600 12 34 56');

    edit(phone, '600 12 34 5', 'deleteContentBackward');
    await phone.updateComplete;
    expect(input(phone).value).toBe('600 12 34 5');
  });

  it('formats the visible value on blur and emits the change event', async () => {
    const phone = createPhone({ country: 'ES' });
    const onChange = vi.fn();
    phone.addEventListener('lm-change', onChange);
    await phone.updateComplete;

    type(phone, '600123456');
    blur(phone);
    await phone.updateComplete;

    expect(input(phone).value).toBe('600 12 34 56');
    expect(phone.value).toBe('+34600123456');
    expect(onChange).toHaveBeenCalledOnce();
    expect((onChange.mock.lastCall?.[0] as CustomEvent).detail).toEqual({
      value: '+34600123456',
      valid: true,
    });
  });

  it('formats external values and infers the country', async () => {
    const phone = createPhone();
    phone.value = '+34 600 123 456';
    await phone.updateComplete;

    expect(phone.country).toBe('ES');
    expect(input(phone).value).toBe('600 12 34 56');
  });

  it('switches to international formatting', async () => {
    const phone = createPhone({ country: 'ES', format: 'international' });
    phone.value = '+34600123456';
    await phone.updateComplete;

    expect(input(phone).value).toBe('+34 600 12 34 56');
  });

  it('keeps an empty form value for an invalid draft', async () => {
    const phone = createPhone({ country: 'ES', label: 'Phone' });
    await phone.updateComplete;

    type(phone, '123');
    blur(phone);
    await phone.updateComplete;

    expect(phone.value).toBe('');
    expect(input(phone).value).toBe('123');
  });

  it('updates the flag and country when a virtualized option is selected', async () => {
    const phone = createPhone({ country: 'ES' });
    await phone.updateComplete;

    const option = phone.shadowRoot?.querySelector<HTMLElement>('lm-option');
    const code = option?.getAttribute('value');
    if (!option || !code) throw new Error('Missing country option');
    option.click();
    await phone.updateComplete;

    expect(phone.country).toBe(code);
    expect(
      phone.shadowRoot?.querySelector('.country-trigger lm-flag')?.getAttribute('country'),
    ).toBe(code);
  });

  it('jumps to a country by its initial letter', async () => {
    const phone = createPhone({ country: 'ES' });
    await phone.updateComplete;

    const list = phone.shadowRoot?.querySelector<HTMLElement>('[part~="country-list"]');
    if (!list) throw new Error('Missing country list');
    list.dispatchEvent(new KeyboardEvent('keydown', { key: 'u', bubbles: true, composed: true }));
    await phone.updateComplete;

    const activeId = list.getAttribute('aria-activedescendant');
    const active = phone.shadowRoot?.getElementById(activeId ?? '');
    expect(active?.textContent?.trim()).toMatch(/^U/);
    expect(phone.country).toBe('ES');
  });
});
