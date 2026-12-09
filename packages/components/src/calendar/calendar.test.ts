import { afterEach, describe, expect, it, vi } from 'vitest';
import './calendar.js';
import type { LmCalendar } from './calendar.js';

function createCalendar(options: { value?: string; month?: string } = {}): LmCalendar {
  const calendar = document.createElement('lm-calendar') as LmCalendar;
  calendar.locale = 'en-US';
  calendar.label = 'Availability';
  if (options.value) calendar.value = options.value;
  if (options.month) calendar.month = options.month;
  document.body.append(calendar);
  return calendar;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-calendar', () => {
  it('renders a six-week grid for the selected month', async () => {
    const calendar = createCalendar({ value: '2026-12-09' });
    await calendar.updateComplete;

    expect(calendar.shadowRoot?.querySelectorAll('[role="row"]')).toHaveLength(7);
    expect(calendar.shadowRoot?.querySelectorAll('[role="gridcell"]')).toHaveLength(42);
    expect(calendar.shadowRoot?.querySelector('[part="month"]')?.textContent).toContain(
      'December 2026',
    );
    expect(
      calendar.shadowRoot?.querySelector('[data-date="2026-12-09"]')?.getAttribute('aria-selected'),
    ).toBe('true');
  });

  it('emits the ISO date when a day is chosen', async () => {
    const calendar = createCalendar({ value: '2026-12-09' });
    await calendar.updateComplete;

    const onChange = vi.fn();
    calendar.addEventListener('lm-change', onChange);

    calendar.shadowRoot?.querySelector<HTMLButtonElement>('[data-date="2026-12-15"]')?.click();
    await calendar.updateComplete;

    expect(calendar.value).toBe('2026-12-15');
    expect((onChange.mock.lastCall?.[0] as CustomEvent).detail).toEqual({
      value: '2026-12-15',
    });
  });

  it('navigates months and keeps the focused day inside the visible month', async () => {
    const calendar = createCalendar({ value: '2026-12-09' });
    await calendar.updateComplete;

    calendar.shadowRoot?.querySelector<HTMLButtonElement>('[aria-label="Next month"]')?.click();
    await calendar.updateComplete;

    expect(calendar.month).toBe('2027-01');
    expect(calendar.shadowRoot?.querySelector('[part="month"]')?.textContent).toContain(
      'January 2027',
    );
    expect(
      calendar.shadowRoot?.querySelector('[data-date="2027-01-09"]')?.getAttribute('tabindex'),
    ).toBe('0');
  });

  it('moves roving focus with the arrow and page keys', async () => {
    const calendar = createCalendar({ value: '2026-12-09' });
    await calendar.updateComplete;

    calendar.focus();
    await calendar.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    const grid = calendar.shadowRoot?.querySelector('[role="grid"]') as HTMLElement;
    grid.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, composed: true }),
    );
    await calendar.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(
      calendar.shadowRoot?.querySelector('[data-date="2026-12-10"]')?.getAttribute('tabindex'),
    ).toBe('0');
    expect(calendar.shadowRoot?.activeElement?.getAttribute('data-date')).toBe('2026-12-10');

    grid.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true, composed: true }),
    );
    await calendar.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(calendar.month).toBe('2027-01');
    expect(calendar.shadowRoot?.activeElement?.getAttribute('data-date')).toBe('2027-01-10');
  });

  it('disables dates outside min and max', async () => {
    const calendar = createCalendar({ value: '2026-12-09' });
    calendar.min = '2026-12-05';
    calendar.max = '2026-12-20';
    await calendar.updateComplete;

    expect(
      calendar.shadowRoot?.querySelector('[data-date="2026-12-04"]')?.getAttribute('aria-disabled'),
    ).toBe('true');
    expect(
      calendar.shadowRoot?.querySelector('[data-date="2026-12-21"]')?.getAttribute('aria-disabled'),
    ).toBe('true');
    expect(
      calendar.shadowRoot?.querySelector('[data-date="2026-12-09"]')?.getAttribute('aria-disabled'),
    ).toBeNull();
  });

  it('honours an explicit first day of week', async () => {
    const monday = createCalendar({ value: '2026-12-09' });
    monday.firstDayOfWeek = 1;
    await monday.updateComplete;

    expect(monday.shadowRoot?.querySelector('[role="gridcell"]')?.getAttribute('data-date')).toBe(
      '2026-11-30',
    );

    monday.firstDayOfWeek = 0;
    await monday.updateComplete;

    expect(monday.shadowRoot?.querySelector('[role="gridcell"]')?.getAttribute('data-date')).toBe(
      '2026-11-29',
    );
  });

  it('highlights a range and previews it on hover', async () => {
    const calendar = createCalendar({ value: '2026-12-05' });
    calendar.rangeStart = '2026-12-05';
    calendar.rangeEnd = '2026-12-10';
    await calendar.updateComplete;

    const start = calendar.shadowRoot?.querySelector('[data-date="2026-12-05"]');
    const middle = calendar.shadowRoot?.querySelector('[data-date="2026-12-07"]');
    const end = calendar.shadowRoot?.querySelector('[data-date="2026-12-10"]');

    expect(start?.classList.contains('range-start')).toBe(true);
    expect(middle?.classList.contains('in-range')).toBe(true);
    expect(middle?.getAttribute('aria-selected')).toBe('true');
    expect(end?.classList.contains('range-end')).toBe(true);

    calendar.rangeEnd = '';
    await calendar.updateComplete;
    middle?.dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));
    await calendar.updateComplete;

    expect(
      calendar.shadowRoot
        ?.querySelector('[data-date="2026-12-07"]')
        ?.classList.contains('in-range'),
    ).toBe(true);
  });

  it('uses the locale for weekday and day labels', async () => {
    const calendar = createCalendar({ value: '2026-12-09' });
    calendar.locale = 'es-ES';
    await calendar.updateComplete;

    expect(calendar.shadowRoot?.querySelector('[part="month"]')?.textContent).toContain('2026');
    const selected = calendar.shadowRoot?.querySelector('[data-date="2026-12-09"]');
    expect(selected?.getAttribute('aria-label')).toContain('diciembre');
  });
});
