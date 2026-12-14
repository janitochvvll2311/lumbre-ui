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
    prompt.language = 'sql';
    prompt.value = 'select *\nfrom items';
    prompt.diagnostics = () => [{ message: 'Unknown column', start: 0, end: 6 }];
    main.append(prompt);
    await prompt.updateComplete;
    prompt.refreshDiagnostics();
    await expect.poll(() => prompt.shadowRoot?.querySelector('.diagnostic-error')).not.toBeNull();

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await expectAxeClean();
    }
  });

  it('grows with Shift+Enter and submits the whole value', async () => {
    const main = document.createElement('main');
    document.body.append(main);
    const prompt = document.createElement('lm-prompt') as LmPrompt;
    prompt.prompt = '$';
    main.append(prompt);
    await prompt.updateComplete;

    const input = prompt.shadowRoot?.querySelector('textarea');
    const field = prompt.shadowRoot?.querySelector<HTMLElement>('[part~="field"]');
    if (!input || !field) throw new Error('Missing prompt surface');
    const submitted: string[] = [];
    prompt.addEventListener('lm-submit', (event) => {
      submitted.push((event as CustomEvent<{ value: string }>).detail.value);
    });

    const singleLine = field.getBoundingClientRect().height;
    input.value = 'select *';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await prompt.updateComplete;

    const shiftEnter = new KeyboardEvent('keydown', {
      key: 'Enter',
      shiftKey: true,
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    input.dispatchEvent(shiftEnter);
    expect(shiftEnter.defaultPrevented).toBe(false);
    expect(submitted).toEqual([]);

    input.value = 'select *\n';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await prompt.updateComplete;
    expect(field.getBoundingClientRect().height).toBeGreaterThan(singleLine);

    input.value = 'select *\nfrom items';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await prompt.updateComplete;
    expect(field.getBoundingClientRect().height).toBeGreaterThan(singleLine);

    input.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    await expect.poll(() => submitted.at(-1)).toBe('select *\nfrom items');
    expect(input.value).toBe('');

    const highlight = prompt.shadowRoot?.querySelector<HTMLElement>('[part~="highlight"]');
    input.value = Array.from({ length: 8 }, (_, index) => `line ${index}`).join('\n');
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await prompt.updateComplete;

    expect(field.getBoundingClientRect().height).toBeLessThanOrEqual(8 * 16 + 1);
    expect(highlight!.scrollHeight).toBeGreaterThan(highlight!.clientHeight);
    const scrollbar = input.offsetWidth - input.clientWidth;
    expect(parseFloat(getComputedStyle(highlight!).paddingInlineEnd)).toBeCloseTo(scrollbar, 0);
  });

  it('moves through history with the keyboard', async () => {
    const main = document.createElement('main');
    document.body.append(main);
    const prompt = document.createElement('lm-prompt') as LmPrompt;
    main.append(prompt);
    await prompt.updateComplete;
    const input = prompt.shadowRoot?.querySelector('textarea');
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
