import { afterEach, describe, expect, it, vi } from 'vitest';
import './combobox.js';
import type { LmCombobox } from './combobox.js';

function createCombobox(options: { value?: string; disabled?: boolean } = {}): LmCombobox {
  const combobox = document.createElement('lm-combobox') as LmCombobox;
  combobox.label = 'Country';
  if (options.value !== undefined) combobox.value = options.value;
  if (options.disabled) combobox.disabled = true;
  combobox.innerHTML = `
    <option value="es">Spain</option>
    <option value="fr">France</option>
    <option value="pt" disabled>Portugal</option>
  `;
  document.body.append(combobox);
  return combobox;
}

function inputOf(combobox: LmCombobox): HTMLInputElement {
  const input = combobox.shadowRoot?.querySelector<HTMLInputElement>('.input');
  if (!input) throw new Error('Missing input');
  return input;
}

function keydown(target: Element, key: string): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    composed: true,
    cancelable: true,
  });
  target.dispatchEvent(event);
  return event;
}

function typeInto(combobox: LmCombobox, value: string): void {
  const input = inputOf(combobox);
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-combobox', () => {
  it('renders a combobox input with label and help text', async () => {
    const combobox = createCombobox();
    combobox.helpText = 'Pick one country.';
    await combobox.updateComplete;

    const input = inputOf(combobox);
    const label = combobox.shadowRoot?.querySelector('label');
    const help = combobox.shadowRoot?.querySelector('.help');

    expect(input.getAttribute('role')).toBe('combobox');
    expect(label?.getAttribute('for')).toBe(input.id);
    expect(help?.textContent).toContain('Pick one country.');
    expect(input.getAttribute('aria-describedby')).toBe(help?.id);
    expect(input.getAttribute('aria-expanded')).toBe('false');
  });

  it('opens on focus and shows every option', async () => {
    const combobox = createCombobox();
    const onOpen = vi.fn();
    combobox.addEventListener('lm-open', onOpen);
    await combobox.updateComplete;

    inputOf(combobox).focus();
    await combobox.updateComplete;

    expect(combobox.open).toBe(true);
    expect(inputOf(combobox).getAttribute('aria-expanded')).toBe('true');
    expect(combobox.shadowRoot?.querySelectorAll('[role="option"]')).toHaveLength(3);
    expect(onOpen).toHaveBeenCalledWith(
      expect.objectContaining({ detail: { presentation: 'popover' } }),
    );
  });

  it('filters while typing and emits lm-input', async () => {
    const combobox = createCombobox();
    const onInput = vi.fn();
    combobox.addEventListener('lm-input', onInput);
    await combobox.updateComplete;

    inputOf(combobox).focus();
    await combobox.updateComplete;

    typeInto(combobox, 'spa');
    await combobox.updateComplete;

    const options = combobox.shadowRoot?.querySelectorAll('[role="option"]');
    expect(options).toHaveLength(1);
    expect(options?.[0]?.textContent).toContain('Spain');
    expect(onInput).toHaveBeenCalledWith(expect.objectContaining({ detail: { value: 'spa' } }));
  });

  it('ignores diacritics while filtering', async () => {
    const combobox = document.createElement('lm-combobox') as LmCombobox;
    combobox.innerHTML = '<option value="es">España</option><option value="fr">France</option>';
    document.body.append(combobox);
    await combobox.updateComplete;

    inputOf(combobox).focus();
    await combobox.updateComplete;
    typeInto(combobox, 'espana');
    await combobox.updateComplete;

    const options = combobox.shadowRoot?.querySelectorAll('[role="option"]');
    expect(options).toHaveLength(1);
    expect(options?.[0]?.textContent).toContain('España');
  });

  it('navigates with the keyboard, skips disabled options and selects with Enter', async () => {
    const combobox = createCombobox();
    const onChange = vi.fn();
    combobox.addEventListener('lm-change', onChange);
    await combobox.updateComplete;

    const input = inputOf(combobox);
    input.focus();
    await combobox.updateComplete;

    keydown(input, 'ArrowDown');
    await combobox.updateComplete;
    keydown(input, 'Enter');
    await combobox.updateComplete;

    expect(combobox.value).toBe('fr');
    expect(combobox.open).toBe(false);
    expect(input.value).toBe('France');
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ detail: { value: 'fr' } }));
  });

  it('selects a clicked option', async () => {
    const combobox = createCombobox();
    await combobox.updateComplete;
    inputOf(combobox).focus();
    await combobox.updateComplete;

    const options = combobox.shadowRoot?.querySelectorAll<HTMLElement>('[role="option"]');
    options?.[1]?.click();
    await combobox.updateComplete;

    expect(combobox.value).toBe('fr');
    expect(combobox.open).toBe(false);
    expect(inputOf(combobox).value).toBe('France');
  });

  it('closes with Escape and restores the selected label', async () => {
    const combobox = createCombobox({ value: 'es' });
    await combobox.updateComplete;
    const input = inputOf(combobox);
    expect(input.value).toBe('Spain');

    input.focus();
    await combobox.updateComplete;
    typeInto(combobox, 'fra');
    await combobox.updateComplete;

    keydown(input, 'Escape');
    await combobox.updateComplete;

    expect(combobox.open).toBe(false);
    expect(input.value).toBe('Spain');
  });

  it('validates required and clears when the option disappears', async () => {
    const combobox = createCombobox();
    combobox.required = true;
    await combobox.updateComplete;

    expect(inputOf(combobox).getAttribute('aria-required')).toBe('true');

    combobox.value = 'es';
    await combobox.updateComplete;
    expect(combobox.value).toBe('es');

    combobox.querySelector('option[value="es"]')?.remove();
    await new Promise((resolve) => setTimeout(resolve, 0));
    await combobox.updateComplete;
    expect(combobox.value).toBe('');
  });

  it('does not open when disabled', async () => {
    const combobox = createCombobox({ disabled: true });
    await combobox.updateComplete;

    inputOf(combobox).dispatchEvent(new Event('focus'));
    await combobox.updateComplete;

    expect(combobox.open).toBe(false);
  });
});
