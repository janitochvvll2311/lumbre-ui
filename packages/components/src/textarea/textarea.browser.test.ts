import { afterEach, describe, expect, it, vi } from 'vitest';
import axe from 'axe-core';
import { userEvent } from 'vitest/browser';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './textarea.js';
import type { LmTextarea } from './textarea.js';
import { textareaStyles } from './textarea.styles.js';
import { resetViewport, setViewport } from '@test-utils/viewport';

function createTextarea(): LmTextarea {
  const main = document.createElement('main');
  const textarea = document.createElement('lm-textarea') as LmTextarea;
  textarea.label = 'Notes';
  main.append(textarea);
  document.body.append(main);
  return textarea;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-textarea in the browser', () => {
  it('has no axe violations in light, dark and invalid states', async () => {
    const textarea = createTextarea();
    textarea.helpText = 'Markdown is supported.';
    await textarea.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await textarea.updateComplete;

      const results = await axe.run(document.body);
      expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
    }

    textarea.setCustomValidity('Add at least one line.');
    await textarea.updateComplete;

    const invalidResults = await axe.run(document.body);
    expect(invalidResults.violations, JSON.stringify(invalidResults.violations, null, 2)).toEqual(
      [],
    );
  });

  it('accepts keyboard input and emits lm-input', async () => {
    const textarea = createTextarea();
    await textarea.updateComplete;

    const onInput = vi.fn();
    textarea.addEventListener('lm-input', onInput);

    textarea.focus();
    await userEvent.keyboard('First line');

    const native = textarea.shadowRoot?.querySelector('textarea');
    expect(document.activeElement).toBe(textarea);
    expect(native?.value).toBe('First line');
    expect(textarea.value).toBe('First line');
    expect((onInput.mock.lastCall?.[0] as CustomEvent).detail).toEqual({
      value: 'First line',
    });
  });

  it('does not use slotted label or help text as the value', async () => {
    const form = document.createElement('form');
    const textarea = document.createElement('lm-textarea') as LmTextarea;
    textarea.name = 'notes';
    textarea.innerHTML =
      '<span slot="label">Notes</span><span slot="help-text">Markdown supported.</span>';
    form.append(textarea);
    document.body.append(form);
    await textarea.updateComplete;

    const labelSlot = textarea.shadowRoot?.querySelector<HTMLSlotElement>('label slot');

    expect(labelSlot?.assignedElements()[0]?.textContent).toBe('Notes');
    expect(textarea.value).toBe('');
    expect(textarea.shadowRoot?.querySelector('textarea')?.value).toBe('');
    expect(new FormData(form).get('notes')).toBe('');
  });

  it('participates in form submission and reset', async () => {
    const form = document.createElement('form');
    const textarea = document.createElement('lm-textarea') as LmTextarea;
    textarea.label = 'Notes';
    textarea.name = 'notes';
    textarea.setAttribute('value', 'Initial note');
    form.append(textarea);
    document.body.append(form);
    await textarea.updateComplete;

    expect(textarea.value).toBe('Initial note');
    expect(new FormData(form).get('notes')).toBe('Initial note');

    textarea.value = 'Changed note';
    await textarea.updateComplete;
    expect(new FormData(form).get('notes')).toBe('Changed note');

    form.reset();
    await textarea.updateComplete;
    expect(textarea.value).toBe('Initial note');
    expect(new FormData(form).get('notes')).toBe('Initial note');
  });

  it('shows the error when a real form submit is blocked', async () => {
    const form = document.createElement('form');
    const textarea = document.createElement('lm-textarea') as LmTextarea;
    textarea.label = 'Notes';
    textarea.name = 'notes';
    textarea.required = true;
    form.append(textarea);
    document.body.append(form);
    await textarea.updateComplete;

    const onSubmit = vi.fn((event: Event) => event.preventDefault());
    form.addEventListener('submit', onSubmit);

    expect(textarea.shadowRoot?.querySelector('.help.error')).toBeNull();

    form.requestSubmit();
    await textarea.updateComplete;

    const native = textarea.shadowRoot?.querySelector('textarea');
    expect(onSubmit).not.toHaveBeenCalled();
    expect(native?.getAttribute('aria-invalid')).toBe('true');
    expect(textarea.shadowRoot?.querySelector('.help.error')).not.toBeNull();

    textarea.focus();
    await userEvent.keyboard('A note');
    await textarea.updateComplete;

    expect(form.checkValidity()).toBe(true);
    expect(textarea.shadowRoot?.querySelector('.help.error')).toBeNull();

    form.requestSubmit();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('validates immediately without revealing the error', async () => {
    const textarea = createTextarea();
    await textarea.updateComplete;

    textarea.required = true;
    textarea.value = '';

    expect(textarea.checkValidity()).toBe(false);
    await textarea.updateComplete;

    expect(textarea.shadowRoot?.querySelector('.help.error')).toBeNull();
    expect(textarea.shadowRoot?.querySelector('textarea')?.getAttribute('aria-invalid')).toBeNull();

    textarea.value = 'A note';
    expect(textarea.checkValidity()).toBe(true);

    textarea.value = '';
    expect(textarea.checkValidity()).toBe(false);
    await textarea.updateComplete;

    textarea.reportValidity();
    await textarea.updateComplete;
    expect(textarea.shadowRoot?.querySelector('.help.error')).not.toBeNull();
  });

  it('localizes the required message', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    const textarea = createTextarea();
    textarea.required = true;
    await textarea.updateComplete;

    textarea.reportValidity();
    await textarea.updateComplete;
    expect(textarea.shadowRoot?.querySelector('.help.error')?.textContent).toContain(
      'Completa este campo.',
    );

    await configureLumbreLocalization({ locale: 'en' });
  });

  it('supports RTL layout, responsive widths, states and accessibility CSS', async () => {
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const textarea = createTextarea();
    textarea.helpText = 'Markdown supported.';
    await textarea.updateComplete;

    const native = textarea.shadowRoot?.querySelector('textarea') as HTMLTextAreaElement;
    textarea.disabled = true;
    textarea.invalid = true;
    textarea.errorMessage = 'Add a note.';
    await textarea.updateComplete;

    expect(textarea.matches(':dir(rtl)')).toBe(true);
    expect(native.disabled).toBe(true);
    expect(textarea.getBoundingClientRect().width).toBeGreaterThan(200);
    expect(textarea.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);
    expect(native.getAttribute('aria-invalid')).toBe('true');
    expect(textarea.shadowRoot?.querySelector('.help.error')?.textContent).toBe('Add a note.');

    textarea.disabled = false;
    textarea.readonly = true;
    await textarea.updateComplete;
    expect(native.readOnly).toBe(true);

    const styles = textareaStyles.cssText;
    expect(styles).toContain('prefers-reduced-motion: reduce');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('ButtonText');
    expect(styles).toContain('Mark');
    expect(styles).toContain('padding');
  });
});
