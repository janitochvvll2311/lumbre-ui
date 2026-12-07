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

  it('derives fixed increments from levels', async () => {
    const element = createSlider('37');
    element.min = '0';
    element.max = '100';
    element.levels = 10;
    await element.updateComplete;

    const input = element.shadowRoot?.querySelector('input') as HTMLInputElement;
    expect(element.value).toBe('40');
    expect(input.step).toBe('10');

    element.valueAsNumber = 84;
    await element.updateComplete;
    expect(element.value).toBe('80');
  });

  it('parses sticky points from the attribute', async () => {
    const element = createSlider();
    element.setAttribute('sticky-points', '0:2, 25, 50:5');

    expect(element.stickyPoints).toEqual([
      { value: 0, threshold: 2 },
      25,
      { value: 50, threshold: 5 },
    ]);

    element.setAttribute('sticky-points', 'foo, 10, 20:bar, 30:-4');
    expect(element.stickyPoints).toEqual([10, 20, { value: 30, threshold: 0 }]);
  });

  it('snaps user input to sticky points off the step grid', async () => {
    const element = createSlider('40');
    element.min = '0';
    element.max = '100';
    element.step = '10';
    element.setAttribute('sticky-points', '0:2, 45:6, 100:3');
    await element.updateComplete;

    const input = element.shadowRoot?.querySelector('input') as HTMLInputElement;
    const onInput = vi.fn();
    element.addEventListener('lm-input', onInput);

    input.value = '50';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await element.updateComplete;

    expect(element.value).toBe('45');
    expect(input.value).toBe('45');
    expect((onInput.mock.lastCall?.[0] as CustomEvent).detail).toEqual({
      value: '45',
      valueAsNumber: 45,
    });

    input.value = '70';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await element.updateComplete;

    expect(element.value).toBe('70');
  });

  it('keeps an explicit sticky value when it is off the step grid', async () => {
    const element = createSlider();
    element.min = '0';
    element.max = '100';
    element.step = '10';
    element.setAttribute('sticky-points', '45:6');
    element.value = '45';
    await element.updateComplete;

    expect(element.value).toBe('45');
  });

  it('keeps continuous values between sticky points', async () => {
    const element = createSlider('37');
    element.min = '0';
    element.max = '100';
    element.step = 'any';
    element.setAttribute('sticky-points', '0:2, 50:4, 100:2');
    await element.updateComplete;

    expect(element.value).toBe('37');

    const input = element.shadowRoot?.querySelector('input') as HTMLInputElement;
    input.value = '44.5';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await element.updateComplete;

    expect(element.value).toBe('44.5');

    input.value = '48';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await element.updateComplete;

    expect(element.value).toBe('50');
  });

  it('uses per-point thresholds and the default sticky threshold', async () => {
    const element = createSlider('17');
    element.min = '0';
    element.max = '100';
    element.step = '1';
    element.setAttribute('sticky-points', '10, 20:15');
    element.setAttribute('sticky-threshold', '1');
    await element.updateComplete;

    expect(element.value).toBe('20');

    element.value = '9';
    await element.updateComplete;
    expect(element.value).toBe('10');
  });
});
