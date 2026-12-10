import { afterEach, describe, expect, it, vi } from 'vitest';
import './color-picker.js';
import type { LmColorPicker } from './color-picker.js';

function createPicker(
  options: { value?: string; placeholder?: string; alpha?: boolean } = {},
): LmColorPicker {
  const picker = document.createElement('lm-color-picker') as LmColorPicker;
  picker.label = 'Brand color';
  if (options.alpha) picker.alpha = true;
  if (options.value !== undefined) picker.setAttribute('value', options.value);
  if (options.placeholder) picker.placeholder = options.placeholder;
  document.body.append(picker);
  return picker;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-color-picker', () => {
  it('renders a trigger with a placeholder, label and swatch', async () => {
    const picker = createPicker({ placeholder: 'Pick a color' });
    await picker.updateComplete;

    const trigger = picker.shadowRoot?.querySelector('.trigger');
    expect(trigger).toBeInstanceOf(HTMLButtonElement);
    expect(trigger?.getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger?.getAttribute('aria-expanded')).toBe('false');
    expect(picker.shadowRoot?.querySelector('.value')?.textContent).toContain('Pick a color');
    expect(picker.shadowRoot?.querySelector('lm-color-swatch')).not.toBeNull();
  });

  it('shows the selected color in the configured format', async () => {
    const picker = createPicker({ value: '#ff0000' });
    picker.locale = 'en-US';
    await picker.updateComplete;

    expect(picker.value).toBe('#ff0000');
    expect(picker.shadowRoot?.querySelector('.value')?.textContent).toContain('#ff0000');

    picker.format = 'rgb';
    await picker.updateComplete;
    expect(picker.shadowRoot?.querySelector('.value')?.textContent).toContain('rgb(255, 0, 0)');

    picker.format = 'hsl';
    await picker.updateComplete;
    expect(picker.shadowRoot?.querySelector('.value')?.textContent).toContain('hsl(0, 100%, 50%)');
  });

  it('normalizes alpha values when alpha is enabled', async () => {
    const picker = createPicker({ value: '#ff000080', alpha: true });
    await picker.updateComplete;

    expect(picker.value).toBe('#ff000080');
  });

  it('opens the controls and commits a preset on Done', async () => {
    const picker = createPicker({ value: '#ff0000' });
    picker.presets = ['#00ff00', '#0000ff'];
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
    expect(picker.shadowRoot?.querySelector('[part="area"]')).not.toBeNull();
    expect(picker.shadowRoot?.querySelector('[part="footer"]')).not.toBeNull();

    picker.shadowRoot?.querySelectorAll<HTMLButtonElement>('[part="preset"]')[1]?.click();
    await picker.updateComplete;

    expect(picker.value).toBe('#ff0000');
    expect(onChange).not.toHaveBeenCalled();

    picker.shadowRoot?.querySelector<HTMLButtonElement>('.done')?.click();
    await picker.updateComplete;

    expect(picker.value).toBe('#0000ff');
    expect(picker.open).toBe(false);
    expect((onChange.mock.lastCall?.[0] as CustomEvent).detail).toEqual({ value: '#0000ff' });
  });

  it('cancels a color draft without emitting a change', async () => {
    const picker = createPicker({ value: '#ff0000' });
    picker.presets = ['#00ff00'];
    picker.confirmation = 'always';
    await picker.updateComplete;

    const onChange = vi.fn();
    picker.addEventListener('lm-change', onChange);
    picker.open = true;
    await picker.updateComplete;

    picker.shadowRoot?.querySelectorAll<HTMLButtonElement>('[part="preset"]')[0]?.click();
    await picker.updateComplete;
    picker.shadowRoot?.querySelector<HTMLButtonElement>('.cancel')?.click();
    await picker.updateComplete;

    expect(picker.value).toBe('#ff0000');
    expect(picker.open).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('commits a valid textual value and rejects an invalid one', async () => {
    const picker = createPicker({ value: '#ff0000' });
    await picker.updateComplete;
    picker.open = true;
    await picker.updateComplete;

    const input = picker.shadowRoot?.querySelector<HTMLInputElement>('.value-input');
    if (!input) throw new Error('Missing value input');

    input.value = 'rgb(0, 128, 255)';
    input.dispatchEvent(new Event('change', { bubbles: true }));
    await picker.updateComplete;
    expect(picker.value).toBe('#0080ff');

    input.value = 'not-a-color';
    input.dispatchEvent(new Event('change', { bubbles: true }));
    await picker.updateComplete;
    expect(picker.shadowRoot?.querySelector('.value-input')?.getAttribute('aria-invalid')).toBe(
      'true',
    );
  });

  it('updates alpha from the slider', async () => {
    const picker = createPicker({ value: '#ff0000ff', alpha: true });
    await picker.updateComplete;
    picker.open = true;
    await picker.updateComplete;

    const alpha = picker.shadowRoot?.querySelector<HTMLInputElement>('[part="alpha"]');
    if (!alpha) throw new Error('Missing alpha slider');
    alpha.value = '50';
    alpha.dispatchEvent(new Event('input', { bubbles: true }));
    await picker.updateComplete;

    expect(picker.value).toBe('#ff000080');
  });

  it('opens and closes through the open property', async () => {
    const picker = createPicker();
    await picker.updateComplete;

    picker.open = true;
    await picker.updateComplete;
    expect(picker.open).toBe(true);
    expect(picker.shadowRoot?.querySelector('[part="area"]')).not.toBeNull();

    picker.open = false;
    await picker.updateComplete;
    expect(picker.open).toBe(false);
    expect(picker.shadowRoot?.querySelector('[part="area"]')).toBeNull();
  });

  it('shows a declarative invalid message', async () => {
    const picker = createPicker();
    picker.invalid = true;
    picker.errorMessage = 'Choose a valid color.';
    await picker.updateComplete;

    expect(picker.shadowRoot?.querySelector('.trigger')?.getAttribute('aria-invalid')).toBe('true');
    expect(picker.shadowRoot?.querySelector('.help.error')?.textContent).toContain(
      'Choose a valid color.',
    );
  });

  it('clears an invalid color value', async () => {
    const picker = createPicker({ value: 'not-a-color' });
    await picker.updateComplete;

    expect(picker.value).toBe('');
  });

  it('resets to the initial value', async () => {
    const picker = createPicker({ value: '#112233' });
    await picker.updateComplete;

    picker.value = '#445566';
    await picker.updateComplete;
    picker.formResetCallback();
    await picker.updateComplete;

    expect(picker.value).toBe('#112233');
  });

  it('wires help text with aria-describedby', async () => {
    const picker = createPicker();
    picker.helpText = 'Used for the primary action.';
    await picker.updateComplete;

    const trigger = picker.shadowRoot?.querySelector('.trigger');
    const help = picker.shadowRoot?.querySelector('.help');
    expect(help?.textContent).toContain('primary action');
    expect(trigger?.getAttribute('aria-describedby')).toBe(help?.id);
  });
});
