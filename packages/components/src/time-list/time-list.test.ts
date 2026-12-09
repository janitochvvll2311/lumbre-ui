import { afterEach, describe, expect, it, vi } from 'vitest';
import './time-list.js';
import type { LmTimeList } from './time-list.js';

function createList(options: { value?: string } = {}): LmTimeList {
  const list = document.createElement('lm-time-list') as LmTimeList;
  list.locale = 'en-US';
  if (options.value !== undefined) list.value = options.value;
  document.body.append(list);
  return list;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-time-list', () => {
  it('renders hour and minute columns with a 15-minute step', async () => {
    const list = createList({ value: '09:30' });
    await list.updateComplete;

    const columns = list.shadowRoot?.querySelectorAll('[role="listbox"]');
    expect(columns).toHaveLength(2);
    expect(columns?.[0]?.getAttribute('aria-label')).toBe('Hours');
    expect(columns?.[1]?.getAttribute('aria-label')).toBe('Minutes');

    const minutes = list.shadowRoot?.querySelectorAll('[data-kind="minutes"] [role="option"]');
    expect(minutes).toHaveLength(4);
    expect(Array.from(minutes ?? []).map((item) => item.textContent?.trim())).toEqual([
      '00',
      '15',
      '30',
      '45',
    ]);
    expect(
      list.shadowRoot
        ?.querySelector('[data-kind="minutes"] [aria-selected="true"]')
        ?.textContent?.trim(),
    ).toBe('30');
  });

  it('shows only the hour column for hour precision', async () => {
    const list = createList({ value: '09:00' });
    list.precision = 'hour';
    await list.updateComplete;

    const columns = list.shadowRoot?.querySelectorAll('[role="listbox"]');
    expect(columns).toHaveLength(1);
  });

  it('shows seconds for second precision', async () => {
    const list = createList({ value: '09:30:45' });
    list.precision = 'second';
    await list.updateComplete;

    const columns = list.shadowRoot?.querySelectorAll('[role="listbox"]');
    expect(columns).toHaveLength(3);
    expect(
      list.shadowRoot
        ?.querySelector('[data-kind="seconds"] [aria-selected="true"]')
        ?.textContent?.trim(),
    ).toBe('45');
  });

  it('emits the selected time when a value is clicked', async () => {
    const list = createList({ value: '09:30' });
    const onChange = vi.fn();
    list.addEventListener('lm-change', onChange);
    await list.updateComplete;

    list.shadowRoot
      ?.querySelector<HTMLElement>('[data-kind="hours"] [aria-selected="true"]')
      ?.click();
    list.shadowRoot
      ?.querySelector<HTMLElement>('[data-kind="minutes"] [role="option"]:last-child')
      ?.click();
    await list.updateComplete;

    expect(list.value).toBe('09:45');
    expect((onChange.mock.lastCall?.[0] as CustomEvent).detail).toEqual({ value: '09:45' });
  });

  it('disables options outside the min and max bounds', async () => {
    const list = createList({ value: '12:00' });
    list.min = '10:00';
    list.max = '13:30';
    await list.updateComplete;

    const hours = list.shadowRoot?.querySelectorAll('[data-kind="hours"] [role="option"]');
    expect(hours?.[9]?.getAttribute('aria-disabled')).toBe('true');
    expect(hours?.[10]?.getAttribute('aria-disabled')).toBeNull();
    expect(hours?.[13]?.getAttribute('aria-disabled')).toBeNull();
    expect(hours?.[14]?.getAttribute('aria-disabled')).toBe('true');
  });

  it('moves the selection with the keyboard', async () => {
    const list = createList({ value: '09:30' });
    await list.updateComplete;

    list.shadowRoot?.querySelector<HTMLElement>('[data-kind="hours"]')?.focus();
    list.shadowRoot
      ?.querySelector<HTMLElement>('[data-kind="hours"]')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await list.updateComplete;

    expect(list.value).toBe('10:30');
  });

  it('uses 12-hour hour labels for a 12-hour locale', async () => {
    const list = createList({ value: '13:00' });
    list.hourFormat = '12';
    await list.updateComplete;

    const selected = list.shadowRoot?.querySelector('[data-kind="hours"] [aria-selected="true"]');
    expect(selected?.textContent?.trim().toLowerCase()).toContain('pm');
  });

  it('snaps the selected value down to the step grid', async () => {
    const list = createList({ value: '09:07' });
    await list.updateComplete;

    list.shadowRoot
      ?.querySelector<HTMLElement>('[data-kind="minutes"] [role="option"]:last-child')
      ?.click();
    await list.updateComplete;

    expect(list.value).toBe('09:45');
  });
});
