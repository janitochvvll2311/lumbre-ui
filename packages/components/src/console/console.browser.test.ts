import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './console.js';
import type { LmConsole } from './console.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
});

describe('lm-console in the browser', () => {
  it('has no axe violations with every level', async () => {
    const main = document.createElement('main');
    document.body.append(main);
    const output = document.createElement('lm-console') as LmConsole;
    output.lines = [
      { text: 'Info line', level: 'info' },
      { text: 'Success line', level: 'success' },
      { text: 'Warning line', level: 'warning' },
      { text: 'Error line', level: 'error' },
    ];
    main.append(output);
    await output.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await expectAxeClean();
    }
  });

  it('scrolls to the newest line and keeps the region focusable', async () => {
    const main = document.createElement('main');
    document.body.append(main);
    const output = document.createElement('lm-console') as LmConsole;
    output.maxLines = 50;
    main.append(output);
    await output.updateComplete;

    for (let index = 0; index < 50; index += 1) output.write(`line ${index}`);
    await output.updateComplete;

    const base = output.shadowRoot?.querySelector<HTMLElement>('[part~="base"]');
    const viewport = output.shadowRoot
      ?.querySelector('lm-scrollbar')
      ?.shadowRoot?.querySelector<HTMLElement>('[part~="viewport"]');
    expect(base?.getAttribute('role')).toBe('log');
    expect(viewport?.getAttribute('tabindex')).toBe('0');
    expect(viewport?.scrollTop).toBeGreaterThan(0);
  });
});
