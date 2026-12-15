import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './phone-input.js';
import type { LmPopover } from '../popover/popover.js';
import type { LmPhoneInput } from './phone-input.js';
import { phoneInputStyles } from './phone-input.styles.js';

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
  document.documentElement.removeAttribute('dir');
  resetViewport();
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

  async function openCountryList(phone: LmPhoneInput) {
    const trigger = phone.shadowRoot?.querySelector<HTMLButtonElement>('.country-trigger');
    const popover = phone.shadowRoot?.querySelector<LmPopover>('lm-popover');
    if (!trigger || !popover) throw new Error('Missing country popover');
    trigger.click();
    await popover.updateComplete;
    await new Promise((resolve) => requestAnimationFrame(resolve));
    const list = phone.shadowRoot?.querySelector<HTMLElement>('[part~="country-list"]');
    if (!list) throw new Error('Missing country list');
    return { trigger, popover, list };
  }

  function press(list: HTMLElement, key: string): void {
    list.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true }));
  }

  it('renders country rows on one line and virtualizes the list', async () => {
    const phone = createPhone();
    await phone.updateComplete;
    const { list } = await openCountryList(phone);

    const options = [...list.querySelectorAll<HTMLElement>('lm-option')];
    expect(options.length).toBeGreaterThan(0);
    expect(options.length).toBeLessThan(30);

    const first = options[0]!;
    const flag = first.querySelector('lm-flag')?.getBoundingClientRect();
    const label = first.querySelector('[slot="label"]')?.getBoundingClientRect();
    const description = first.querySelector('[slot="description"]')?.getBoundingClientRect();
    if (!flag || !label || !description) throw new Error('Missing country row parts');

    expect(Math.abs(flag.top + flag.height / 2 - (label.top + label.height / 2))).toBeLessThan(2);
    expect(
      Math.abs(description.top + description.height / 2 - (label.top + label.height / 2)),
    ).toBeLessThan(2);
    expect(label.left).toBeLessThan(description.left);

    const scrollbar = phone.shadowRoot?.querySelector('lm-scrollbar.country-scroll');
    const viewport = scrollbar?.shadowRoot?.querySelector<HTMLElement>('[part~="viewport"]');
    if (!viewport) throw new Error('Missing country viewport');
    const firstLabel = first.textContent;
    viewport.scrollTop = 1800;
    viewport.dispatchEvent(new Event('scroll'));
    await new Promise((resolve) => setTimeout(resolve, 50));
    await phone.updateComplete;

    const scrolled = [...list.querySelectorAll<HTMLElement>('lm-option')];
    expect(scrolled.length).toBeLessThan(30);
    expect(scrolled[0]?.textContent).not.toBe(firstLabel);

    press(list, 'End');
    await new Promise((resolve) => setTimeout(resolve, 50));
    await phone.updateComplete;

    const windowed = [...list.querySelectorAll<HTMLElement>('lm-option')];
    expect(windowed.length).toBeLessThan(30);
    expect(windowed.at(-1)?.textContent).toContain('Zimbabwe');
  });

  it('selects a country from the virtualized list with typeahead', async () => {
    const phone = createPhone();
    await phone.updateComplete;
    const { trigger, popover, list } = await openCountryList(phone);
    expect(popover.open).toBe(true);

    for (const character of 'united states') press(list, character);
    await phone.updateComplete;
    press(list, 'Enter');
    await phone.updateComplete;

    expect(phone.country).toBe('US');
    expect(trigger.textContent).toContain('+1');
    expect(popover.open).toBe(false);
  });

  it('jumps to a country by its initial letter', async () => {
    const phone = createPhone();
    await phone.updateComplete;
    const { popover, list } = await openCountryList(phone);

    press(list, 'u');
    await phone.updateComplete;

    const activeId = list.getAttribute('aria-activedescendant');
    const active = [...list.querySelectorAll<HTMLElement>('lm-option')].find(
      (option) => option.id === activeId,
    );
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

  it('supports RTL, forced colors, reduced motion and localized copy on mobile', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const phone = createPhone();
    await phone.updateComplete;

    const trigger = phone.shadowRoot?.querySelector('.country-trigger') as HTMLElement;
    const inputElement = input(phone);
    expect(phone.matches(':dir(rtl)')).toBe(true);
    expect(trigger.getAttribute('aria-label')).toContain('País');
    expect(trigger.getBoundingClientRect().left).toBeGreaterThan(
      inputElement.getBoundingClientRect().left,
    );
    expect(phone.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    inputElement.value = '123';
    inputElement.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));
    inputElement.dispatchEvent(new FocusEvent('blur'));
    await phone.updateComplete;
    expect(phone.shadowRoot?.querySelector('[part~="help-text"]')?.textContent).toContain(
      'Introduce un número de teléfono válido',
    );
    await expectAxeClean();

    const styles = phoneInputStyles.cssText;
    expect(styles).toContain('prefers-reduced-motion: reduce');
    expect(styles).toContain('transition: none');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('ButtonText');
    expect(styles).toContain('Mark');
    await configureLumbreLocalization({ locale: 'en' });
  });
});
