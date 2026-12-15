import { afterEach, describe, expect, it, vi } from 'vitest';
import axe from 'axe-core';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { userEvent } from 'vitest/browser';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './checkbox.js';
import type { LmCheckbox } from './checkbox.js';
import { checkboxStyles } from './checkbox.styles.js';

function createCheckbox(): LmCheckbox {
  const main = document.createElement('main');
  const checkbox = document.createElement('lm-checkbox') as LmCheckbox;
  checkbox.label = 'Subscribe';
  main.append(checkbox);
  document.body.append(main);
  return checkbox;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
});

describe('lm-checkbox in the browser', () => {
  it('has no axe violations in light, dark and invalid states', async () => {
    const checkbox = createCheckbox();
    checkbox.helpText = 'One email per week.';
    await checkbox.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await checkbox.updateComplete;

      const results = await axe.run(document.body);
      expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
    }

    checkbox.setCustomValidity('Accept the terms to continue.');
    await checkbox.updateComplete;

    const invalidResults = await axe.run(document.body);
    expect(invalidResults.violations, JSON.stringify(invalidResults.violations, null, 2)).toEqual(
      [],
    );
  });

  it('toggles with the keyboard and emits lm-change', async () => {
    const checkbox = createCheckbox();
    await checkbox.updateComplete;

    const onChange = vi.fn();
    checkbox.addEventListener('lm-change', onChange);

    checkbox.focus();
    await userEvent.keyboard(' ');

    const native = checkbox.shadowRoot?.querySelector('input');
    expect(document.activeElement).toBe(checkbox);
    expect(native?.checked).toBe(true);
    expect(checkbox.checked).toBe(true);
    expect((onChange.mock.lastCall?.[0] as CustomEvent).detail).toEqual({
      checked: true,
      value: 'on',
    });
  });

  it('submits only when checked and restores the default on reset', async () => {
    const form = document.createElement('form');
    const checkbox = document.createElement('lm-checkbox') as LmCheckbox;
    checkbox.label = 'Subscribe';
    checkbox.name = 'newsletter';
    checkbox.value = 'yes';
    checkbox.setAttribute('checked', '');
    form.append(checkbox);
    document.body.append(form);
    await checkbox.updateComplete;

    expect(checkbox.checked).toBe(true);
    expect(new FormData(form).get('newsletter')).toBe('yes');

    checkbox.click();
    await checkbox.updateComplete;
    expect(checkbox.checked).toBe(false);
    expect(new FormData(form).get('newsletter')).toBeNull();

    form.reset();
    await checkbox.updateComplete;
    expect(checkbox.checked).toBe(true);
    expect(new FormData(form).get('newsletter')).toBe('yes');
  });

  it('blocks submission when required and clears the error once checked', async () => {
    const form = document.createElement('form');
    const checkbox = document.createElement('lm-checkbox') as LmCheckbox;
    checkbox.label = 'Accept terms';
    checkbox.name = 'terms';
    checkbox.required = true;
    form.append(checkbox);
    document.body.append(form);
    await checkbox.updateComplete;

    const onSubmit = vi.fn((event: Event) => event.preventDefault());
    form.addEventListener('submit', onSubmit);

    expect(checkbox.shadowRoot?.querySelector('.help.error')).toBeNull();

    form.requestSubmit();
    await checkbox.updateComplete;

    const native = checkbox.shadowRoot?.querySelector('input');
    expect(onSubmit).not.toHaveBeenCalled();
    expect(native?.getAttribute('aria-invalid')).toBe('true');
    expect(checkbox.shadowRoot?.querySelector('.help.error')).not.toBeNull();

    checkbox.focus();
    await userEvent.keyboard(' ');
    await checkbox.updateComplete;

    expect(form.checkValidity()).toBe(true);
    expect(checkbox.shadowRoot?.querySelector('.help.error')).toBeNull();

    form.requestSubmit();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('renders indeterminate and clears it on activation', async () => {
    const checkbox = createCheckbox();
    checkbox.indeterminate = true;
    await checkbox.updateComplete;

    const native = checkbox.shadowRoot?.querySelector('input') as HTMLInputElement;

    expect(native.indeterminate).toBe(true);
    expect(checkbox.hasAttribute('indeterminate')).toBe(true);

    native.click();
    await checkbox.updateComplete;

    expect(checkbox.checked).toBe(true);
    expect(checkbox.indeterminate).toBe(false);
    expect(checkbox.hasAttribute('indeterminate')).toBe(false);

    checkbox.indeterminate = true;
    await checkbox.updateComplete;
    expect(checkbox.hasAttribute('indeterminate')).toBe(true);

    checkbox.indeterminate = false;
    await checkbox.updateComplete;
    expect(checkbox.hasAttribute('indeterminate')).toBe(false);
  });

  it('scales the check glyph with the size axis', async () => {
    const checkbox = createCheckbox();
    checkbox.checked = true;
    await checkbox.updateComplete;

    const native = checkbox.shadowRoot?.querySelector('input') as HTMLInputElement;
    const widths: number[] = [];

    for (const size of ['sm', 'md', 'lg'] as const) {
      checkbox.size = size;
      await checkbox.updateComplete;
      widths.push(parseFloat(getComputedStyle(native, '::after').width));
    }

    expect(widths[0]!).toBeGreaterThan(0);
    expect(widths[0]!).toBeLessThan(widths[1]!);
    expect(widths[1]!).toBeLessThan(widths[2]!);
  });

  it('follows the disabled state of an ancestor fieldset', async () => {
    const form = document.createElement('form');
    const fieldset = document.createElement('fieldset');
    const checkbox = document.createElement('lm-checkbox') as LmCheckbox;
    checkbox.label = 'Subscribe';
    fieldset.append(checkbox);
    form.append(fieldset);
    document.body.append(form);
    await checkbox.updateComplete;

    const native = checkbox.shadowRoot?.querySelector('input') as HTMLInputElement;
    const label = checkbox.shadowRoot?.querySelector('.label') as HTMLElement;
    expect(native.disabled).toBe(false);
    expect(getComputedStyle(label).fontWeight).toBe('400');

    fieldset.disabled = true;
    await checkbox.updateComplete;
    expect(native.disabled).toBe(true);
    expect(getComputedStyle(label).cursor).toBe('not-allowed');
    expect(getComputedStyle(label).opacity).toBe('0.55');

    fieldset.disabled = false;
    await checkbox.updateComplete;
    expect(native.disabled).toBe(false);
  });

  it('does not mark a checked control invalid when its payload value is empty', async () => {
    const checkbox = createCheckbox();
    checkbox.required = true;
    checkbox.value = '';
    checkbox.checked = true;
    checkbox.markTouched();
    await checkbox.updateComplete;

    expect(checkbox.shadowRoot?.querySelector('.help.error')).toBeNull();
    expect(checkbox.shadowRoot?.querySelector('input')?.getAttribute('aria-invalid')).toBeNull();
  });

  it('preserves the large inline gap', async () => {
    const checkbox = createCheckbox();
    checkbox.size = 'lg';
    await checkbox.updateComplete;

    const control = checkbox.shadowRoot?.querySelector('.control') as HTMLElement;
    expect(getComputedStyle(control).columnGap).toBe('12px');
  });

  it('wires help text supplied through a slot', async () => {
    const checkbox = createCheckbox();
    const help = document.createElement('span');
    help.setAttribute('slot', 'help-text');
    help.textContent = 'One email per week.';
    checkbox.append(help);

    await new Promise((resolve) => setTimeout(resolve, 0));
    await checkbox.updateComplete;

    const native = checkbox.shadowRoot?.querySelector('input');
    const helpRegion = checkbox.shadowRoot?.querySelector('.help');
    const helpSlot = helpRegion?.querySelector<HTMLSlotElement>('slot');

    expect(helpSlot?.assignedElements()[0]?.textContent).toBe('One email per week.');
    expect(native?.getAttribute('aria-describedby')).toBe(helpRegion?.id);
  });

  it('validates without revealing the error', async () => {
    const checkbox = createCheckbox();
    checkbox.required = true;
    await checkbox.updateComplete;

    expect(checkbox.checkValidity()).toBe(false);
    await checkbox.updateComplete;

    expect(checkbox.shadowRoot?.querySelector('.help.error')).toBeNull();
    expect(checkbox.shadowRoot?.querySelector('input')?.getAttribute('aria-invalid')).toBeNull();
  });

  it('supports RTL, forced colors, reduced motion and localized errors', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    const checkbox = createCheckbox();
    checkbox.required = true;
    checkbox.size = 'lg';
    await checkbox.updateComplete;

    checkbox.reportValidity();
    await checkbox.updateComplete;

    const native = checkbox.shadowRoot?.querySelector('input') as HTMLInputElement;
    expect(checkbox.matches(':dir(rtl)')).toBe(true);
    expect(native.required).toBe(true);
    expect(native.getAttribute('aria-invalid')).toBe('true');
    expect(checkbox.shadowRoot?.querySelector('.help.error')?.textContent).toContain(
      'Marca esta casilla.',
    );

    const styles = checkboxStyles.cssText;
    expect(styles).toContain('prefers-reduced-motion: reduce');
    expect(styles).toContain('transition: none');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('HighlightText');
    expect(styles).toContain('Mark');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
