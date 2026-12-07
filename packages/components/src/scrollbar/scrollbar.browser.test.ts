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

  it('has no axe violations', async () => {
    const scrollbar = createScrollbar();
    await scrollbar.updateComplete;
    await expectAxeClean();
  });

  it('defines native scrollbar theming for both engines', () => {
    const styles = scrollbarStyles.cssText;
    expect(styles).toContain('scrollbar-color');
    expect(styles).toContain('::-webkit-scrollbar');
    expect(styles).toContain('scrollbar-gutter');
  });
});
