import { afterEach, describe, expect, it } from 'vitest';
import './option.js';
import type { LmOption } from './option.js';

function createOption(): LmOption {
  const option = document.createElement('lm-option') as LmOption;
  document.body.append(option);
  return option;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-option', () => {
  it('exposes the shared value, label and disabled contract', async () => {
    const option = createOption();
    option.value = 'ada';
    option.label = 'Ada Lovelace';
    option.disabled = true;
    await option.updateComplete;

    expect(option.value).toBe('ada');
    expect(option.label).toBe('Ada Lovelace');
    expect(option.disabled).toBe(true);
    expect(option.text).toBe('Ada Lovelace');
  });

  it('falls back to text content and value', async () => {
    const option = createOption();
    option.value = 'value';
    option.textContent = 'Visible content';
    await option.updateComplete;

    expect(option.text).toBe('Visible content');

    option.textContent = '';
    expect(option.text).toBe('value');
  });

  it('renders the media, label and description slots', async () => {
    const option = createOption();
    option.innerHTML = `
      <span slot="media">M</span>
      <span slot="label">Ada</span>
      <span slot="description">ada@example.com</span>
    `;
    await option.updateComplete;

    expect(option.shadowRoot?.querySelector('slot[name="media"]')).not.toBeNull();
    expect(option.shadowRoot?.querySelector('slot[name="label"]')).not.toBeNull();
    expect(option.shadowRoot?.querySelector('slot[name="description"]')).not.toBeNull();
  });
});
