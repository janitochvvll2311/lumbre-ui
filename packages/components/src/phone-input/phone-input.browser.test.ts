import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './phone-input.js';
import type { LmPopover } from '../popover/popover.js';
import type { LmPhoneInput } from './phone-input.js';

function createPhone(options: Partial<LmPhoneInput> = {}): LmPhoneInput {
  const main = document.createElement('main');
  const phone = document.createElement('lm-phone-input') as LmPhoneInput;
  Object.assign(phone, { label: 'Phone', country: 'ES', ...options });
  main.append(phone);
  document.body.append(main);
  return phone;
}

function input(phone: LmPhoneInput): HTMLInputElement {
  const element = phone.shadowRoot?.querySelector<HTMLInputElement>('input');
  if (!element) throw new Error('Missing phone input');
  return element;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
});

describe('lm-phone-input in the browser', () => {
  it('formats a valid number on blur', async () => {
    const phone = createPhone();
    await phone.updateComplete;

    const element = input(phone);
    element.value = '600123456';
    element.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));
    element.dispatchEvent(new FocusEvent('blur'));
    await phone.updateComplete;

    expect(phone.value).toBe('+34600123456');
    expect(element.value).toBe('600 12 34 56');
    expect(element.getAttribute('aria-invalid')).toBeNull();
  });

  it('shows the invalid message for an incomplete number', async () => {
    const phone = createPhone();
    await phone.updateComplete;

    const element = input(phone);
    element.value = '123';
    element.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));
    element.dispatchEvent(new FocusEvent('blur'));
    await phone.updateComplete;

    expect(phone.value).toBe('');
    expect(element.getAttribute('aria-invalid')).toBe('true');
    expect(phone.shadowRoot?.querySelector('[part~="help-text"]')?.textContent).toContain(
      'Enter a valid phone number',
    );
  });

  it('selects a country from the composed list', async () => {
    const phone = createPhone();
    await phone.updateComplete;

    const trigger = phone.shadowRoot?.querySelector<HTMLButtonElement>('.country-trigger');
    const popover = phone.shadowRoot?.querySelector<LmPopover>('lm-popover');
    if (!trigger || !popover) throw new Error('Missing country popover');
    trigger.click();
    await popover.updateComplete;
    expect(popover.open).toBe(true);

    const unitedStates = phone.shadowRoot?.querySelector<HTMLElement>('lm-option[value="US"]');
    expect(unitedStates?.textContent).toContain('United States');
    expect(unitedStates?.querySelector('lm-flag')?.getAttribute('country')).toBe('US');

    unitedStates?.click();
    await phone.updateComplete;

    expect(phone.country).toBe('US');
    expect(trigger.textContent).toContain('+1');
    expect(popover.open).toBe(false);
  });

  it('jumps to a country by its initial letter', async () => {
    const phone = createPhone();
    await phone.updateComplete;

    const trigger = phone.shadowRoot?.querySelector<HTMLButtonElement>('.country-trigger');
    const popover = phone.shadowRoot?.querySelector<LmPopover>('lm-popover');
    if (!trigger || !popover) throw new Error('Missing country popover');
    trigger.click();
    await popover.updateComplete;
    await new Promise((resolve) => requestAnimationFrame(resolve));

    const list = phone.shadowRoot?.querySelector('lm-list');
    const first = list?.querySelector<HTMLElement>('lm-option');
    if (!first) throw new Error('Missing country options');
    first.focus();
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'u', bubbles: true, composed: true }));
    await phone.updateComplete;

    const active = phone.shadowRoot?.activeElement;
    expect(active).not.toBe(first);
    expect(active?.textContent?.trim()).toMatch(/^U/);
    expect(phone.country).toBe('ES');
    expect(popover.open).toBe(true);
  });

  it('has no axe violations in light and dark themes', async () => {
    const phone = createPhone({ value: '+34 600 123 456' });
    await phone.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await phone.updateComplete;
      await expectAxeClean();
    }
  });
});
