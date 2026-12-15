import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './list.js';
import type { LmList } from './list.js';
import type { LmOption } from '../option/option.js';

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
});
