import { afterEach, describe, expect, it, vi } from 'vitest';
import axe from 'axe-core';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import { userEvent } from 'vitest/browser';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './radio-group.js';
import type { LmRadio } from '../radio/radio.js';
import type { LmRadioGroup } from './radio-group.js';
import { radioGroupStyles } from './radio-group.styles.js';
import { radioStyles } from '../radio/radio.styles.js';

function createGroup(options = { disabledTeam: false }): LmRadioGroup {
  const main = document.createElement('main');
  const group = document.createElement('lm-radio-group') as LmRadioGroup;
  group.label = 'Plan';
  group.innerHTML = `
    <lm-radio value="free">Free</lm-radio>
    <lm-radio value="pro">Pro</lm-radio>
    <lm-radio value="team" ${options.disabledTeam ? 'disabled' : ''}>Team</lm-radio>
  `;
  main.append(group);
  document.body.append(main);
  return group;
}

function radio(group: LmRadioGroup, value: string): LmRadio {
  return group.querySelector(`lm-radio[value="${value}"]`) as LmRadio;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-radio-group in the browser', () => {
  it('has no axe violations in light, dark and invalid states', async () => {
    const group = createGroup();
    group.helpText = 'You can change this later.';
    await group.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await group.updateComplete;

      const results = await axe.run(document.body);
      expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
    }

    group.setCustomValidity('Select a plan to continue.');
    await group.updateComplete;

    const invalidResults = await axe.run(document.body);
    expect(invalidResults.violations, JSON.stringify(invalidResults.violations, null, 2)).toEqual(
      [],
    );
  });

  it('moves through the options with arrow keys and selects them', async () => {
    const group = createGroup();
    group.value = 'free';
    await group.updateComplete;

    const onChange = vi.fn();
    group.addEventListener('lm-change', onChange);

    group.focus();
    await userEvent.keyboard('{ArrowDown}');

    expect(group.value).toBe('pro');
    expect(radio(group, 'pro').checked).toBe(true);
    expect(radio(group, 'free').checked).toBe(false);
    expect((onChange.mock.lastCall?.[0] as CustomEvent).detail).toEqual({ value: 'pro' });

    await userEvent.keyboard('{Home}');
    expect(group.value).toBe('free');
  });

  it('skips disabled options with the keyboard', async () => {
    const group = createGroup({ disabledTeam: true });
    group.value = 'pro';
    await group.updateComplete;

    group.focus();
    await userEvent.keyboard('{ArrowDown}');

    expect(group.value).toBe('free');
  });

  it('participates in form submission and reset', async () => {
    const form = document.createElement('form');
    const group = document.createElement('lm-radio-group') as LmRadioGroup;
    group.label = 'Plan';
    group.name = 'plan';
    group.setAttribute('value', 'free');
    group.innerHTML = `
      <lm-radio value="free">Free</lm-radio>
      <lm-radio value="pro">Pro</lm-radio>
    `;
    form.append(group);
    document.body.append(form);
    await group.updateComplete;

    expect(new FormData(form).get('plan')).toBe('free');

    radio(group, 'pro').click();
    await group.updateComplete;
    expect(group.value).toBe('pro');
    expect(new FormData(form).get('plan')).toBe('pro');

    form.reset();
    await group.updateComplete;
    expect(group.value).toBe('free');
    expect(new FormData(form).get('plan')).toBe('free');
  });

  it('draws a non-zero dot and toggles with real pointer clicks', async () => {
    const group = createGroup();
    group.value = 'free';
    await group.updateComplete;

    const selected = radio(group, 'free');
    const dot = selected.shadowRoot?.querySelector('.dot') as HTMLElement;
    const dotRect = dot.getBoundingClientRect();

    expect(dotRect.width).toBeGreaterThan(2);
    expect(dotRect.height).toBeGreaterThan(2);

    await userEvent.click(selected);
    await group.updateComplete;

    expect(group.value).toBe('');
    expect(selected.checked).toBe(false);
    expect(selected.shadowRoot?.querySelector<HTMLInputElement>('input')?.checked).toBe(false);

    await userEvent.click(radio(group, 'pro'));
    await group.updateComplete;

    expect(group.value).toBe('pro');
    expect(radio(group, 'pro').checked).toBe(true);
    expect(radio(group, 'pro').shadowRoot?.querySelector<HTMLInputElement>('input')?.checked).toBe(
      true,
    );
  });

  it('shows the required error after deselecting', async () => {
    const group = createGroup();
    group.required = true;
    group.value = 'free';
    await group.updateComplete;

    await userEvent.click(radio(group, 'free'));
    await group.updateComplete;

    const fieldset = group.shadowRoot?.querySelector('fieldset');
    const error = group.shadowRoot?.querySelector('.help.error');

    expect(group.value).toBe('');
    expect(fieldset?.getAttribute('aria-invalid')).toBe('true');
    expect(error).not.toBeNull();
    expect(error?.textContent).toContain('Please select an option');
  });

  it('marks radios invalid and uses the danger focus ring', async () => {
    const group = createGroup();
    group.required = true;
    await group.updateComplete;

    group.reportValidity();
    await group.updateComplete;

    const option = radio(group, 'free');
    expect(option.hasAttribute('invalid')).toBe(true);

    const before = document.createElement('button');
    before.textContent = 'Before';
    group.parentElement?.prepend(before);
    before.focus();
    await userEvent.keyboard('{Tab}');
    await option.updateComplete;

    const box = option.shadowRoot?.querySelector('.box') as HTMLElement;
    expect(getComputedStyle(box).outlineColor).toBe('rgb(180, 35, 51)');
  });

  it('keeps working after deselecting and reselecting', async () => {
    const group = createGroup();
    group.value = 'free';
    await group.updateComplete;

    const free = radio(group, 'free');
    const freeInput = free.shadowRoot?.querySelector('input') as HTMLInputElement;

    await userEvent.click(free);
    await group.updateComplete;
    expect(group.value).toBe('');
    expect(freeInput.checked).toBe(false);

    await userEvent.click(free);
    await group.updateComplete;
    expect(group.value).toBe('free');
    expect(free.checked).toBe(true);
    expect(freeInput.checked).toBe(true);

    await userEvent.click(free);
    await group.updateComplete;
    expect(group.value).toBe('');
    expect(freeInput.checked).toBe(false);

    group.focus();
    await userEvent.keyboard('{ArrowDown}');
    await group.updateComplete;

    expect(group.value).toBe('pro');
  });

  it('deselects the active option when clicked again', async () => {
    const form = document.createElement('form');
    const group = document.createElement('lm-radio-group') as LmRadioGroup;
    group.label = 'Plan';
    group.name = 'plan';
    group.setAttribute('value', 'free');
    group.innerHTML = `
      <lm-radio value="free">Free</lm-radio>
      <lm-radio value="pro">Pro</lm-radio>
    `;
    form.append(group);
    document.body.append(form);
    await group.updateComplete;

    expect(new FormData(form).get('plan')).toBe('free');

    radio(group, 'free').click();
    await group.updateComplete;

    expect(group.value).toBe('');
    expect(new FormData(form).get('plan')).toBeNull();
  });

  it('draws the inner dot for the selected option', async () => {
    const group = createGroup();
    group.value = 'free';
    await group.updateComplete;

    const selected = radio(group, 'free');
    const unselected = radio(group, 'pro');
    const selectedDot = selected.shadowRoot?.querySelector('.dot');
    const unselectedDot = unselected.shadowRoot?.querySelector('.dot');
    const box = selected.shadowRoot?.querySelector('.box');

    expect(box?.getBoundingClientRect().width).toBeGreaterThan(0);
    expect(getComputedStyle(selectedDot as Element).opacity).toBe('1');
    expect(getComputedStyle(unselectedDot as Element).opacity).toBe('0');
  });

  it('blocks submission when required and clears the error after selecting', async () => {
    const form = document.createElement('form');
    const group = document.createElement('lm-radio-group') as LmRadioGroup;
    group.label = 'Plan';
    group.name = 'plan';
    group.required = true;
    group.innerHTML = `
      <lm-radio value="free">Free</lm-radio>
      <lm-radio value="pro">Pro</lm-radio>
    `;
    form.append(group);
    document.body.append(form);
    await group.updateComplete;

    const onSubmit = vi.fn((event: Event) => event.preventDefault());
    form.addEventListener('submit', onSubmit);

    expect(group.shadowRoot?.querySelector('.help.error')).toBeNull();

    form.requestSubmit();
    await group.updateComplete;

    const fieldset = group.shadowRoot?.querySelector('fieldset');
    expect(onSubmit).not.toHaveBeenCalled();
    expect(fieldset?.getAttribute('aria-invalid')).toBe('true');
    expect(group.shadowRoot?.querySelector('.help.error')).not.toBeNull();

    radio(group, 'pro').click();
    await group.updateComplete;

    expect(form.checkValidity()).toBe(true);
    expect(group.shadowRoot?.querySelector('.help.error')).toBeNull();

    form.requestSubmit();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('follows the disabled state of an ancestor fieldset', async () => {
    const form = document.createElement('form');
    const fieldset = document.createElement('fieldset');
    const group = createGroup();
    fieldset.append(group);
    form.append(fieldset);
    document.body.append(form);
    await group.updateComplete;

    expect(radio(group, 'free').shadowRoot?.querySelector('input')?.disabled).toBe(false);

    fieldset.disabled = true;
    await group.updateComplete;
    expect(radio(group, 'free').shadowRoot?.querySelector('input')?.disabled).toBe(true);

    fieldset.disabled = false;
    await group.updateComplete;
    expect(radio(group, 'free').shadowRoot?.querySelector('input')?.disabled).toBe(false);
  });

  it('wires help text supplied through a slot', async () => {
    const group = createGroup();
    const help = document.createElement('span');
    help.setAttribute('slot', 'help-text');
    help.textContent = 'You can change this later.';
    group.append(help);

    await new Promise((resolve) => setTimeout(resolve, 0));
    await group.updateComplete;

    const fieldset = group.shadowRoot?.querySelector('fieldset');
    const helpRegion = group.shadowRoot?.querySelector('.help');
    const helpSlot = helpRegion?.querySelector<HTMLSlotElement>('slot');

    expect(helpSlot?.assignedElements()[0]?.textContent).toBe('You can change this later.');
    expect(fieldset?.getAttribute('aria-describedby')).toBe(helpRegion?.id);
  });

  it('initializes when inserted into an already connected container', async () => {
    const main = document.createElement('main');
    document.body.append(main);
    main.innerHTML = `
      <lm-radio-group label="Plan">
        <lm-radio value="free">Free</lm-radio>
        <lm-radio value="pro">Pro</lm-radio>
      </lm-radio-group>
    `;

    const group = main.querySelector('lm-radio-group') as LmRadioGroup;
    await group.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(group.radios).toHaveLength(2);
    expect(radio(group, 'free').shadowRoot?.querySelector('input')).not.toBeNull();
  });

  it('delegates blur and exposes the required state', async () => {
    const group = createGroup();
    group.required = true;
    await group.updateComplete;

    const fieldset = group.shadowRoot?.querySelector('fieldset');
    expect(fieldset?.getAttribute('role')).toBe('radiogroup');
    expect(fieldset?.getAttribute('aria-required')).toBe('true');
    expect(fieldset?.getAttribute('aria-labelledby')).toBe(
      group.shadowRoot?.querySelector('legend')?.id,
    );

    group.focus();
    expect(document.activeElement).toBe(radio(group, 'free'));

    group.blur();
    expect(document.activeElement).not.toBe(radio(group, 'free'));
  });

  it('validates without revealing the error', async () => {
    const group = createGroup();
    group.required = true;
    await group.updateComplete;

    expect(group.checkValidity()).toBe(false);
    await group.updateComplete;

    expect(group.shadowRoot?.querySelector('.help.error')).toBeNull();
    expect(group.shadowRoot?.querySelector('fieldset')?.getAttribute('aria-invalid')).toBeNull();
  });

  it('supports RTL, responsive wrapping, motion/forced-color CSS and localized errors', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const group = createGroup();
    group.orientation = 'horizontal';
    group.required = true;
    await group.updateComplete;

    group.reportValidity();
    await group.updateComplete;

    const fieldset = group.shadowRoot?.querySelector('fieldset') as HTMLElement;
    const options = group.shadowRoot?.querySelector('.options') as HTMLElement;
    expect(group.matches(':dir(rtl)')).toBe(true);
    expect(getComputedStyle(options).flexDirection).toBe('row');
    expect(group.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);
    expect(fieldset.getAttribute('aria-invalid')).toBe('true');
    expect(group.shadowRoot?.querySelector('.help.error')?.textContent).toContain(
      'Selecciona una opción.',
    );

    const styles = `${radioGroupStyles.cssText}\n${radioStyles.cssText}`;
    expect(styles).toContain('prefers-reduced-motion: reduce');
    expect(styles).toContain('transition: none');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('Mark');
    expect(styles).toContain('Highlight');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
