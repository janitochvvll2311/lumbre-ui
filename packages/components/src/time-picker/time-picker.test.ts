import { afterEach, describe, expect, it, vi } from 'vitest';
import './time-picker.js';
import type { LmTimeList } from '../time-list/time-list.js';
import type { LmTimePicker } from './time-picker.js';

function createPicker(options: { value?: string; placeholder?: string } = {}): LmTimePicker {
  const picker = document.createElement('lm-time-picker') as LmTimePicker;
  picker.label = 'Start time';
  if (options.value !== undefined) picker.setAttribute('value', options.value);
  if (options.placeholder) picker.placeholder = options.placeholder;
  document.body.append(picker);
  return picker;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-time-picker', () => {
  it('renders a trigger with a placeholder and label', async () => {
    const picker = createPicker({ placeholder: 'Pick a time' });
    await picker.updateComplete;

    const trigger = picker.shadowRoot?.querySelector('.trigger');
    expect(trigger).toBeInstanceOf(HTMLButtonElement);
    expect(trigger?.getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger?.getAttribute('aria-expanded')).toBe('false');
    expect(picker.shadowRoot?.querySelector('.value')?.textContent).toContain('Pick a time');
    expect(picker.shadowRoot?.querySelector('.label')?.textContent).toContain('Start time');
  });

  it('shows the localized time for a value', async () => {
    const picker = createPicker({ value: '13:30' });
    picker.locale = 'es-ES';
    await picker.updateComplete;

    expect(picker.value).toBe('13:30');
    const text = picker.shadowRoot?.querySelector('.value')?.textContent ?? '';
    expect(text).toContain('13:30');
  });

  it('opens the list and commits the draft on Done', async () => {
    const picker = createPicker({ value: '09:30' });
    picker.confirmation = 'always';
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
    expect(picker.shadowRoot?.querySelector('[part="footer"]')).not.toBeNull();

    const list = picker.shadowRoot?.querySelector('lm-time-list') as LmTimeList;
    await list.updateComplete;

    list.shadowRoot?.querySelector<HTMLElement>('[data-value="09:45"]')?.click();
    await picker.updateComplete;

    expect(picker.value).toBe('09:30');
    expect(onChange).not.toHaveBeenCalled();

    picker.shadowRoot?.querySelector<HTMLButtonElement>('.done')?.click();
    await picker.updateComplete;

    expect(picker.value).toBe('09:45');
    expect(picker.open).toBe(false);
    expect((onChange.mock.lastCall?.[0] as CustomEvent).detail).toEqual({ value: '09:45' });
  });

  it('cancels a time draft without emitting a change', async () => {
    const picker = createPicker({ value: '09:30' });
    picker.confirmation = 'always';
    await picker.updateComplete;

    const onChange = vi.fn();
    picker.addEventListener('lm-change', onChange);
    picker.open = true;
    await picker.updateComplete;

    const list = picker.shadowRoot?.querySelector('lm-time-list') as LmTimeList;
    await list.updateComplete;
    list.shadowRoot?.querySelector<HTMLElement>('[data-value="09:45"]')?.click();
    await picker.updateComplete;

    picker.shadowRoot?.querySelector<HTMLButtonElement>('.cancel')?.click();
    await picker.updateComplete;

    expect(picker.value).toBe('09:30');
    expect(picker.open).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('commits time immediately when confirmation is never', async () => {
    const picker = createPicker({ value: '09:30' });
    picker.confirmation = 'never';
    await picker.updateComplete;

    const onChange = vi.fn();
    picker.addEventListener('lm-change', onChange);
    picker.open = true;
    await picker.updateComplete;

    expect(picker.shadowRoot?.querySelector('[part="footer"]')).toBeNull();

    const list = picker.shadowRoot?.querySelector('lm-time-list') as LmTimeList;
    await list.updateComplete;
    list.shadowRoot?.querySelector<HTMLElement>('[data-value="09:45"]')?.click();
    await picker.updateComplete;

    expect(picker.value).toBe('09:45');
    expect(onChange).toHaveBeenCalled();
  });

  it('opens and closes through the open property', async () => {
    const picker = createPicker();
    await picker.updateComplete;

    picker.open = true;
    await picker.updateComplete;

    expect(picker.open).toBe(true);
    expect(picker.shadowRoot?.querySelector('lm-time-list')).not.toBeNull();

    picker.open = false;
    await picker.updateComplete;

    expect(picker.open).toBe(false);
    expect(picker.shadowRoot?.querySelector('lm-time-list')).toBeNull();
  });

  it('shows a declarative invalid message', async () => {
    const picker = createPicker();
    picker.invalid = true;
    picker.errorMessage = 'Choose a valid time.';
    await picker.updateComplete;

    const trigger = picker.shadowRoot?.querySelector('.trigger');
    const error = picker.shadowRoot?.querySelector('.help.error');

    expect(trigger?.getAttribute('aria-invalid')).toBe('true');
    expect(error?.textContent).toContain('Choose a valid time.');
  });

  it('clears an invalid time value', async () => {
    const picker = createPicker({ value: 'not-a-time' });
    await picker.updateComplete;

    expect(picker.value).toBe('');
  });

  it('normalizes a value to the step grid', async () => {
    const picker = createPicker({ value: '09:07' });
    await picker.updateComplete;

    expect(picker.value).toBe('09:00');
  });

  it('resets to the initial value', async () => {
    const picker = createPicker({ value: '09:30' });
    await picker.updateComplete;

    picker.value = '10:45';
    await picker.updateComplete;
    picker.formResetCallback();
    await picker.updateComplete;

    expect(picker.value).toBe('09:30');
  });

  it('wires help text with aria-describedby', async () => {
    const picker = createPicker();
    picker.helpText = 'Use the columns or the keyboard.';
    await picker.updateComplete;

    const trigger = picker.shadowRoot?.querySelector('.trigger');
    const help = picker.shadowRoot?.querySelector('.help');

    expect(help?.textContent).toContain('Use the columns');
    expect(trigger?.getAttribute('aria-describedby')).toBe(help?.id);
  });
});
