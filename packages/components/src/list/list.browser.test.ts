import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './list.js';
import type { LmList } from './list.js';
import type { LmOption } from '../option/option.js';
import { listStyles } from './list.styles.js';

function createList(): { list: LmList; items: LmOption[] } {
  const main = document.createElement('main');
  const list = document.createElement('lm-list') as LmList;
  list.label = 'Files';
  list.selectionMode = 'single';
  list.innerHTML = `
    <lm-option value="a">Alpha</lm-option>
    <lm-option value="b">Beta</lm-option>
    <lm-option value="c" disabled>Gamma</lm-option>
  `;
  main.append(list);
  document.body.append(main);
  return { list, items: [...list.querySelectorAll('lm-option')] };
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-list in the browser', () => {
  it('has no axe violations in light and dark themes', async () => {
    const { list } = createList();
    await list.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await list.updateComplete;
      await expectAxeClean();
    }
  });

  it('selects with the keyboard and skips disabled items', async () => {
    const { list, items } = createList();
    await list.updateComplete;
    const onChange = (): void => undefined;
    list.addEventListener('lm-change', onChange);

    items[0]?.focus();
    await userEvent.keyboard('{ArrowDown}');
    await list.updateComplete;

    expect(list.value).toBe('b');
    expect(items[1]?.getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(items[1]);

    await userEvent.keyboard('{ArrowDown}');
    await list.updateComplete;
    expect(list.value).toBe('a');
    expect(document.activeElement).toBe(items[0]);
  });

  it('supports RTL, localized labels, states and forced-colors CSS on mobile', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const { list, items } = createList();
    list.label = '';
    await list.updateComplete;

    const base = list.shadowRoot?.querySelector('.base');
    expect(base?.getAttribute('aria-label')).toBe('Lista');
    expect(list.matches(':dir(rtl)')).toBe(true);
    expect(list.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    list.selectionMode = 'multiple';
    await list.updateComplete;
    expect(base?.getAttribute('aria-multiselectable')).toBe('true');
    list.select('a');
    list.select('b');
    expect(list.selectedValues).toEqual(['a', 'b']);
    expect(getComputedStyle(items[0] as Element).direction).toBe('rtl');

    const styles = listStyles.cssText;
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).not.toContain('animation:');
    expect(styles).not.toContain('transition:');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
