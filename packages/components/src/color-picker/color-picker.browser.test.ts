import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './color-picker.js';
import type { LmColorPicker } from './color-picker.js';

function createPicker(options: { value?: string; alpha?: boolean } = {}): LmColorPicker {
  const main = document.createElement('main');
  const picker = document.createElement('lm-color-picker') as LmColorPicker;
  picker.label = 'Brand color';
  picker.locale = 'en-US';
  picker.presets = ['#ff0000', '#00ff00', '#0000ff'];
  if (options.alpha) picker.alpha = true;
  if (options.value) picker.value = options.value;
  main.append(picker);
  document.body.append(main);
  return picker;
}

afterEach(() => {
  document.body.replaceChildren();
  document.body.style.overflow = '';
  document.documentElement.removeAttribute('data-lm-theme');
  resetViewport();
});

describe('lm-color-picker in the browser', () => {
  it('has no axe violations in light, dark, open and invalid states', async () => {
    const picker = createPicker({ value: '#ff0000', alpha: true });
    picker.helpText = 'Used for the primary action.';
    await picker.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await picker.updateComplete;
      await expectAxeClean();
    }

    document.documentElement.dataset.lmTheme = 'light';
    picker.click();
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await expectAxeClean();

    picker.click();
    await picker.updateComplete;
    picker.presentation = 'sheet';
    picker.click();
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await expectAxeClean();

    picker.click();
    picker.presentation = 'popover';
    picker.invalid = true;
    picker.errorMessage = 'Choose a valid color.';
    await picker.updateComplete;
    await expectAxeClean();
  });

  it('changes the color from the area with the keyboard', async () => {
    const picker = createPicker({ value: '#ff0000' });
    picker.confirmation = 'never';
    await picker.updateComplete;

    const onChange = vi.fn();
    picker.addEventListener('lm-change', onChange);
    picker.focus();
    await userEvent.keyboard('{Enter}');
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    const area = picker.shadowRoot?.querySelector<HTMLElement>('.area');
    expect(picker.shadowRoot?.activeElement).toBe(area);

    await userEvent.keyboard('{ArrowDown}');
    await picker.updateComplete;

    expect(picker.value).not.toBe('#ff0000');
    expect(onChange).toHaveBeenCalled();
  });

  it('sets alpha with the slider', async () => {
    const picker = createPicker({ value: '#ff0000ff', alpha: true });
    picker.confirmation = 'never';
    await picker.updateComplete;

    picker.click();
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    const alpha = picker.shadowRoot?.querySelector<HTMLInputElement>('[part="alpha"]');
    if (!alpha) throw new Error('Missing alpha slider');
    alpha.value = '50';
    alpha.dispatchEvent(new Event('input', { bubbles: true }));
    await picker.updateComplete;

    expect(picker.value).toBe('#ff000080');
  });

  it('closes the popover when focus leaves the picker', async () => {
    const picker = createPicker({ value: '#ff0000' });
    const outside = document.createElement('button');
    outside.textContent = 'Outside';
    document.body.append(outside);
    await picker.updateComplete;

    picker.click();
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    outside.focus();
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(picker.open).toBe(false);
  });

  it('uses a modal sheet with scroll lock and a close button', async () => {
    setViewport('mobile');
    const picker = createPicker({ value: '#ff0000' });
    await picker.updateComplete;

    picker.click();
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(picker.resolvedPresentation).toBe('sheet');
    expect(document.body.style.overflow).toBe('hidden');
    expect(picker.shadowRoot?.activeElement?.getAttribute('part')).toBe('area');

    picker.shadowRoot?.querySelector<HTMLButtonElement>('.close')?.click();
    await picker.updateComplete;

    expect(picker.open).toBe(false);
    expect(document.body.style.overflow).toBe('');
  });

  it('reports required and custom validity in a form', async () => {
    const form = document.createElement('form');
    const picker = document.createElement('lm-color-picker') as LmColorPicker;
    picker.name = 'brand';
    picker.label = 'Brand color';
    picker.required = true;
    form.append(picker);
    document.body.append(form);
    await picker.updateComplete;

    expect(form.checkValidity()).toBe(false);
    expect(picker.validationMessage).toContain('Please choose a color');

    picker.value = '#123456';
    await picker.updateComplete;

    expect(form.checkValidity()).toBe(true);
    expect(new FormData(form).get('brand')).toBe('#123456');

    picker.setCustomValidity('Pick another color.');
    await picker.updateComplete;

    expect(form.checkValidity()).toBe(false);
    expect(picker.validationMessage).toBe('Pick another color.');
  });

  it('keeps the trigger height comfortable', async () => {
    const picker = createPicker();
    await picker.updateComplete;

    const trigger = picker.shadowRoot?.querySelector<HTMLElement>('.trigger');
    expect(trigger?.getBoundingClientRect().height).toBeGreaterThanOrEqual(39);
  });
});
