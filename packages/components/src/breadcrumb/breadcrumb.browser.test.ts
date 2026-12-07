import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './breadcrumb.js';
import './breadcrumb-item.js';
import type { LmBreadcrumb } from './breadcrumb.js';
import type { LmBreadcrumbItem } from './breadcrumb-item.js';

function createBreadcrumb(): { breadcrumb: LmBreadcrumb; items: LmBreadcrumbItem[] } {
  const main = document.createElement('main');
  const breadcrumb = document.createElement('lm-breadcrumb') as LmBreadcrumb;
  breadcrumb.innerHTML = `
    <lm-breadcrumb-item href="/">Home</lm-breadcrumb-item>
    <lm-breadcrumb-item href="/library">Library</lm-breadcrumb-item>
    <lm-breadcrumb-item current>Data</lm-breadcrumb-item>
  `;
  main.append(breadcrumb);
  document.body.append(main);
  return {
    breadcrumb,
    items: [...breadcrumb.querySelectorAll('lm-breadcrumb-item')] as LmBreadcrumbItem[],
  };
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
});

describe('lm-breadcrumb in the browser', () => {
  it('has no axe violations in light and dark themes', async () => {
    const { breadcrumb } = createBreadcrumb();
    await breadcrumb.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await breadcrumb.updateComplete;
      await expectAxeClean();
    }
  });

  it('hides only the first separator and keeps links focusable', async () => {
    const { breadcrumb, items } = createBreadcrumb();
    await breadcrumb.updateComplete;
    await Promise.all(items.map((item) => item.updateComplete));

    const separators = items.map((item) =>
      item.shadowRoot?.querySelector<HTMLElement>('[part="separator"]'),
    );
    expect(separators[0] && getComputedStyle(separators[0]).display).toBe('none');
    expect(separators[1] && getComputedStyle(separators[1]).display).not.toBe('none');
    expect(separators[2] && getComputedStyle(separators[2]).display).not.toBe('none');

    const link = items[0]?.shadowRoot?.querySelector<HTMLAnchorElement>('a');
    link?.focus();
    expect(items[0]?.shadowRoot?.activeElement).toBe(link);
  });
});
