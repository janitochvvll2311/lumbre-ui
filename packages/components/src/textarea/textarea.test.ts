import { afterEach, describe, expect, it, vi } from 'vitest';
import './textarea.js';
import type { LmTextarea } from './textarea.js';

function createTextarea(): LmTextarea {
  const textarea = document.createElement('lm-textarea') as LmTextarea;
  document.body.append(textarea);
  return textarea;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-textarea', () => {
  it('renders a native textarea with a label and required marker', async () => {
    const element = createTextarea();
    element.label = 'Notes';
    element.required = true;
    await element.updateComplete;

    const label = element.shadowRoot?.querySelector('label');
    const textarea = element.shadowRoot?.querySelector('textarea');
    const required = element.shadowRoot?.querySelector('.required');

    expect(label?.textContent?.trim()).toContain('Notes');
    expect(textarea).toBeInstanceOf(HTMLTextAreaElement);
    expect(textarea?.required).toBe(true);
    expect(required?.getAttribute('aria-hidden')).toBe('true');
  });

  it('propagates size, resize, rows, lengths and states', async () => {
    const element = createTextarea();
    element.size = 'lg';
    element.resize = 'both';
    element.rows = 6;
    element.placeholder = 'Write a note';
    element.minlength = 2;
    element.maxlength = 80;
    element.disabled = true;
    element.readonly = true;
    await element.updateComplete;

    const textarea = element.shadowRoot?.querySelector('textarea');

    expect(element.getAttribute('size')).toBe('lg');
    expect(element.getAttribute('resize')).toBe('both');
    expect(Number(textarea?.rows)).toBe(6);
    expect(textarea?.placeholder).toBe('Write a note');
    expect(textarea?.minLength).toBe(2);
    expect(textarea?.maxLength).toBe(80);
    expect(textarea?.disabled).toBe(true);
    expect(textarea?.readOnly).toBe(true);
  });

  it('emits lm-input and lm-change with the current value', async () => {
    const element = createTextarea();
    element.label = 'Notes';
    await element.updateComplete;

    const textarea = element.shadowRoot?.querySelector('textarea') as HTMLTextAreaElement;
    const onInput = vi.fn();
    const onChange = vi.fn();
    element.addEventListener('lm-input', onInput);
    element.addEventListener('lm-change', onChange);

    textarea.value = 'First line';
    textarea.dispatchEvent(new Event('input', { bubbles: true, composed: true }));

    expect(element.value).toBe('First line');
    expect((onInput.mock.lastCall?.[0] as CustomEvent).detail).toEqual({
      value: 'First line',
    });

    textarea.dispatchEvent(new Event('change', { bubbles: true, composed: true }));

    expect((onChange.mock.lastCall?.[0] as CustomEvent).detail).toEqual({
      value: 'First line',
    });
  });

  it('wires help text with aria-describedby', async () => {
    const element = createTextarea();
    element.label = 'Notes';
    element.helpText = 'Markdown is supported.';
    await element.updateComplete;

    const textarea = element.shadowRoot?.querySelector('textarea');
    const help = element.shadowRoot?.querySelector('.help');

    expect(help?.textContent).toContain('Markdown is supported.');
    expect(textarea?.getAttribute('aria-describedby')).toBe(help?.id);
  });

  it('shows an error and a persistent live region', async () => {
    const element = createTextarea();
    element.label = 'Notes';
    await element.updateComplete;

    element.setCustomValidity('Add at least one line.');
    await element.updateComplete;

    const textarea = element.shadowRoot?.querySelector('textarea');
    const error = element.shadowRoot?.querySelector('.help.error');
    const live = element.shadowRoot?.querySelector('.live');

    expect(element.invalid).toBe(true);
    expect(textarea?.getAttribute('aria-invalid')).toBe('true');
    expect(error?.textContent).toContain('Add at least one line.');
    expect(live?.getAttribute('role')).toBe('status');
    expect(live?.textContent).toContain('Add at least one line.');
  });

  it('does not use slotted label or help text as the value', async () => {
    const element = document.createElement('lm-textarea') as LmTextarea;
    element.innerHTML =
      '<span slot="label">Notes</span><span slot="help-text">Markdown supported.</span>';
    document.body.append(element);
    await element.updateComplete;

    expect(element.value).toBe('');
    expect(element.shadowRoot?.querySelector('textarea')?.value).toBe('');
  });

  it('shows a default error for declarative invalid without a message', async () => {
    const element = createTextarea();
    element.label = 'Notes';
    element.invalid = true;
    await element.updateComplete;

    const error = element.shadowRoot?.querySelector('.help.error');
    const live = element.shadowRoot?.querySelector('.live');

    expect(error?.textContent).toContain('Invalid value');
    expect(live?.textContent).toContain('Invalid value');
    expect(element.shadowRoot?.querySelector('textarea')?.getAttribute('aria-invalid')).toBe(
      'true',
    );
  });

  it('initialises from text content and delegates focus', async () => {
    const element = document.createElement('lm-textarea') as LmTextarea;
    element.textContent = 'Initial note';
    document.body.append(element);
    await element.updateComplete;

    const textarea = element.shadowRoot?.querySelector('textarea');
    expect(element.value).toBe('Initial note');
    expect(textarea?.value).toBe('Initial note');

    element.focus();
    expect(document.activeElement).toBe(element);
    expect(element.shadowRoot?.activeElement?.tagName).toBe('TEXTAREA');
  });
});
