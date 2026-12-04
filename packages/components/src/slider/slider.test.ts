import { afterEach, describe, expect, it, vi } from 'vitest';
import './slider.js';
import type { LmSlider } from './slider.js';

function createSlider(initialValue?: string): LmSlider {
  const slider = document.createElement('lm-slider') as LmSlider;
  if (initialValue !== undefined) slider.setAttribute('value', initialValue);
  document.body.append(slider);
  return slider;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-slider', () => {
  it('renders a native range with a label and value display', async () => {
    const element = createSlider();
    element.label = 'Volume';
    element.value = '40';
    await element.updateComplete;

    const input = element.shadowRoot?.querySelector('input');
    const label = element.shadowRoot?.querySelector('.label');
    const value = element.shadowRoot?.querySelector('.value');

    expect(input).toBeInstanceOf(HTMLInputElement);
    expect(input?.type).toBe('range');
    expect(label?.textContent?.trim()).toContain('Volume');
    expect(value?.textContent?.trim()).toBe('40');
  });

  it('propagates range, step, size and disabled', async () => {
    const element = createSlider();
    element.min = '10';
    element.max = '20';
    element.step = '2';
    element.size = 'lg';
    element.disabled = true;
    await element.updateComplete;

    const input = element.shadowRoot?.querySelector('input');

    expect(input?.min).toBe('10');
    expect(input?.max).toBe('20');
    expect(input?.step).toBe('2');
    expect(element.getAttribute('size')).toBe('lg');
    expect(input?.disabled).toBe(true);
  });

  it('emits lm-input and lm-change with value and valueAsNumber', async () => {
    const element = createSlider();
    element.label = 'Volume';
    await element.updateComplete;

    const input = element.shadowRoot?.querySelector('input') as HTMLInputElement;
    const onInput = vi.fn();
    const onChange = vi.fn();
    element.addEventListener('lm-input', onInput);
    element.addEventListener('lm-change', onChange);

    input.value = '65';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));

    expect(element.value).toBe('65');
    expect(element.valueAsNumber).toBe(65);
    expect((onInput.mock.lastCall?.[0] as CustomEvent).detail).toEqual({
      value: '65',
      valueAsNumber: 65,
    });

    input.dispatchEvent(new Event('change', { bubbles: true, composed: true }));

    expect((onChange.mock.lastCall?.[0] as CustomEvent).detail).toEqual({
      value: '65',
      valueAsNumber: 65,
    });
  });

  it('wires help text with aria-describedby', async () => {
    const element = createSlider();
    element.label = 'Volume';
    element.helpText = 'Applies to the current output.';
    await element.updateComplete;

    const input = element.shadowRoot?.querySelector('input');
    const help = element.shadowRoot?.querySelector('.help');

    expect(help?.textContent).toContain('Applies to the current output.');
    expect(input?.getAttribute('aria-describedby')).toBe(help?.id);
  });

  it('shows an error and a persistent live region', async () => {
    const element = createSlider();
    element.label = 'Volume';
    element.invalid = true;
    element.errorMessage = 'Value out of range.';
    await element.updateComplete;

    const input = element.shadowRoot?.querySelector('input');
    const error = element.shadowRoot?.querySelector('.help.error');
    const live = element.shadowRoot?.querySelector('.live');

    expect(input?.getAttribute('aria-invalid')).toBe('true');
    expect(error?.textContent).toContain('Value out of range.');
    expect(live?.textContent).toContain('Value out of range.');
  });

  it('resets to the initial value', async () => {
    const element = createSlider('30');
    await element.updateComplete;

    element.value = '80';
    await element.updateComplete;
    element.formResetCallback();
    await element.updateComplete;

    expect(element.value).toBe('30');
  });
});
