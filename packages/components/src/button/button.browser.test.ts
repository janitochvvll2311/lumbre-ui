import { afterEach, describe, expect, it } from 'vitest';
import axe from 'axe-core';
import { userEvent } from 'vitest/browser';
import '@lumbre-ui/tokens/tokens.css';
import './button.js';
import type { LmButton } from './button.js';

async function renderButton(content = 'Save'): Promise<LmButton> {
  const main = document.createElement('main');
  const button = document.createElement('lm-button') as LmButton;
  button.textContent = content;
  main.append(button);
  document.body.append(main);
  await button.updateComplete;
  return button;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  delete document.documentElement.dataset.viewport;
});

describe('lm-button in the browser', () => {
  it('has no axe violations in light and dark themes', async () => {
    const button = await renderButton();

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await button.updateComplete;

      const results = await axe.run(document.body);
      expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
    }
  });

  it('delegates focus to the native button', async () => {
    const button = await renderButton();

    button.focus();

    expect(document.activeElement).toBe(button);
    expect(button.shadowRoot?.activeElement?.tagName).toBe('BUTTON');
  });

  it('is operable with the keyboard', async () => {
    const button = await renderButton();
    let clicks = 0;
    button.addEventListener('click', () => {
      clicks += 1;
    });

    button.focus();
    await userEvent.keyboard('{Enter}');

    expect(clicks).toBe(1);
  });

  it('meets the touch target on mobile for size sm', async () => {
    document.documentElement.dataset.viewport = 'mobile';
    const button = await renderButton();
    button.size = 'sm';
    await button.updateComplete;

    const native = button.shadowRoot?.querySelector('button');
    const rect = native?.getBoundingClientRect();

    expect(rect?.height).toBeGreaterThanOrEqual(44);
    expect(rect?.width).toBeGreaterThanOrEqual(44);
  });
});
