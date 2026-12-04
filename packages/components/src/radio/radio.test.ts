import { afterEach, describe, expect, it, vi } from 'vitest';
import './radio.js';
import type { LmRadio } from './radio.js';

function createRadio(): LmRadio {
  const radio = document.createElement('lm-radio') as LmRadio;
  radio.label = 'Option';
  document.body.append(radio);
  return radio;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-radio', () => {
  it('renders a native radio with a label', async () => {
    const radio = createRadio();
    radio.value = 'a';
    await radio.updateComplete;

    const input = radio.shadowRoot?.querySelector('input');
    const label = radio.shadowRoot?.querySelector('.label');

    expect(input).toBeInstanceOf(HTMLInputElement);
    expect(input?.type).toBe('radio');
    expect(label?.textContent).toContain('Option');
  });

  it('reflects checked, size and disabled and applies group state', async () => {
    const radio = createRadio();
    radio.checked = true;
    radio.size = 'lg';
    radio.disabled = true;
    await radio.updateComplete;

    expect(radio.getAttribute('checked')).not.toBeNull();
    expect(radio.getAttribute('size')).toBe('lg');
    expect(radio.shadowRoot?.querySelector('input')?.checked).toBe(true);

    radio.setGroupDisabled(true);
    await radio.updateComplete;
    expect(radio.shadowRoot?.querySelector('input')?.disabled).toBe(true);
  });

  it('emits an internal select event when checked', async () => {
    const radio = createRadio();
    radio.value = 'a';
    await radio.updateComplete;

    const input = radio.shadowRoot?.querySelector('input') as HTMLInputElement;
    const onSelect = vi.fn();
    radio.addEventListener('lm-radio-select', onSelect);

    input.checked = true;
    input.dispatchEvent(new Event('change', { bubbles: true, composed: true }));

    expect(radio.checked).toBe(true);
    expect((onSelect.mock.lastCall?.[0] as CustomEvent).detail).toEqual({ value: 'a' });
  });

  it('deselects when the checked option is clicked again', async () => {
    const radio = createRadio();
    radio.value = 'a';
    radio.checked = true;
    await radio.updateComplete;

    const onDeselect = vi.fn();
    radio.addEventListener('lm-radio-deselect', onDeselect);

    radio.click();
    await radio.updateComplete;

    expect(radio.checked).toBe(false);
    expect((onDeselect.mock.lastCall?.[0] as CustomEvent).detail).toEqual({ value: 'a' });
  });

  it('delegates focus and click', async () => {
    const radio = createRadio();
    await radio.updateComplete;

    radio.focus();
    expect(document.activeElement).toBe(radio);
    expect(radio.shadowRoot?.activeElement?.tagName).toBe('INPUT');

    radio.click();
    expect(radio.checked).toBe(true);
  });

  it('applies the roving tabindex', async () => {
    const radio = createRadio();
    await radio.updateComplete;

    radio.setTabIndex(-1);
    await radio.updateComplete;
    expect(radio.shadowRoot?.querySelector('input')?.tabIndex).toBe(-1);

    radio.setTabIndex(0);
    await radio.updateComplete;
    expect(radio.shadowRoot?.querySelector('input')?.tabIndex).toBe(0);
  });
});
