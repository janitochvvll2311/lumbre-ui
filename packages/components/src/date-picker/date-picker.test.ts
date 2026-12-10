import { afterEach, describe, expect, it, vi } from 'vitest';
import './date-picker.js';
import type { LmCalendar } from '../calendar/calendar.js';
import type { LmDatePicker } from './date-picker.js';

function createPicker(options: { value?: string; placeholder?: string } = {}): LmDatePicker {
  const picker = document.createElement('lm-date-picker') as LmDatePicker;
  picker.label = 'Start date';
  if (options.value !== undefined) picker.setAttribute('value', options.value);
  if (options.placeholder) picker.placeholder = options.placeholder;
  document.body.append(picker);
  return picker;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-date-picker', () => {
  it('renders a trigger with a placeholder and label', async () => {
    const picker = createPicker({ placeholder: 'Pick a day' });
    await picker.updateComplete;

    const trigger = picker.shadowRoot?.querySelector('.trigger');
    expect(trigger).toBeInstanceOf(HTMLButtonElement);
    expect(trigger?.getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger?.getAttribute('aria-expanded')).toBe('false');
    expect(picker.shadowRoot?.querySelector('.value')?.textContent).toContain('Pick a day');
    expect(picker.shadowRoot?.querySelector('.label')?.textContent).toContain('Start date');
  });

  it('shows the localized date for an ISO value', async () => {
    const picker = createPicker({ value: '2026-12-09' });
    picker.locale = 'es-ES';
    await picker.updateComplete;

    expect(picker.value).toBe('2026-12-09');
    const text = picker.shadowRoot?.querySelector('.value')?.textContent ?? '';
    expect(text).toContain('2026');
    expect(text).toContain('dic');
  });

  it('opens the calendar and emits the selected ISO date', async () => {
    const picker = createPicker({ value: '2026-12-09' });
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

    const calendar = picker.shadowRoot?.querySelector('lm-calendar') as LmCalendar;
    await calendar.updateComplete;

    calendar.shadowRoot?.querySelector<HTMLButtonElement>('[data-date="2026-12-15"]')?.click();
    await picker.updateComplete;

    expect(picker.value).toBe('2026-12-15');
    expect(picker.open).toBe(false);
    expect((onChange.mock.lastCall?.[0] as CustomEvent).detail).toEqual({
      value: '2026-12-15',
    });
  });

  it('keeps a draft until Done when confirmation is always required', async () => {
    const picker = createPicker({ value: '2026-12-09' });
    picker.confirmation = 'always';
    await picker.updateComplete;

    const onChange = vi.fn();
    picker.addEventListener('lm-change', onChange);
    picker.shadowRoot?.querySelector<HTMLButtonElement>('.trigger')?.click();
    await picker.updateComplete;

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
    expect((onChange.mock.lastCall?.[0] as CustomEvent).detail).toEqual({
      value: '2026-12-15',
    });
  });

  it('cancels a draft without emitting a change', async () => {
    const picker = createPicker({ value: '2026-12-09' });
    picker.confirmation = 'always';
    await picker.updateComplete;

    const onChange = vi.fn();
    picker.addEventListener('lm-change', onChange);
    picker.shadowRoot?.querySelector<HTMLButtonElement>('.trigger')?.click();
    await picker.updateComplete;

    const calendar = picker.shadowRoot?.querySelector('lm-calendar') as LmCalendar;
    await calendar.updateComplete;
    calendar.shadowRoot?.querySelector<HTMLButtonElement>('[data-date="2026-12-15"]')?.click();
    await picker.updateComplete;

    picker.shadowRoot?.querySelector<HTMLButtonElement>('.cancel')?.click();
    await picker.updateComplete;

    expect(picker.value).toBe('2026-12-09');
    expect(picker.open).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('commits immediately when confirmation is never, even in a sheet', async () => {
    const picker = createPicker({ value: '2026-12-09' });
    picker.confirmation = 'never';
    picker.presentation = 'sheet';
    await picker.updateComplete;

    const onChange = vi.fn();
    picker.addEventListener('lm-change', onChange);
    picker.shadowRoot?.querySelector<HTMLButtonElement>('.trigger')?.click();
    await picker.updateComplete;

    expect(picker.requiresConfirmation).toBe(false);
    expect(picker.shadowRoot?.querySelector('[part="footer"]')).toBeNull();

    const calendar = picker.shadowRoot?.querySelector('lm-calendar') as LmCalendar;
    await calendar.updateComplete;
    calendar.shadowRoot?.querySelector<HTMLButtonElement>('[data-date="2026-12-15"]')?.click();
    await picker.updateComplete;

    expect(picker.value).toBe('2026-12-15');
    expect(onChange).toHaveBeenCalled();
  });

  it('opens and closes through the open property', async () => {
    const picker = createPicker();
    await picker.updateComplete;

    picker.open = true;
    await picker.updateComplete;

    expect(picker.open).toBe(true);
    expect(picker.shadowRoot?.querySelector('lm-calendar')).not.toBeNull();

    picker.open = false;
    await picker.updateComplete;

    expect(picker.open).toBe(false);
    expect(picker.shadowRoot?.querySelector('lm-calendar')).toBeNull();
  });

  it('shows a declarative invalid message', async () => {
    const picker = createPicker();
    picker.invalid = true;
    picker.errorMessage = 'Choose a valid date.';
    await picker.updateComplete;

    const trigger = picker.shadowRoot?.querySelector('.trigger');
    const error = picker.shadowRoot?.querySelector('.help.error');

    expect(trigger?.getAttribute('aria-invalid')).toBe('true');
    expect(error?.textContent).toContain('Choose a valid date.');
  });

  it('clears an invalid ISO value', async () => {
    const picker = createPicker({ value: 'not-a-date' });
    await picker.updateComplete;

    expect(picker.value).toBe('');
  });

  it('resets to the initial value', async () => {
    const picker = createPicker({ value: '2026-12-09' });
    await picker.updateComplete;

    picker.value = '2026-12-15';
    await picker.updateComplete;
    picker.formResetCallback();
    await picker.updateComplete;

    expect(picker.value).toBe('2026-12-09');
  });

  it('wires help text with aria-describedby', async () => {
    const picker = createPicker();
    picker.helpText = 'Use the calendar or type a date.';
    await picker.updateComplete;

    const trigger = picker.shadowRoot?.querySelector('.trigger');
    const help = picker.shadowRoot?.querySelector('.help');

    expect(help?.textContent).toContain('Use the calendar');
    expect(trigger?.getAttribute('aria-describedby')).toBe(help?.id);
  });
});
