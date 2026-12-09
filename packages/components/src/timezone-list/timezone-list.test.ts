import { afterEach, describe, expect, it, vi } from 'vitest';
import './timezone-list.js';
import type { LmTimeZoneList } from './timezone-list.js';

function createList(options: { value?: string; zones?: string[] } = {}): LmTimeZoneList {
  const list = document.createElement('lm-timezone-list') as LmTimeZoneList;
  list.locale = 'en-US';
  list.offsetAt = '2026-07-15T12:00:00Z';
  list.zones = options.zones ?? ['Europe/Madrid', 'America/New_York'];
  if (options.value !== undefined) list.value = options.value;
  document.body.append(list);
  return list;
}

function key(track: HTMLElement, value: string): void {
  track.dispatchEvent(new KeyboardEvent('keydown', { key: value, bubbles: true }));
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-timezone-list', () => {
  it('renders the provided zones in order with labels and offsets', async () => {
    const list = createList({ value: 'Europe/Madrid' });
    await list.updateComplete;

    const options = list.shadowRoot?.querySelectorAll('[role="option"]');
    expect(options).toHaveLength(2);
    expect(options?.[0]?.textContent).toContain('Europe / Madrid');
    expect(options?.[0]?.textContent).toMatch(/GMT|UTC/);
    expect(options?.[0]?.getAttribute('aria-selected')).toBe('true');
    expect(options?.[1]?.textContent).toContain('America / New York');
  });

  it('hides offsets when show-offset is false', async () => {
    const list = createList();
    list.showOffset = false;
    await list.updateComplete;

    expect(list.shadowRoot?.querySelector('[part="offset"]')).toBeNull();
  });

  it('emits the clicked zone', async () => {
    const list = createList({ value: 'Europe/Madrid' });
    const onChange = vi.fn();
    list.addEventListener('lm-change', onChange);
    await list.updateComplete;

    list.shadowRoot?.querySelectorAll<HTMLElement>('[role="option"]')[1]?.click();
    await list.updateComplete;

    expect((onChange.mock.lastCall?.[0] as CustomEvent).detail).toEqual({
      value: 'America/New_York',
    });
  });

  it('moves focus with the keyboard and activates with Enter', async () => {
    const list = createList({ value: 'Europe/Madrid' });
    const onChange = vi.fn();
    list.addEventListener('lm-change', onChange);
    await list.updateComplete;

    list.focus();
    const track = list.shadowRoot?.querySelector<HTMLElement>('.track');
    if (!track) throw new Error('Missing track');
    key(track, 'ArrowDown');
    key(track, 'Enter');
    await list.updateComplete;

    expect((onChange.mock.lastCall?.[0] as CustomEvent).detail).toEqual({
      value: 'America/New_York',
    });
  });

  it('jumps to a zone with typeahead without a search field', async () => {
    const list = createList({ value: 'Europe/Madrid' });
    const onChange = vi.fn();
    list.addEventListener('lm-change', onChange);
    await list.updateComplete;

    list.focus();
    const track = list.shadowRoot?.querySelector<HTMLElement>('.track');
    if (!track) throw new Error('Missing track');
    for (const character of 'new') key(track, character);
    key(track, 'Enter');
    await list.updateComplete;

    expect((onChange.mock.lastCall?.[0] as CustomEvent).detail).toEqual({
      value: 'America/New_York',
    });
  });

  it('falls back to city labels', async () => {
    const list = createList();
    list.labelFormat = 'city';
    await list.updateComplete;

    expect(list.shadowRoot?.querySelector('[role="option"]')?.textContent).toContain('Madrid');
    expect(list.shadowRoot?.querySelector('[role="option"]')?.textContent).not.toContain(
      'Europe /',
    );
  });

  it('shows an empty state when no zone is valid', async () => {
    const list = createList({ zones: ['Mars/Olympus'] });
    await list.updateComplete;

    expect(list.shadowRoot?.querySelector('[part="empty"]')).not.toBeNull();
  });
});
