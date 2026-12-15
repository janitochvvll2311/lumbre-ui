import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { floatingStyles } from '@lumbre-ui/core';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './date-picker.js';
import type { LmCalendar } from '../calendar/calendar.js';
import type { LmDatePicker } from './date-picker.js';
import { datePickerStyles } from './date-picker.styles.js';

function createPicker(options: { value?: string } = {}): LmDatePicker {
  const main = document.createElement('main');
  const picker = document.createElement('lm-date-picker') as LmDatePicker;
  picker.label = 'Start date';
  picker.locale = 'en-US';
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

describe('lm-date-picker in the browser', () => {
  it('has no axe violations in light, dark, open and invalid states', async () => {
    const picker = createPicker({ value: '2026-12-09' });
    picker.helpText = 'Reports use this date.';
    await picker.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await picker.updateComplete;
      await expectAxeClean();
    }

    document.documentElement.dataset.lmTheme = 'light';
    picker.click();
    await picker.updateComplete;
    await expectAxeClean();

    picker.click();
    await picker.updateComplete;
    picker.presentation = 'sheet';
    picker.click();
    await picker.updateComplete;
    await expectAxeClean();

    picker.click();
    picker.presentation = 'popover';
    picker.invalid = true;
    picker.errorMessage = 'Choose a valid date.';
    await picker.updateComplete;
    await expectAxeClean();
  });

  it('selects a date with the keyboard and restores focus', async () => {
    const picker = createPicker({ value: '2026-12-09' });
    picker.confirmation = 'never';
    await picker.updateComplete;

    picker.focus();
    await userEvent.keyboard('{Enter}');
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    const calendar = picker.shadowRoot?.querySelector('lm-calendar') as LmCalendar;
    expect(calendar).not.toBeNull();

    await userEvent.keyboard('{ArrowRight}{Enter}');
    await picker.updateComplete;

    expect(picker.value).toBe('2026-12-10');
    expect(picker.open).toBe(false);
    expect(picker.shadowRoot?.activeElement?.classList.contains('trigger')).toBe(true);
  });

  it('closes the popover when focus leaves the picker', async () => {
    const picker = createPicker({ value: '2026-12-09' });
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
    const picker = createPicker({ value: '2026-12-09' });
    await picker.updateComplete;

    picker.click();
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(picker.resolvedPresentation).toBe('sheet');
    expect(document.body.style.overflow).toBe('hidden');
    const calendar = picker.shadowRoot?.querySelector('lm-calendar') as LmCalendar;
    expect(calendar.shadowRoot?.activeElement?.getAttribute('data-date')).toBeTruthy();

    const close = picker.shadowRoot?.querySelector<HTMLButtonElement>('.close');
    close?.click();
    await picker.updateComplete;

    expect(picker.open).toBe(false);
    expect(document.body.style.overflow).toBe('');
  });

  it('requires confirmation on mobile sheets by default', async () => {
    setViewport('mobile');
    const picker = createPicker({ value: '2026-12-09' });
    const onChange = vi.fn();
    picker.addEventListener('lm-change', onChange);
    await picker.updateComplete;

    picker.click();
    await picker.updateComplete;
    expect(picker.resolvedPresentation).toBe('sheet');
    expect(picker.requiresConfirmation).toBe(true);
    expect(picker.shadowRoot?.querySelector('[part="footer"]')).not.toBeNull();

    const calendar = picker.shadowRoot?.querySelector('lm-calendar') as LmCalendar;
    await calendar.updateComplete;
    calendar.shadowRoot?.querySelector<HTMLButtonElement>('[data-date="2026-12-15"]')?.click();
    await picker.updateComplete;

    expect(picker.value).toBe('2026-12-09');
    expect(onChange).not.toHaveBeenCalled();

    picker.shadowRoot?.querySelector<HTMLButtonElement>('.done')?.click();
    await picker.updateComplete;
    expect(picker.value).toBe('2026-12-15');
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('reports required and range validity in a form', async () => {
    const form = document.createElement('form');
    const picker = document.createElement('lm-date-picker') as LmDatePicker;
    picker.name = 'start';
    picker.label = 'Start date';
    picker.required = true;
    form.append(picker);
    document.body.append(form);
    await picker.updateComplete;

    expect(form.checkValidity()).toBe(false);
    expect(picker.validationMessage).toContain('Please choose a date');

    picker.min = '2026-12-10';
    picker.max = '2026-12-20';
    picker.value = '2026-12-09';
    await picker.updateComplete;

    expect(form.checkValidity()).toBe(false);
    expect(picker.validationMessage).toContain('on or after');

    picker.value = '2026-12-21';
    await picker.updateComplete;

    expect(form.checkValidity()).toBe(false);
    expect(picker.validationMessage).toContain('on or before');

    picker.value = '2026-12-15';
    await picker.updateComplete;

    expect(form.checkValidity()).toBe(true);
    expect(new FormData(form).get('start')).toBe('2026-12-15');
  });

  it('keeps the trigger height comfortable', async () => {
    const picker = createPicker();
    await picker.updateComplete;

    const trigger = picker.shadowRoot?.querySelector<HTMLElement>('.trigger');
    expect(trigger?.getBoundingClientRect().height).toBeGreaterThanOrEqual(39);
  });

  it('updates localized copy and supports RTL, mobile sheet, disabled state and CSS', async () => {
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
      'Elige una fecha',
    );
    picker.reportValidity();
    await picker.updateComplete;
    expect(picker.shadowRoot?.querySelector('.help.error')?.textContent).toContain(
      'Elige una fecha.',
    );

    picker.click();
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await picker.updateComplete;
    expect(picker.resolvedPresentation).toBe('sheet');
    expect(picker.shadowRoot?.querySelector('.sheet-title')?.textContent).toContain('Elegir fecha');
    expect(picker.shadowRoot?.querySelector('.close')?.getAttribute('aria-label')).toBe('Cerrar');

    const calendar = picker.shadowRoot?.querySelector('lm-calendar') as LmCalendar;
    await calendar.updateComplete;
    expect(calendar.shadowRoot?.querySelector('[aria-label="Mes anterior"]')).not.toBeNull();
    const sheet = picker.shadowRoot?.querySelector<HTMLElement>('[part="sheet"]');
    expect(sheet?.getBoundingClientRect().left).toBeGreaterThanOrEqual(-1);
    expect(sheet?.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);
    await expectAxeClean();

    await configureLumbreLocalization({ locale: 'en' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    await picker.updateComplete;
    await calendar.updateComplete;
    expect(picker.shadowRoot?.querySelector('.sheet-title')?.textContent).toContain('Choose date');
    expect(picker.shadowRoot?.querySelector('.close')?.getAttribute('aria-label')).toBe('Close');
    expect(calendar.shadowRoot?.querySelector('[aria-label="Previous month"]')).not.toBeNull();

    picker.shadowRoot?.querySelector<HTMLButtonElement>('.close')?.click();
    await picker.updateComplete;
    expect(picker.open).toBe(false);

    picker.disabled = true;
    await picker.updateComplete;
    const trigger = picker.shadowRoot?.querySelector<HTMLButtonElement>('.trigger');
    expect(trigger?.disabled).toBe(true);
    expect(Number.parseFloat(getComputedStyle(trigger as HTMLElement).opacity)).toBeLessThan(1);

    const styles = `${floatingStyles.cssText}\n${datePickerStyles.cssText}`;
    expect(styles).toContain('prefers-reduced-motion: reduce');
    expect(styles).toContain('prefers-reduced-motion: no-preference');
    expect(styles).toContain('transition: none');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('ButtonText');
    expect(styles).toContain('CanvasText');
    await configureLumbreLocalization({ locale: 'en' });
  });
});
