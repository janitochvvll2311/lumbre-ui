import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './repl.js';
import type { LmRepl } from './repl.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
});

describe('lm-repl in the browser', () => {
  it('has no axe violations before and after a run', async () => {
    const main = document.createElement('main');
    document.body.append(main);
    const repl = document.createElement('lm-repl') as LmRepl;
    repl.label = 'REPL demo';
    repl.value = '1 + 1';
    repl.evaluator = () => '2';
    main.append(repl);
    await repl.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await expectAxeClean();
    }

    await repl.run();
    await repl.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await expectAxeClean();
    }
  });

  it('prints the result in the output console', async () => {
    const main = document.createElement('main');
    document.body.append(main);
    const repl = document.createElement('lm-repl') as LmRepl;
    repl.value = '2 * 3';
    repl.evaluator = () => '6';
    main.append(repl);
    await repl.updateComplete;

    await repl.run();
    await repl.updateComplete;

    const output = repl.shadowRoot?.querySelector('lm-console');
    expect(output?.shadowRoot?.textContent).toContain('6');
    expect(repl.canUndo).toBe(true);
  });
});
