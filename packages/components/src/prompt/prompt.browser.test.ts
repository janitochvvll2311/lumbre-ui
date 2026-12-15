import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './prompt.js';
import type { LmPrompt } from './prompt.js';
import { promptStyles } from './prompt.styles.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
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

  it('updates localized labels/status and supports RTL, disabled and forced-colors styling', async () => {
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const main = document.createElement('main');
    document.body.append(main);
    const prompt = document.createElement('lm-prompt') as LmPrompt;
    main.append(prompt);
    await prompt.updateComplete;

    const input = prompt.shadowRoot?.querySelector('textarea');
    expect(input?.getAttribute('aria-label')).toBe('Command line');

    await configureLumbreLocalization({ locale: 'es' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    await prompt.updateComplete;
    expect(input?.getAttribute('aria-label')).toBe('Línea de comandos');

    prompt.value = 'select *';
    prompt.diagnostics = () => [{ message: 'Unknown column', start: 0, end: 6 }];
    prompt.refreshDiagnostics();
    await expect
      .poll(() => prompt.shadowRoot?.querySelector('.status')?.textContent ?? '')
      .toContain('Errores');
    expect(input?.getAttribute('aria-invalid')).toBe('true');
    expect(prompt.matches(':dir(rtl)')).toBe(true);
    expect(prompt.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    prompt.disabled = true;
    await prompt.updateComplete;
    expect(input?.disabled).toBe(true);

    const styles = promptStyles.cssText;
    expect(styles).toContain('padding-inline');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).toContain('Highlight');
    expect(styles).not.toContain('animation:');
    expect(styles).not.toContain('transition:');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
