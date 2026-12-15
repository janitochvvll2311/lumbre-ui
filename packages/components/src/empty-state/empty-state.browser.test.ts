import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import '../button/button.js';
import type { LmButton } from '../button/button.js';
import './empty-state.js';
import type { LmEmptyState } from './empty-state.js';
import { emptyStateStyles } from './empty-state.styles.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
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

  it('supports RTL, wrapping actions, forced colors and mobile widths', async () => {
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const element = document.createElement('lm-empty-state') as LmEmptyState;
    element.heading = 'Sin resultados';
    element.description = 'Prueba con otra búsqueda.';
    const main = document.createElement('main');
    main.append(element);
    document.body.append(main);
    await element.updateComplete;

    const actions = element.shadowRoot?.querySelector('.actions') as HTMLElement;
    expect(element.matches(':dir(rtl)')).toBe(true);
    expect(getComputedStyle(actions).flexWrap).toBe('wrap');
    expect(element.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    const styles = emptyStateStyles.cssText;
    expect(styles).toContain('max-inline-size: 40ch');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).not.toContain('animation:');
    expect(styles).not.toContain('transition:');
    await expectAxeClean();
  });
});
