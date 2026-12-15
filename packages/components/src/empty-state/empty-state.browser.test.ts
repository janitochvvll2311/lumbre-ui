import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import '../button/button.js';
import type { LmButton } from '../button/button.js';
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
    const action = document.createElement('lm-button') as LmButton;
    action.slot = 'actions';
    action.variant = 'outline';
    action.textContent = 'Clear filters';
    element.append(action);
    const main = document.createElement('main');
    main.append(element);
    document.body.append(main);
    await element.updateComplete;
    await action.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await element.updateComplete;
      await new Promise((resolve) => setTimeout(resolve, 150));
      await expectAxeClean();
    }
  });

  it('keeps the action reachable and supports compact layout', async () => {
    const element = document.createElement('lm-empty-state') as LmEmptyState;
    element.heading = 'No files';
    element.compact = true;
    const action = document.createElement('lm-button') as LmButton;
    action.slot = 'actions';
    action.textContent = 'Upload';
    element.append(action);
    const main = document.createElement('main');
    main.append(element);
    document.body.append(main);
    await element.updateComplete;
    await action.updateComplete;
    const fullHeight = element.getBoundingClientRect().height;
    element.compact = false;
    await element.updateComplete;
    expect(element.getBoundingClientRect().height).toBeGreaterThanOrEqual(fullHeight);
    expect(action?.getBoundingClientRect().width).toBeGreaterThan(0);
  });
});
