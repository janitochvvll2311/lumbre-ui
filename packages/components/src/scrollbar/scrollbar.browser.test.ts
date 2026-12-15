import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './scrollbar.js';
import { scrollbarStyles } from './scrollbar.styles.js';
import type { LmScrollbar } from './scrollbar.js';

function createScrollbar(): LmScrollbar {
  const main = document.createElement('main');
  const scrollbar = document.createElement('lm-scrollbar') as LmScrollbar;
  scrollbar.label = 'Activity log';
  scrollbar.style.blockSize = '6rem';
  scrollbar.style.inlineSize = '18rem';
  scrollbar.innerHTML = Array.from({ length: 20 }, (_, index) => `<p>Entry ${index + 1}</p>`).join(
    '',
  );
  main.append(scrollbar);
  document.body.append(main);
  return scrollbar;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
});

describe('lm-scrollbar in the browser', () => {
  it('scrolls its content with the keyboard', async () => {
    const scrollbar = createScrollbar();
    await scrollbar.updateComplete;

    const viewport = scrollbar.shadowRoot?.querySelector<HTMLElement>('[part="viewport"]');
    if (!viewport) throw new Error('Missing viewport');
    expect(viewport.scrollHeight).toBeGreaterThan(viewport.clientHeight);

    viewport.focus();
    await userEvent.keyboard('{PageDown}');
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));

    expect(viewport.scrollTop).toBeGreaterThan(0);
  });

  it('supports Home/End, ignores keys when not focusable and follows RTL', async () => {
    const scrollbar = createScrollbar();
    await scrollbar.updateComplete;
    const viewport = scrollbar.shadowRoot?.querySelector<HTMLElement>('[part="viewport"]');
    if (!viewport) throw new Error('Missing viewport');

    viewport.focus();
    await userEvent.keyboard('{End}');
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
    expect(viewport.scrollTop).toBeGreaterThan(0);

    await userEvent.keyboard('{Home}');
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
    expect(viewport.scrollTop).toBe(0);

    scrollbar.focusable = false;
    await scrollbar.updateComplete;
    expect(viewport.tabIndex).toBe(-1);

    document.documentElement.dir = 'rtl';
    await scrollbar.updateComplete;
    expect(getComputedStyle(viewport).direction).toBe('rtl');
  });

  it('has no axe violations in both themes', async () => {
    const scrollbar = createScrollbar();
    await scrollbar.updateComplete;
    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await expectAxeClean();
    }
  });

  it('defines native scrollbar theming for both engines', () => {
    const styles = scrollbarStyles.cssText;
    expect(styles).toContain('scrollbar-color');
    expect(styles).toContain('::-webkit-scrollbar');
    expect(styles).toContain('scrollbar-gutter');
    expect(styles).toContain('forced-colors: active');
    expect(styles).not.toContain('animation');
    expect(styles).not.toContain('transition');
  });
});
