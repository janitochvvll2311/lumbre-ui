import { afterEach, describe, expect, it } from 'vitest';
import axe from 'axe-core';
import '@lumbre-ui/tokens/tokens.css';
import './option.js';
import type { LmOption } from './option.js';

function createOption(): LmOption {
  const main = document.createElement('main');
  const option = document.createElement('lm-option') as LmOption;
  option.innerHTML = `
    <img slot="media" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==" alt="" />
    <span slot="label">Ada Lovelace</span>
    <span slot="description">ada@example.com</span>
  `;
  main.append(option);
  document.body.append(main);
  return option;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-option in the browser', () => {
  it('lays out media and two lines of content', async () => {
    const option = createOption();
    await option.updateComplete;

    const base = option.shadowRoot?.querySelector('.base') as HTMLElement;
    const content = option.shadowRoot?.querySelector('.content') as HTMLElement;
    expect(getComputedStyle(base).display).toBe('flex');
    expect(getComputedStyle(content).flexDirection).toBe('column');
    expect(option.text).toBe('Ada Lovelace ada@example.com');
  });

  it('has no axe violations', async () => {
    const option = createOption();
    await option.updateComplete;

    const results = await axe.run(document.body);
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });
});
