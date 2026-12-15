import { afterEach, describe, expect, it, vi } from 'vitest';
import axe from 'axe-core';
import { userEvent } from 'vitest/browser';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { formFieldStyles } from '@lumbre-ui/core';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './slider.js';
import type { LmSlider } from './slider.js';
import { sliderStyles } from './slider.styles.js';

function createSlider(initialValue?: string): LmSlider {
  const main = document.createElement('main');
  const slider = document.createElement('lm-slider') as LmSlider;
  slider.label = 'Volume';
  if (initialValue !== undefined) slider.setAttribute('value', initialValue);
  main.append(slider);
  document.body.append(main);
  return slider;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-slider in the browser', () => {
  it('has no axe violations in light, dark and invalid states', async () => {
    const slider = createSlider('40');
    slider.helpText = 'Applies to the current output.';
    await slider.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await slider.updateComplete;

      const results = await axe.run(document.body);
      expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
    }

    slider.setCustomValidity('Value out of range.');
    await slider.updateComplete;

    const invalidResults = await axe.run(document.body);
    expect(invalidResults.violations, JSON.stringify(invalidResults.violations, null, 2)).toEqual(
      [],
    );
  });

  it('changes with the keyboard and emits events', async () => {
    const slider = createSlider('40');
    await slider.updateComplete;

    const onChange = vi.fn();
    slider.addEventListener('lm-change', onChange);

    slider.focus();
    await userEvent.keyboard('{ArrowRight}');
    await slider.updateComplete;

    expect(slider.value).toBe('41');
    expect((onChange.mock.lastCall?.[0] as CustomEvent).detail).toEqual({
      value: '41',
      valueAsNumber: 41,
    });
  });

  it('moves by level increments with the keyboard', async () => {
    const slider = createSlider('40');
    slider.min = '0';
    slider.max = '100';
    slider.levels = 10;
    await slider.updateComplete;

    slider.focus();
    await userEvent.keyboard('{ArrowRight}');
    await slider.updateComplete;

    expect(slider.value).toBe('50');
  });

  it('snaps keyboard adjustments to sticky points', async () => {
    const slider = createSlider('30');
    slider.min = '0';
    slider.max = '100';
    slider.step = '10';
    slider.setAttribute('sticky-points', '45:6');
    await slider.updateComplete;

    slider.focus();
    await userEvent.keyboard('{ArrowRight}');
    await slider.updateComplete;

    expect(slider.value).toBe('45');
  });

  it('participates in form submission and reset', async () => {
    const form = document.createElement('form');
    const slider = createSlider('40');
    slider.name = 'volume';
    form.append(slider);
    document.body.append(form);
    await slider.updateComplete;

    expect(new FormData(form).get('volume')).toBe('40');

    const input = slider.shadowRoot?.querySelector('input') as HTMLInputElement;
    input.value = '70';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await slider.updateComplete;
    expect(new FormData(form).get('volume')).toBe('70');

    form.reset();
    await slider.updateComplete;
    expect(slider.value).toBe('40');
    expect(new FormData(form).get('volume')).toBe('40');
  });

  it('follows the disabled state of an ancestor fieldset', async () => {
    const form = document.createElement('form');
    const fieldset = document.createElement('fieldset');
    const slider = createSlider('40');
    fieldset.append(slider);
    form.append(fieldset);
    document.body.append(form);
    await slider.updateComplete;

    const input = slider.shadowRoot?.querySelector('input') as HTMLInputElement;
    expect(input.disabled).toBe(false);

    fieldset.disabled = true;
    await slider.updateComplete;
    expect(input.disabled).toBe(true);

    fieldset.disabled = false;
    await slider.updateComplete;
    expect(input.disabled).toBe(false);
  });

  it('normalizes the value to the range and step', async () => {
    const form = document.createElement('form');
    const slider = document.createElement('lm-slider') as LmSlider;
    slider.label = 'Volume';
    slider.name = 'volume';
    slider.setAttribute('value', '120');
    slider.setAttribute('max', '100');
    form.append(slider);
    document.body.append(form);
    await slider.updateComplete;

    expect(slider.value).toBe('100');
    expect(new FormData(form).get('volume')).toBe('100');

    slider.step = '10';
    slider.max = '200';
    slider.value = '37';
    await slider.updateComplete;

    expect(slider.value).toBe('40');
    expect(new FormData(form).get('volume')).toBe('40');
  });

  it('keeps fractional steps and step="any"', async () => {
    const slider = document.createElement('lm-slider') as LmSlider;
    slider.label = 'Opacity';
    slider.setAttribute('min', '0');
    slider.setAttribute('max', '1');
    slider.setAttribute('step', '0.1');
    slider.setAttribute('value', '0.3');
    document.body.append(slider);
    await slider.updateComplete;

    const input = slider.shadowRoot?.querySelector('input') as HTMLInputElement;
    expect(input.value).toBe('0.3');
    expect(slider.value).toBe('0.3');

    slider.max = '10';
    slider.step = 'any';
    slider.value = '3.7';
    await slider.updateComplete;

    expect(slider.value).toBe('3.7');
    expect(input.value).toBe('3.7');
  });

  it('falls back to defaults when numeric attributes are removed or empty', async () => {
    const slider = createSlider('7');
    slider.max = '10';
    await slider.updateComplete;
    expect(slider.value).toBe('7');

    slider.max = '';
    await slider.updateComplete;

    expect(slider.value).toBe('7');
    expect(slider.shadowRoot?.querySelector<HTMLInputElement>('input')?.value).toBe('7');

    slider.step = '0.1';
    slider.value = '3.7';
    await slider.updateComplete;
    expect(slider.value).toBe('3.7');

    slider.step = '';
    await slider.updateComplete;

    expect(slider.value).toBe('4');

    slider.value = '';
    await slider.updateComplete;

    expect(slider.value).toBe('50');
    expect(slider.shadowRoot?.querySelector<HTMLInputElement>('input')?.value).toBe('50');
  });

  it('does not emit Lit change-in-update warnings when normalizing', async () => {
    const slider = createSlider('40');
    await slider.updateComplete;

    const warn = vi.spyOn(console, 'warn');
    slider.value = '120';
    await slider.updateComplete;

    expect(slider.value).toBe('100');
    expect(warn.mock.calls.flat().join(' ')).not.toContain('scheduled an update');
    warn.mockRestore();
  });

  it('defines forced-colors system colors', async () => {
    const slider = createSlider('40');
    await slider.updateComplete;

    // WebKit drops unsupported declarations from the CSSOM, so assert against
    // the authored styles rather than the serialized adopted stylesheet.
    const styles = sliderStyles.cssText;

    expect(styles).toContain('forced-color-adjust: none');
    expect(styles).toContain('ButtonText');
    expect(styles).toContain('Highlight');
  });

  it('mirrors the progress fill in RTL', async () => {
    document.documentElement.dir = 'rtl';
    const slider = createSlider('25');
    await slider.updateComplete;

    const styles = Array.from(slider.shadowRoot?.adoptedStyleSheets ?? [])
      .flatMap((sheet) => Array.from(sheet.cssRules))
      .map((rule) => rule.cssText)
      .join('\n');

    expect(slider.matches(':dir(rtl)')).toBe(true);
    expect(styles).toContain(':dir(rtl)');
    expect(styles).toContain('to left');
  });

  it('scales the label with the size axis', async () => {
    const slider = createSlider('25');
    slider.size = 'sm';
    await slider.updateComplete;

    const label = slider.shadowRoot?.querySelector('.label') as HTMLElement;
    const small = parseFloat(getComputedStyle(label).fontSize);

    slider.size = 'lg';
    await slider.updateComplete;

    const large = parseFloat(getComputedStyle(label).fontSize);
    expect(large).toBeGreaterThan(small);
  });

  it('updates the progress variable', async () => {
    const slider = createSlider('25');
    await slider.updateComplete;

    const input = slider.shadowRoot?.querySelector('input') as HTMLInputElement;
    expect(input.style.getPropertyValue('--lm-slider-progress').trim()).toBe('25%');
  });

  it('supports localized errors, mobile widths and forced-colors CSS', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    setViewport('mobile');
    const slider = createSlider('25');
    slider.showValue = true;
    await slider.updateComplete;

    expect(slider.getBoundingClientRect().width).toBeGreaterThan(200);
    expect(slider.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    slider.invalid = true;
    slider.reportValidity();
    await slider.updateComplete;
    expect(slider.shadowRoot?.querySelector('.help.error')?.textContent).toContain(
      'Valor no válido',
    );

    const styles = `${formFieldStyles.cssText}\n${sliderStyles.cssText}`;
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('ButtonText');
    expect(styles).toContain('Mark');
    expect(styles).toContain('Highlight');
    expect(sliderStyles.cssText).not.toContain('animation:');
    expect(sliderStyles.cssText).not.toContain('transition:');
    await configureLumbreLocalization({ locale: 'en' });
  });
});
