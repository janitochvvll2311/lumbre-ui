import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { floatingStyles } from '@lumbre-ui/core';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './timezone-picker.js';
import type { LmTimeZoneList } from '../timezone-list/timezone-list.js';
import type { LmTimeZonePicker } from './timezone-picker.js';
import { timezonePickerStyles } from './timezone-picker.styles.js';

function createPicker(options: { value?: string } = {}): LmTimeZonePicker {
  const main = document.createElement('main');
  const picker = document.createElement('lm-timezone-picker') as LmTimeZonePicker;
  picker.label = 'Time zone';
  picker.locale = 'en-US';
  picker.offsetAt = '2026-07-15T12:00:00Z';
  picker.zones = ['Europe/Madrid', 'America/New_York', 'Asia/Tokyo'];
  if (options.value) picker.value = options.value;
  main.append(picker);
  document.body.append(main);
  return picker;
}

afterEach(() => {
  document.body.replaceChildren();
  document.body.style.overflow = '';
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-timezone-picker in the browser', () => {
  it('has no axe violations in light, dark, open and invalid states', async () => {
    const picker = createPicker({ value: 'Europe/Madrid' });
    picker.helpText = 'Used to schedule meetings.';
    await picker.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await picker.updateComplete;
      await expectAxeClean();
    }

    document.documentElement.dataset.lmTheme = 'light';
    picker.click();
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await expectAxeClean();

    picker.click();
    await picker.updateComplete;
    picker.presentation = 'sheet';
    picker.click();
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await expectAxeClean();

    picker.click();
    picker.presentation = 'popover';
    picker.invalid = true;
    picker.errorMessage = 'Choose a valid zone.';
    await picker.updateComplete;
    await expectAxeClean();
  });

  it('selects a zone with typeahead and the keyboard', async () => {
    const picker = createPicker({ value: 'Europe/Madrid' });
    picker.confirmation = 'never';
    await picker.updateComplete;

    picker.focus();
    await userEvent.keyboard('{Enter}');
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    const list = picker.shadowRoot?.querySelector('lm-timezone-list') as LmTimeZoneList;
    expect(list).not.toBeNull();
    expect(picker.shadowRoot?.activeElement?.getAttribute('part')).toBe('list');

    await userEvent.keyboard('new{Enter}');
    await picker.updateComplete;

    expect(picker.value).toBe('America/New_York');
    expect(picker.open).toBe(false);
    expect(picker.shadowRoot?.activeElement?.classList.contains('trigger')).toBe(true);
  });

  it('moves with arrows and confirms', async () => {
    const picker = createPicker({ value: 'Europe/Madrid' });
    picker.confirmation = 'never';
    await picker.updateComplete;

    picker.click();
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await picker.updateComplete;

    expect(picker.value).toBe('America/New_York');
    expect(picker.open).toBe(false);
  });

  it('closes the popover when focus leaves the picker', async () => {
    const picker = createPicker({ value: 'Europe/Madrid' });
    const outside = document.createElement('button');
    outside.textContent = 'Outside';
    document.body.append(outside);
    await picker.updateComplete;

    picker.click();
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    outside.focus();
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(picker.open).toBe(false);
  });

  it('uses a modal sheet with scroll lock and a close button', async () => {
    setViewport('mobile');
    const picker = createPicker({ value: 'Europe/Madrid' });
    await picker.updateComplete;

    picker.click();
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(picker.resolvedPresentation).toBe('sheet');
    expect(document.body.style.overflow).toBe('hidden');
    const list = picker.shadowRoot?.querySelector('lm-timezone-list') as LmTimeZoneList;
    expect(list.shadowRoot?.activeElement?.getAttribute('role')).toBe('listbox');

    picker.shadowRoot?.querySelector<HTMLButtonElement>('.close')?.click();
    await picker.updateComplete;

    expect(picker.open).toBe(false);
    expect(document.body.style.overflow).toBe('');
  });

  it('reports required validity and submits the IANA identifier', async () => {
    const form = document.createElement('form');
    const picker = document.createElement('lm-timezone-picker') as LmTimeZonePicker;
    picker.name = 'zone';
    picker.label = 'Time zone';
    picker.required = true;
    form.append(picker);
    document.body.append(form);
    await picker.updateComplete;

    expect(form.checkValidity()).toBe(false);
    expect(picker.validationMessage).toContain('Please choose a time zone');

    picker.value = 'Europe/Madrid';
    await picker.updateComplete;

    expect(form.checkValidity()).toBe(true);
    expect(new FormData(form).get('zone')).toBe('Europe/Madrid');
  });

  it('keeps the trigger height comfortable', async () => {
    const picker = createPicker();
    await picker.updateComplete;

    const trigger = picker.shadowRoot?.querySelector<HTMLElement>('.trigger');
    expect(trigger?.getBoundingClientRect().height).toBeGreaterThanOrEqual(39);
  });

  it('updates localized labels and supports RTL, mobile sheet, disabled state and CSS', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const picker = createPicker();
    picker.locale = '';
    picker.required = true;
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await picker.updateComplete;

    expect(picker.matches(':dir(rtl)')).toBe(true);
    expect(picker.shadowRoot?.querySelector('[part="value"]')?.textContent).toContain(
      'Elige una zona horaria',
    );
    picker.reportValidity();
    await picker.updateComplete;
    expect(picker.shadowRoot?.querySelector('.help.error')?.textContent).toContain(
      'Elige una zona horaria.',
    );

    picker.click();
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await picker.updateComplete;
    expect(picker.resolvedPresentation).toBe('sheet');
    expect(picker.shadowRoot?.querySelector('.sheet-title')?.textContent).toContain(
      'Elegir zona horaria',
    );
    expect(picker.shadowRoot?.querySelector('.close')?.getAttribute('aria-label')).toBe('Cerrar');
    const sheet = picker.shadowRoot?.querySelector<HTMLElement>('[part="sheet"]');
    expect(sheet?.getBoundingClientRect().left).toBeGreaterThanOrEqual(-1);
    expect(sheet?.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);
    await expectAxeClean();

    await configureLumbreLocalization({ locale: 'en' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    await picker.updateComplete;
    expect(picker.shadowRoot?.querySelector('.sheet-title')?.textContent).toContain(
      'Choose time zone',
    );
    expect(picker.shadowRoot?.querySelector('.close')?.getAttribute('aria-label')).toBe('Close');

    picker.shadowRoot?.querySelector<HTMLButtonElement>('.close')?.click();
    await picker.updateComplete;
    expect(picker.open).toBe(false);
    expect(picker.shadowRoot?.querySelector('[part="value"]')?.textContent).toContain(
      'Choose a time zone',
    );

    picker.disabled = true;
    await picker.updateComplete;
    const trigger = picker.shadowRoot?.querySelector<HTMLButtonElement>('.trigger');
    expect(trigger?.disabled).toBe(true);
    expect(Number.parseFloat(getComputedStyle(trigger as HTMLElement).opacity)).toBeLessThan(1);

    const styles = `${floatingStyles.cssText}\n${timezonePickerStyles.cssText}`;
    expect(styles).toContain('prefers-reduced-motion: reduce');
    expect(styles).toContain('prefers-reduced-motion: no-preference');
    expect(styles).toContain('transition: none');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('ButtonText');
    expect(styles).toContain('CanvasText');
    await configureLumbreLocalization({ locale: 'en' });
  });
});
