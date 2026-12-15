import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './time-list.js';
import type { LmTimeList } from './time-list.js';

function createList(): LmTimeList {
  const main = document.createElement('main');
  const list = document.createElement('lm-time-list') as LmTimeList;
  list.label = 'Start time';
  list.locale = 'en-US';
  list.value = '09:30';
  main.append(list);
  document.body.append(main);
  return list;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
});

describe('lm-time-list in the browser', () => {
  it('has no axe violations in light and dark themes', async () => {
    const list = createList();
    await list.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await list.updateComplete;
      await new Promise((resolve) => setTimeout(resolve, 150));
      await expectAxeClean();
    }
  });

  it('navigates slots with the keyboard and emits lm-change', async () => {
    const list = createList();
    await list.updateComplete;
    const changes: string[] = [];
    list.addEventListener('lm-change', (event) => {
      changes.push((event as CustomEvent<{ value: string }>).detail.value);
    });

    list.focus();
    await userEvent.keyboard('{ArrowDown}');
    await list.updateComplete;

    expect(list.value).toBe('09:45');
    expect(changes).toEqual(['09:45']);
    expect(list.shadowRoot?.querySelector('[aria-selected="true"]')?.textContent).toContain('9:45');
  });
});
