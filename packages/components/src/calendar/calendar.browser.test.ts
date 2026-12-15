import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './calendar.js';
import type { LmCalendar } from './calendar.js';
import { calendarStyles } from './calendar.styles.js';

function createCalendar(): LmCalendar {
  const main = document.createElement('main');
  const calendar = document.createElement('lm-calendar') as LmCalendar;
  calendar.locale = 'en-US';
  calendar.label = 'Availability';
  calendar.value = '2026-12-09';
  main.append(calendar);
  document.body.append(main);
  return calendar;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-calendar in the browser', () => {
  it('has no axe violations in light and dark themes', async () => {
    const calendar = createCalendar();
    await calendar.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await calendar.updateComplete;
      await expectAxeClean();
    }
  });

  it('selects a date with the keyboard', async () => {
    const calendar = createCalendar();
    await calendar.updateComplete;

    calendar.focus();
    await calendar.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    await userEvent.keyboard('{ArrowRight}{Enter}');
    await calendar.updateComplete;

    expect(calendar.value).toBe('2026-12-10');
  });

  it('keeps disabled days out of the selected state', async () => {
    const calendar = createCalendar();
    calendar.min = '2026-12-10';
    await calendar.updateComplete;

    const disabled = calendar.shadowRoot?.querySelector<HTMLButtonElement>(
      '[data-date="2026-12-09"]',
    );
    expect(disabled?.getAttribute('aria-disabled')).toBe('true');

    disabled?.click();
    await calendar.updateComplete;

    expect(calendar.value).toBe('2026-12-09');
  });

  it('renders the selected range as a continuous band', async () => {
    const calendar = createCalendar();
    calendar.rangeStart = '2026-12-07';
    calendar.rangeEnd = '2026-12-11';
    await calendar.updateComplete;

    const start = calendar.shadowRoot?.querySelector<HTMLElement>('[data-date="2026-12-07"]');
    const middle = calendar.shadowRoot?.querySelector<HTMLElement>('[data-date="2026-12-08"]');
    const end = calendar.shadowRoot?.querySelector<HTMLElement>('[data-date="2026-12-11"]');
    const week = calendar.shadowRoot?.querySelector<HTMLElement>('.week');
    const weeks = calendar.shadowRoot?.querySelector<HTMLElement>('.weeks');
    const weekRows = calendar.shadowRoot?.querySelectorAll<HTMLElement>('.week');

    expect(start).not.toBeNull();
    expect(middle).not.toBeNull();
    expect(end).not.toBeNull();
    expect(getComputedStyle(week as HTMLElement).columnGap).toBe('0px');
    expect(getComputedStyle(weeks as HTMLElement).rowGap).toBe('4px');
    expect(weekRows?.[1]?.getBoundingClientRect().top ?? 0).toBeGreaterThan(
      weekRows?.[0]?.getBoundingClientRect().bottom ?? 0,
    );
    expect(start?.getBoundingClientRect().right).toBeCloseTo(
      middle?.getBoundingClientRect().left ?? 0,
      0,
    );
    expect(getComputedStyle(start as HTMLElement).borderTopRightRadius).toBe('0px');
    expect(getComputedStyle(end as HTMLElement).borderTopLeftRadius).toBe('0px');
    expect(getComputedStyle(middle as HTMLElement).borderTopLeftRadius).toBe('0px');
    expect(getComputedStyle(middle as HTMLElement).borderTopRightRadius).toBe('0px');
  });

  it('fits its smallest supported width without horizontal overflow', async () => {
    const calendar = createCalendar();
    calendar.style.inlineSize = '17rem';
    await calendar.updateComplete;

    const base = calendar.shadowRoot?.querySelector<HTMLElement>('[part="base"]');
    expect(base?.scrollWidth).toBeLessThanOrEqual(base?.clientWidth ?? 0);
  });

  it('updates localized labels and supports RTL, mobile widths, disabled days and CSS', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const main = document.createElement('main');
    const calendar = document.createElement('lm-calendar') as LmCalendar;
    calendar.locale = '';
    calendar.label = '';
    calendar.value = '2026-12-15';
    calendar.min = '2026-12-10';
    main.append(calendar);
    document.body.append(main);
    await calendar.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await calendar.updateComplete;

    const previous = () =>
      calendar.shadowRoot?.querySelector<HTMLButtonElement>('[part="nav-button"]:first-of-type');
    const next = () =>
      calendar.shadowRoot?.querySelector<HTMLButtonElement>('[part="nav-button"]:last-of-type');
    expect(calendar.matches(':dir(rtl)')).toBe(true);
    expect(previous()?.getAttribute('aria-label')).toBe('Mes anterior');
    expect(next()?.getAttribute('aria-label')).toBe('Mes siguiente');
    expect(calendar.shadowRoot?.querySelector('[role="grid"]')?.getAttribute('aria-label')).toBe(
      'Calendario',
    );
    expect(calendar.shadowRoot?.querySelector('[part="month"]')?.textContent).toContain(
      'diciembre',
    );
    expect(
      calendar.shadowRoot?.querySelector('[data-date="2026-12-05"]')?.getAttribute('aria-disabled'),
    ).toBe('true');
    expect(calendar.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    calendar.focus();
    await calendar.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await userEvent.keyboard('{ArrowLeft}');
    await calendar.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(
      calendar.shadowRoot?.querySelector('[data-date="2026-12-16"]')?.getAttribute('tabindex'),
    ).toBe('0');

    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    await calendar.updateComplete;
    expect(previous()?.getAttribute('aria-label')).toBe('Previous month');
    expect(next()?.getAttribute('aria-label')).toBe('Next month');
    expect(calendar.shadowRoot?.querySelector('[role="grid"]')?.getAttribute('aria-label')).toBe(
      'Calendar',
    );

    const styles = calendarStyles.cssText;
    expect(styles).toContain(':dir(rtl)');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).toContain('Highlight');
    expect(styles).toContain('GrayText');
    expect(styles).toContain('ButtonText');
    expect(styles).not.toContain('animation:');
    expect(styles).not.toContain('transition:');
    await configureLumbreLocalization({ locale: 'en' });
  });
});
