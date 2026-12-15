import { afterEach, describe, expect, it, vi } from 'vitest';
import axe from 'axe-core';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { userEvent } from 'vitest/browser';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './switch.js';
import type { LmSwitch } from './switch.js';
import { switchStyles } from './switch.styles.js';

function createSwitch(): LmSwitch {
  const main = document.createElement('main');
  const element = document.createElement('lm-switch') as LmSwitch;
  element.label = 'Notifications';
  main.append(element);
  document.body.append(main);
  return element;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
});

describe('lm-switch in the browser', () => {
  it('has no axe violations in light, dark and invalid states', async () => {
    const element = createSwitch();
    element.helpText = 'You can change this later.';
    await element.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await element.updateComplete;

      const results = await axe.run(document.body);
      expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
    }

    element.setCustomValidity('Enable notifications to continue.');
    await element.updateComplete;

    const invalidResults = await axe.run(document.body);
    expect(invalidResults.violations, JSON.stringify(invalidResults.violations, null, 2)).toEqual(
      [],
    );
  });

  it('toggles with the keyboard and emits lm-change', async () => {
    const element = createSwitch();
    await element.updateComplete;

    const onChange = vi.fn();
    element.addEventListener('lm-change', onChange);

    element.focus();
    await userEvent.keyboard(' ');

    const native = element.shadowRoot?.querySelector('input');
    expect(document.activeElement).toBe(element);
    expect(native?.checked).toBe(true);
    expect(element.checked).toBe(true);
    expect((onChange.mock.lastCall?.[0] as CustomEvent).detail).toEqual({
      checked: true,
      value: 'on',
    });
  });

  it('submits only when checked and restores the default on reset', async () => {
    const form = document.createElement('form');
    const element = document.createElement('lm-switch') as LmSwitch;
    element.label = 'Notifications';
    element.name = 'notifications';
    element.value = 'enabled';
    element.setAttribute('checked', '');
    form.append(element);
    document.body.append(form);
    await element.updateComplete;

    expect(element.checked).toBe(true);
    expect(new FormData(form).get('notifications')).toBe('enabled');

    element.click();
    await element.updateComplete;
    expect(element.checked).toBe(false);
    expect(new FormData(form).get('notifications')).toBeNull();

    form.reset();
    await element.updateComplete;
    expect(element.checked).toBe(true);
    expect(new FormData(form).get('notifications')).toBe('enabled');
  });

  it('blocks submission when required and clears the error once enabled', async () => {
    const form = document.createElement('form');
    const element = document.createElement('lm-switch') as LmSwitch;
    element.label = 'Enable notifications';
    element.name = 'notifications';
    element.required = true;
    form.append(element);
    document.body.append(form);
    await element.updateComplete;

    const onSubmit = vi.fn((event: Event) => event.preventDefault());
    form.addEventListener('submit', onSubmit);

    expect(element.shadowRoot?.querySelector('.help.error')).toBeNull();

    form.requestSubmit();
    await element.updateComplete;

    const native = element.shadowRoot?.querySelector('input');
    expect(onSubmit).not.toHaveBeenCalled();
    expect(native?.getAttribute('aria-invalid')).toBe('true');
    expect(element.shadowRoot?.querySelector('.help.error')).not.toBeNull();

    element.focus();
    await userEvent.keyboard(' ');
    await element.updateComplete;

    expect(form.checkValidity()).toBe(true);
    expect(element.shadowRoot?.querySelector('.help.error')).toBeNull();

    form.requestSubmit();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('follows the disabled state of an ancestor fieldset', async () => {
    const form = document.createElement('form');
    const fieldset = document.createElement('fieldset');
    const element = document.createElement('lm-switch') as LmSwitch;
    element.label = 'Notifications';
    fieldset.append(element);
    form.append(fieldset);
    document.body.append(form);
    await element.updateComplete;

    const native = element.shadowRoot?.querySelector('input') as HTMLInputElement;
    const label = element.shadowRoot?.querySelector('.label') as HTMLElement;
    expect(native.disabled).toBe(false);
    expect(getComputedStyle(label).fontWeight).toBe('400');

    fieldset.disabled = true;
    await element.updateComplete;
    expect(native.disabled).toBe(true);
    expect(getComputedStyle(label).cursor).toBe('not-allowed');
    expect(getComputedStyle(label).opacity).toBe('0.55');

    fieldset.disabled = false;
    await element.updateComplete;
    expect(native.disabled).toBe(false);
  });

  it('does not mark an enabled switch invalid when its payload value is empty', async () => {
    const element = createSwitch();
    element.required = true;
    element.value = '';
    element.checked = true;
    element.markTouched();
    await element.updateComplete;

    expect(element.shadowRoot?.querySelector('.help.error')).toBeNull();
    expect(element.shadowRoot?.querySelector('input')?.getAttribute('aria-invalid')).toBeNull();
  });

  it('preserves the large inline gap', async () => {
    const element = createSwitch();
    element.size = 'lg';
    await element.updateComplete;

    const control = element.shadowRoot?.querySelector('.control') as HTMLElement;
    expect(getComputedStyle(control).columnGap).toBe('12px');
  });

  it('wires help text supplied through a slot', async () => {
    const element = createSwitch();
    const help = document.createElement('span');
    help.setAttribute('slot', 'help-text');
    help.textContent = 'You can change this later.';
    element.append(help);

    await new Promise((resolve) => setTimeout(resolve, 0));
    await element.updateComplete;

    const native = element.shadowRoot?.querySelector('input');
    const helpRegion = element.shadowRoot?.querySelector('.help');
    const helpSlot = helpRegion?.querySelector<HTMLSlotElement>('slot');

    expect(helpSlot?.assignedElements()[0]?.textContent).toBe('You can change this later.');
    expect(native?.getAttribute('aria-describedby')).toBe(helpRegion?.id);
  });

  it('validates without revealing the error', async () => {
    const element = createSwitch();
    element.required = true;
    await element.updateComplete;

    expect(element.checkValidity()).toBe(false);
    await element.updateComplete;

    expect(element.shadowRoot?.querySelector('.help.error')).toBeNull();
    expect(element.shadowRoot?.querySelector('input')?.getAttribute('aria-invalid')).toBeNull();
  });

  it('supports RTL, forced colors, reduced motion and localized errors', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    const element = createSwitch();
    element.required = true;
    element.size = 'lg';
    await element.updateComplete;

    element.reportValidity();
    await element.updateComplete;

    const native = element.shadowRoot?.querySelector('input') as HTMLInputElement;
    expect(element.matches(':dir(rtl)')).toBe(true);
    expect(native.getAttribute('role')).toBe('switch');
    expect(native.getAttribute('aria-invalid')).toBe('true');
    expect(element.shadowRoot?.querySelector('.help.error')?.textContent).toContain(
      'Activa este interruptor.',
    );

    const styles = switchStyles.cssText;
    expect(styles).toContain('prefers-reduced-motion: reduce');
    expect(styles).toContain('transition: none');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('HighlightText');
    expect(styles).toContain('Mark');
    expect(styles).toContain('inset-inline-start');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
