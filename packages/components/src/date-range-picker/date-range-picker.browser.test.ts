import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { floatingStyles } from '@lumbre-ui/core';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './date-range-picker.js';
import type { LmCalendar } from '../calendar/calendar.js';
import type { LmDateRangePicker } from './date-range-picker.js';
import { datePickerStyles } from '../date-picker/date-picker.styles.js';

function createPicker(options: { start?: string; end?: string } = {}): LmDateRangePicker {
  const main = document.createElement('main');
  const picker = document.createElement('lm-date-range-picker') as LmDateRangePicker;
  picker.label = 'Reporting period';
  picker.locale = 'en-US';
  if (options.start) picker.start = options.start;
  if (options.end) picker.end = options.end;
  main.append(picker);
  document.body.append(main);
  return picker;
}

async function clickDay(picker: LmDateRangePicker, date: string): Promise<void> {
  const calendar = picker.shadowRoot?.querySelector('lm-calendar') as LmCalendar;
  await calendar.updateComplete;
  calendar.shadowRoot?.querySelector<HTMLButtonElement>(`[data-date="${date}"]`)?.click();
  await picker.updateComplete;
}

afterEach(() => {
  document.body.replaceChildren();
  document.body.style.overflow = '';
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-date-range-picker in the browser', () => {
  it('has no axe violations in light, dark, open and invalid states', async () => {
    const picker = createPicker({ start: '2026-12-01', end: '2026-12-15' });
    picker.helpText = 'Billing runs once a month.';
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
    picker.errorMessage = 'Choose a valid range.';
    await picker.updateComplete;
    await expectAxeClean();
  });

  it('requires confirmation on mobile sheets by default', async () => {
    setViewport('mobile');
    const picker = createPicker();
    const onChange = vi.fn();
    picker.addEventListener('lm-change', onChange);
    await picker.updateComplete;

    picker.click();
    await picker.updateComplete;
    expect(picker.resolvedPresentation).toBe('sheet');
    expect(picker.requiresConfirmation).toBe(true);

    await clickDay(picker, '2026-12-05');
    await clickDay(picker, '2026-12-12');
    expect(picker.start).toBe('');
    expect(onChange).not.toHaveBeenCalled();

    picker.shadowRoot?.querySelector<HTMLButtonElement>('.done')?.click();
    await picker.updateComplete;
    expect(picker.start).toBe('2026-12-05');
    expect(picker.end).toBe('2026-12-12');
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('keeps the overlay open after the first day and commits on the second', async () => {
    const picker = createPicker();
    picker.confirmation = 'never';
    await picker.updateComplete;

    picker.click();
    await picker.updateComplete;
    await clickDay(picker, '2026-12-05');

    expect(picker.open).toBe(true);
    expect(picker.start).toBe('');
    expect(picker.end).toBe('');

    await clickDay(picker, '2026-12-12');

    expect(picker.open).toBe(false);
    expect(picker.start).toBe('2026-12-05');
    expect(picker.end).toBe('2026-12-12');
  });

  it('selects a range with the keyboard', async () => {
    const picker = createPicker({ start: '2026-12-01', end: '2026-12-05' });
    picker.confirmation = 'never';
    await picker.updateComplete;

    picker.focus();
    await userEvent.keyboard('{Enter}');
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    await userEvent.keyboard('{Enter}');
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    await userEvent.keyboard('{ArrowRight}{Enter}');
    await picker.updateComplete;

    expect(picker.start).toBe('2026-12-01');
    expect(picker.end).toBe('2026-12-02');
    expect(picker.open).toBe(false);
  });

  it('submits both names and restores focus on close', async () => {
    const form = document.createElement('form');
    const picker = document.createElement('lm-date-range-picker') as LmDateRangePicker;
    picker.name = 'period';
    picker.label = 'Reporting period';
    picker.locale = 'en-US';
    picker.confirmation = 'never';
    form.append(picker);
    document.body.append(form);
    await picker.updateComplete;

    picker.click();
    await picker.updateComplete;
    await clickDay(picker, '2026-12-05');
    await clickDay(picker, '2026-12-12');

    const data = new FormData(form);
    expect(data.get('period-start')).toBe('2026-12-05');
    expect(data.get('period-end')).toBe('2026-12-12');
    expect(picker.shadowRoot?.activeElement?.classList.contains('trigger')).toBe(true);
  });

  it('uses a modal sheet on mobile', async () => {
    setViewport('mobile');
    const picker = createPicker({ start: '2026-12-01', end: '2026-12-15' });
    await picker.updateComplete;

    picker.click();
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(picker.resolvedPresentation).toBe('sheet');
    expect(document.body.style.overflow).toBe('hidden');

    const sheet = picker.shadowRoot?.querySelector<HTMLElement>('[part="sheet"]');
    const calendar = picker.shadowRoot?.querySelector<LmCalendar>('lm-calendar');
    const sheetRect = sheet?.getBoundingClientRect();
    const calendarRect = calendar?.getBoundingClientRect();
    expect(calendarRect?.width).toBeLessThanOrEqual(352);
    expect(
      Math.abs(
        (calendarRect?.left ?? 0) +
          (calendarRect?.width ?? 0) / 2 -
          ((sheetRect?.left ?? 0) + (sheetRect?.width ?? 0) / 2),
      ),
    ).toBeLessThanOrEqual(1);

    picker.shadowRoot?.querySelector<HTMLButtonElement>('.close')?.click();
    await picker.updateComplete;

    expect(picker.open).toBe(false);
    expect(document.body.style.overflow).toBe('');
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
      'Elige un rango de fechas',
    );
    picker.reportValidity();
    await picker.updateComplete;
    expect(picker.shadowRoot?.querySelector('.help.error')?.textContent).toContain(
      'Elige una fecha de inicio y otra de fin.',
    );

    picker.click();
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await picker.updateComplete;
    expect(picker.resolvedPresentation).toBe('sheet');
    expect(picker.shadowRoot?.querySelector('.sheet-title')?.textContent).toContain(
      'Elegir rango de fechas',
    );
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
    expect(picker.shadowRoot?.querySelector('.sheet-title')?.textContent).toContain(
      'Choose date range',
    );
    expect(picker.shadowRoot?.querySelector('.close')?.getAttribute('aria-label')).toBe('Close');
    expect(calendar.shadowRoot?.querySelector('[aria-label="Previous month"]')).not.toBeNull();

    picker.shadowRoot?.querySelector<HTMLButtonElement>('.close')?.click();
    await picker.updateComplete;
    expect(picker.open).toBe(false);

    picker.start = '2026-12-01';
    picker.end = '2026-12-15';
    await picker.updateComplete;
    expect(picker.shadowRoot?.querySelector('[part="value"]')?.textContent).toContain('Dec');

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
