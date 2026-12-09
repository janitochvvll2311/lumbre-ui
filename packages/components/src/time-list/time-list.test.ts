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

function selectedText(list: LmTimeList): string | undefined {
  return list.shadowRoot?.querySelector('[aria-selected="true"]')?.textContent?.trim();
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-time-list', () => {
  it('renders a single horizontal listbox with 15-minute slots', async () => {
    const list = createList({ value: '09:30' });
    await list.updateComplete;

    const listboxes = list.shadowRoot?.querySelectorAll('[role="listbox"]');
    const options = list.shadowRoot?.querySelectorAll('[role="option"]');
    expect(listboxes).toHaveLength(1);
    expect(listboxes?.[0]?.getAttribute('aria-orientation')).toBe('horizontal');
    expect(options).toHaveLength(96);
    expect(selectedText(list)).toContain('9:30');
  });

  it('shows one slot per hour for hour precision', async () => {
    const list = createList({ value: '09:00' });
    list.precision = 'hour';
    await list.updateComplete;

    expect(list.shadowRoot?.querySelectorAll('[role="option"]')).toHaveLength(24);
    expect(selectedText(list)).toBe('9 AM');
  });

  it('supports second precision with a bounded strip', async () => {
    const list = createList({ value: '09:30:15' });
    list.precision = 'second';
    list.min = '09:30:00';
    list.max = '09:31:00';
    await list.updateComplete;

    const options = list.shadowRoot?.querySelectorAll('[role="option"]');
    expect(options).toHaveLength(5);
    expect(selectedText(list)).toContain('30:15');
    expect(
      list.shadowRoot?.querySelector('[aria-selected="true"]')?.getAttribute('data-value'),
    ).toBe('09:30:15');
  });

  it('limits the strip to the min and max bounds', async () => {
    const list = createList({ value: '12:00' });
    list.min = '10:00';
    list.max = '13:30';
    await list.updateComplete;

    const options = list.shadowRoot?.querySelectorAll('[role="option"]');
    expect(options).toHaveLength(15);
    expect(options?.[0]?.textContent?.trim()).toContain('10:00');
    expect(options?.[14]?.textContent?.trim()).toContain('1:30');
  });

  it('emits the selected time when a slot is clicked', async () => {
    const list = createList({ value: '09:30' });
    const onChange = vi.fn();
    list.addEventListener('lm-change', onChange);
    await list.updateComplete;

    list.shadowRoot?.querySelector<HTMLElement>('[data-value="09:45"]')?.click();
    await list.updateComplete;

    expect(list.value).toBe('09:45');
    expect((onChange.mock.lastCall?.[0] as CustomEvent).detail).toEqual({ value: '09:45' });
  });

  it('moves the selection with the keyboard', async () => {
    const list = createList({ value: '09:30' });
    await list.updateComplete;

    const track = list.shadowRoot?.querySelector<HTMLElement>('.track');
    track?.focus();
    track?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await list.updateComplete;

    expect(list.value).toBe('09:45');
  });

  it('jumps one hour with PageDown', async () => {
    const list = createList({ value: '09:30' });
    await list.updateComplete;

    list.shadowRoot
      ?.querySelector<HTMLElement>('.track')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true }));
    await list.updateComplete;

    expect(list.value).toBe('10:30');
  });

  it('uses 12-hour labels for a 12-hour locale', async () => {
    const list = createList({ value: '13:00' });
    list.hourFormat = '12';
    await list.updateComplete;

    expect(selectedText(list)?.toLowerCase()).toContain('pm');
  });

  it('snaps the selected value down to the step grid', async () => {
    const list = createList({ value: '09:07' });
    await list.updateComplete;

    list.shadowRoot?.querySelector<HTMLElement>('[role="option"]:last-child')?.click();
    await list.updateComplete;

    expect(list.value).toBe('23:45');
  });
});
