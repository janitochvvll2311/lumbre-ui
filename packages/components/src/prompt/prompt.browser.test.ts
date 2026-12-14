import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './prompt.js';
import type { LmPrompt } from './prompt.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
});

describe('lm-prompt in the browser', () => {
  it('has no axe violations in both themes', async () => {
    const main = document.createElement('main');
    document.body.append(main);
    const prompt = document.createElement('lm-prompt') as LmPrompt;
    prompt.prompt = '$';
    prompt.label = 'Shell command';
    prompt.value = 'git status';
    main.append(prompt);
    await prompt.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await expectAxeClean();
    }
  });

  it('moves through history with the keyboard', async () => {
    const main = document.createElement('main');
    document.body.append(main);
    const prompt = document.createElement('lm-prompt') as LmPrompt;
    main.append(prompt);
    await prompt.updateComplete;
    const input = prompt.shadowRoot?.querySelector('input');
    if (!input) throw new Error('Missing input');

    for (const value of ['one', 'two']) {
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      input.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }),
      );
      await prompt.updateComplete;
    }

    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, composed: true }),
    );
    await expect.poll(() => prompt.value).toBe('two');

    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, composed: true }),
    );
    await expect.poll(() => prompt.value).toBe('one');
  });
});
