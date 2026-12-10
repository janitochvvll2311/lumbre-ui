import { afterEach, describe, expect, it, vi } from 'vitest';
import './timezone-picker.js';
import type { LmTimeZoneList } from '../timezone-list/timezone-list.js';
import type { LmTimeZonePicker } from './timezone-picker.js';

function createPicker(options: { value?: string; placeholder?: string } = {}): LmTimeZonePicker {
  const picker = document.createElement('lm-timezone-picker') as LmTimeZonePicker;
  picker.label = 'Time zone';
  picker.locale = 'en-US';
  picker.offsetAt = '2026-07-15T12:00:00Z';
  picker.zones = ['Europe/Madrid', 'America/New_York'];
  if (options.value !== undefined) picker.setAttribute('value', options.value);
  if (options.placeholder) picker.placeholder = options.placeholder;
  document.body.append(picker);
  return picker;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-timezone-picker', () => {
  it('renders a trigger with a placeholder and label', async () => {
    const picker = createPicker({ placeholder: 'Pick a zone' });
    await picker.updateComplete;

    const trigger = picker.shadowRoot?.querySelector('.trigger');
    expect(trigger).toBeInstanceOf(HTMLButtonElement);
    expect(trigger?.getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger?.getAttribute('aria-expanded')).toBe('false');
    expect(picker.shadowRoot?.querySelector('.value')?.textContent).toContain('Pick a zone');
    expect(picker.shadowRoot?.querySelector('.label')?.textContent).toContain('Time zone');
  });

  it('shows the localized zone and offset', async () => {
    const picker = createPicker({ value: 'Europe/Madrid' });
    await picker.updateComplete;

    const text = picker.shadowRoot?.querySelector('.value')?.textContent ?? '';
    expect(text).toContain('Europe / Madrid');
    expect(text).toMatch(/GMT|UTC/);
  });

  it('supports city labels and hides offsets', async () => {
    const picker = createPicker({ value: 'Europe/Madrid' });
    picker.labelFormat = 'city';
    picker.showOffset = false;
    await picker.updateComplete;

    expect(picker.shadowRoot?.querySelector('.value')?.textContent?.trim()).toBe('Madrid');
  });

  it('opens the list and emits the selected zone', async () => {
    const picker = createPicker({ value: 'Europe/Madrid' });
    await picker.updateComplete;

    const onOpen = vi.fn();
    const onChange = vi.fn();
    picker.addEventListener('lm-open', onOpen);
    picker.addEventListener('lm-change', onChange);

    picker.shadowRoot?.querySelector<HTMLButtonElement>('.trigger')?.click();
    await picker.updateComplete;

    expect(picker.open).toBe(true);
    expect((onOpen.mock.lastCall?.[0] as CustomEvent).detail).toEqual({
      presentation: 'popover',
    });

    const list = picker.shadowRoot?.querySelector('lm-timezone-list') as LmTimeZoneList;
    await list.updateComplete;
    list.shadowRoot?.querySelectorAll<HTMLElement>('[role="option"]')[1]?.click();
    await picker.updateComplete;

    expect(picker.value).toBe('America/New_York');
    expect(picker.open).toBe(false);
    expect((onChange.mock.lastCall?.[0] as CustomEvent).detail).toEqual({
      value: 'America/New_York',
    });
  });

  it('keeps a zone draft until Done when confirmation is always required', async () => {
    const picker = createPicker({ value: 'Europe/Madrid' });
    picker.confirmation = 'always';
    await picker.updateComplete;

    const onChange = vi.fn();
    picker.addEventListener('lm-change', onChange);
    picker.open = true;
    await picker.updateComplete;

    expect(picker.requiresConfirmation).toBe(true);
    expect(picker.shadowRoot?.querySelector('[part="footer"]')).not.toBeNull();

    const list = picker.shadowRoot?.querySelector('lm-timezone-list') as LmTimeZoneList;
    await list.updateComplete;
    list.shadowRoot?.querySelectorAll<HTMLElement>('[role="option"]')[1]?.click();
    await picker.updateComplete;

    expect(picker.value).toBe('Europe/Madrid');
    expect(onChange).not.toHaveBeenCalled();

    picker.shadowRoot?.querySelector<HTMLButtonElement>('.done')?.click();
    await picker.updateComplete;

    expect(picker.value).toBe('America/New_York');
    expect((onChange.mock.lastCall?.[0] as CustomEvent).detail).toEqual({
      value: 'America/New_York',
    });
  });

  it('cancels a zone draft without emitting a change', async () => {
    const picker = createPicker({ value: 'Europe/Madrid' });
    picker.confirmation = 'always';
    await picker.updateComplete;

    const onChange = vi.fn();
    picker.addEventListener('lm-change', onChange);
    picker.open = true;
    await picker.updateComplete;

    const list = picker.shadowRoot?.querySelector('lm-timezone-list') as LmTimeZoneList;
    await list.updateComplete;
    list.shadowRoot?.querySelectorAll<HTMLElement>('[role="option"]')[1]?.click();
    await picker.updateComplete;

    picker.shadowRoot?.querySelector<HTMLButtonElement>('.cancel')?.click();
    await picker.updateComplete;

    expect(picker.value).toBe('Europe/Madrid');
    expect(picker.open).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('opens and closes through the open property', async () => {
    const picker = createPicker({ value: 'Europe/Madrid' });
    await picker.updateComplete;

    picker.open = true;
    await picker.updateComplete;
    expect(picker.open).toBe(true);
    expect(picker.shadowRoot?.querySelector('lm-timezone-list')).not.toBeNull();

    picker.open = false;
    await picker.updateComplete;
    expect(picker.shadowRoot?.querySelector('lm-timezone-list')).toBeNull();
  });

  it('shows a declarative invalid message', async () => {
    const picker = createPicker();
    picker.invalid = true;
    picker.errorMessage = 'Choose a valid zone.';
    await picker.updateComplete;

    expect(picker.shadowRoot?.querySelector('.trigger')?.getAttribute('aria-invalid')).toBe('true');
    expect(picker.shadowRoot?.querySelector('.help.error')?.textContent).toContain(
      'Choose a valid zone.',
    );
  });

  it('clears an invalid zone value', async () => {
    const picker = createPicker({ value: 'Mars/Olympus' });
    await picker.updateComplete;

    expect(picker.value).toBe('');
  });

  it('resets to the initial value', async () => {
    const picker = createPicker({ value: 'Europe/Madrid' });
    await picker.updateComplete;

    picker.value = 'America/New_York';
    await picker.updateComplete;
    picker.formResetCallback();
    await picker.updateComplete;

    expect(picker.value).toBe('Europe/Madrid');
  });

  it('wires help text with aria-describedby', async () => {
    const picker = createPicker();
    picker.helpText = 'Used for scheduling.';
    await picker.updateComplete;

    const trigger = picker.shadowRoot?.querySelector('.trigger');
    const help = picker.shadowRoot?.querySelector('.help');
    expect(help?.textContent).toContain('scheduling');
    expect(trigger?.getAttribute('aria-describedby')).toBe(help?.id);
  });
});
