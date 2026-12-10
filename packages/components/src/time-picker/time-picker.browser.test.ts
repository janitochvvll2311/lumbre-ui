import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './time-picker.js';
import type { LmTimeList } from '../time-list/time-list.js';
import type { LmTimePicker } from './time-picker.js';

function createPicker(options: { value?: string } = {}): LmTimePicker {
  const main = document.createElement('main');
  const picker = document.createElement('lm-time-picker') as LmTimePicker;
  picker.label = 'Start time';
  picker.locale = 'en-US';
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

describe('lm-time-picker in the browser', () => {
  it('has no axe violations in light, dark, open and invalid states', async () => {
    const picker = createPicker({ value: '09:30' });
    picker.helpText = 'Office hours are 9 to 5.';
    await picker.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await picker.updateComplete;
      await expectAxeClean();
    }

    document.documentElement.dataset.lmTheme = 'light';
    picker.click();
    await picker.updateComplete;
    await expectAxeClean();

    picker.click();
    await picker.updateComplete;
    picker.presentation = 'sheet';
    picker.click();
    await picker.updateComplete;
    await expectAxeClean();

    picker.click();
    picker.presentation = 'popover';
    picker.invalid = true;
    picker.errorMessage = 'Choose a valid time.';
    await picker.updateComplete;
    await expectAxeClean();
  });

  it('selects a time with the keyboard and confirms', async () => {
    const picker = createPicker({ value: '09:30' });
    await picker.updateComplete;

    picker.focus();
    await userEvent.keyboard('{Enter}');
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    const list = picker.shadowRoot?.querySelector('lm-time-list') as LmTimeList;
    expect(list).not.toBeNull();

    await userEvent.keyboard('{ArrowDown}{Enter}');
    await picker.updateComplete;

    expect(picker.value).toBe('09:45');
    expect(picker.open).toBe(false);
    expect(picker.shadowRoot?.activeElement?.classList.contains('trigger')).toBe(true);
  });

  it('moves through steps with the arrow keys', async () => {
    const picker = createPicker({ value: '09:30' });
    picker.confirmation = 'never';
    await picker.updateComplete;

    picker.click();
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    await picker.updateComplete;

    expect(picker.value).toBe('10:00');
  });

  it('closes the popover when focus leaves the picker', async () => {
    const picker = createPicker({ value: '09:30' });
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
    const picker = createPicker({ value: '09:30' });
    await picker.updateComplete;

    picker.click();
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(picker.resolvedPresentation).toBe('sheet');
    expect(document.body.style.overflow).toBe('hidden');
    const list = picker.shadowRoot?.querySelector('lm-time-list') as LmTimeList;
    expect(list.shadowRoot?.activeElement?.getAttribute('role')).toBe('listbox');

    const close = picker.shadowRoot?.querySelector<HTMLButtonElement>('.close');
    close?.click();
    await picker.updateComplete;

    expect(picker.open).toBe(false);
    expect(document.body.style.overflow).toBe('');
  });

  it('reports required and range validity in a form', async () => {
    const form = document.createElement('form');
    const picker = document.createElement('lm-time-picker') as LmTimePicker;
    picker.name = 'start';
    picker.label = 'Start time';
    picker.required = true;
    form.append(picker);
    document.body.append(form);
    await picker.updateComplete;

    expect(form.checkValidity()).toBe(false);
    expect(picker.validationMessage).toContain('Please choose a time');

    picker.min = '10:00';
    picker.max = '13:30';
    picker.value = '09:30';
    await picker.updateComplete;

    expect(form.checkValidity()).toBe(false);
    expect(picker.validationMessage).toContain('on or after');

    picker.value = '14:00';
    await picker.updateComplete;

    expect(form.checkValidity()).toBe(false);
    expect(picker.validationMessage).toContain('on or before');

    picker.value = '12:00';
    await picker.updateComplete;

    expect(form.checkValidity()).toBe(true);
    expect(new FormData(form).get('start')).toBe('12:00');
  });

  it('keeps the trigger height comfortable', async () => {
    const picker = createPicker();
    await picker.updateComplete;

    const trigger = picker.shadowRoot?.querySelector<HTMLElement>('.trigger');
    expect(trigger?.getBoundingClientRect().height).toBeGreaterThanOrEqual(39);
  });
});
