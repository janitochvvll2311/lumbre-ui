import { afterEach, describe, expect, it, vi } from 'vitest';
import './date-range-picker.js';
import type { LmCalendar } from '../calendar/calendar.js';
import type { LmDateRangePicker } from './date-range-picker.js';

function createPicker(options: { start?: string; end?: string } = {}): LmDateRangePicker {
  const picker = document.createElement('lm-date-range-picker') as LmDateRangePicker;
  picker.label = 'Reporting period';
  picker.locale = 'en-US';
  if (options.start) picker.setAttribute('start', options.start);
  if (options.end) picker.setAttribute('end', options.end);
  document.body.append(picker);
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
});

describe('lm-date-range-picker', () => {
  it('renders a trigger with the selected range', async () => {
    const picker = createPicker({ start: '2026-12-01', end: '2026-12-15' });
    await picker.updateComplete;

    const trigger = picker.shadowRoot?.querySelector('.trigger');
    expect(trigger?.getAttribute('aria-haspopup')).toBe('dialog');
    expect(picker.shadowRoot?.querySelector('.value')?.textContent).toContain('Dec');
    expect(picker.start).toBe('2026-12-01');
    expect(picker.end).toBe('2026-12-15');
  });

  it('selects a start and end in two clicks', async () => {
    const picker = createPicker();
    await picker.updateComplete;

    const onChange = vi.fn();
    picker.addEventListener('lm-change', onChange);

    picker.open = true;
    await picker.updateComplete;

    await clickDay(picker, '2026-12-05');
    expect(picker.open).toBe(true);
    expect(picker.shadowRoot?.querySelector('lm-calendar')).not.toBeNull();

    await clickDay(picker, '2026-12-12');

    expect(picker.start).toBe('2026-12-05');
    expect(picker.end).toBe('2026-12-12');
    expect(picker.open).toBe(false);
    expect((onChange.mock.lastCall?.[0] as CustomEvent).detail).toEqual({
      start: '2026-12-05',
      end: '2026-12-12',
    });
  });

  it('swaps the endpoints when the second day is earlier', async () => {
    const picker = createPicker();
    await picker.updateComplete;

    picker.open = true;
    await picker.updateComplete;

    await clickDay(picker, '2026-12-15');
    await clickDay(picker, '2026-12-03');

    expect(picker.start).toBe('2026-12-03');
    expect(picker.end).toBe('2026-12-15');
  });

  it('starts a new range after a complete one', async () => {
    const picker = createPicker({ start: '2026-12-01', end: '2026-12-05' });
    await picker.updateComplete;

    picker.open = true;
    await picker.updateComplete;
    await clickDay(picker, '2026-12-20');

    expect(picker.open).toBe(true);
    expect(picker.value).toBe('2026-12-01/2026-12-05');

    await clickDay(picker, '2026-12-22');

    expect(picker.start).toBe('2026-12-20');
    expect(picker.end).toBe('2026-12-22');
  });

  it('serializes both form names', async () => {
    const picker = createPicker();
    picker.name = 'period';
    await picker.updateComplete;

    picker.start = '2026-12-01';
    picker.end = '2026-12-15';
    await picker.updateComplete;

    expect(picker.value).toBe('2026-12-01/2026-12-15');
    expect(picker.startName).toBe('');
    expect(picker.endName).toBe('');
  });

  it('clears an invalid endpoint', async () => {
    const picker = createPicker({ start: 'not-a-date', end: '2026-12-15' });
    await picker.updateComplete;

    expect(picker.start).toBe('');
    expect(picker.end).toBe('2026-12-15');
  });

  it('resets to the initial range', async () => {
    const picker = createPicker({ start: '2026-12-01', end: '2026-12-05' });
    await picker.updateComplete;

    picker.start = '2026-12-10';
    picker.end = '2026-12-12';
    await picker.updateComplete;
    picker.formResetCallback();
    await picker.updateComplete;

    expect(picker.start).toBe('2026-12-01');
    expect(picker.end).toBe('2026-12-05');
  });
});
