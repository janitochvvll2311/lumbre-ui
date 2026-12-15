import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './empty-state.js';
import type { LmEmptyState } from './empty-state.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
});

describe('lm-empty-state in the browser', () => {
  it('has no axe violations with heading, description and action', async () => {
    const element = document.createElement('lm-empty-state') as LmEmptyState;
    element.heading = 'No results';
    element.description = 'Try another search.';
    element.innerHTML = '<button slot="actions" type="button">Clear filters</button>';
    const main = document.createElement('main');
    main.append(element);
    document.body.append(main);
    await element.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await element.updateComplete;
      await expectAxeClean();
    }
  });

  it('keeps the action reachable and supports compact layout', async () => {
    const element = document.createElement('lm-empty-state') as LmEmptyState;
    element.heading = 'No files';
    element.compact = true;
    element.innerHTML = '<button slot="actions" type="button">Upload</button>';
    const main = document.createElement('main');
    main.append(element);
    document.body.append(main);
    await element.updateComplete;

    const action = element.querySelector<HTMLButtonElement>('[slot="actions"]');
    const fullHeight = element.getBoundingClientRect().height;
    element.compact = false;
    await element.updateComplete;
    expect(element.getBoundingClientRect().height).toBeGreaterThanOrEqual(fullHeight);
    expect(action?.getBoundingClientRect().width).toBeGreaterThan(0);
  });
});
