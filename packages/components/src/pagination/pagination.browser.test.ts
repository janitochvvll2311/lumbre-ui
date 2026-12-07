import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './pagination.js';
import type { LmPagination } from './pagination.js';

function createPagination(): LmPagination {
  const main = document.createElement('main');
  const pagination = document.createElement('lm-pagination') as LmPagination;
  pagination.total = 12;
  pagination.page = 6;
  main.append(pagination);
  document.body.append(main);
  return pagination;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
});

describe('lm-pagination in the browser', () => {
  it('has no axe violations in light and dark themes', async () => {
    const pagination = createPagination();
    await pagination.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await pagination.updateComplete;
      await expectAxeClean();
    }
  });

  it('marks the current page and navigates with the keyboard', async () => {
    const pagination = createPagination();
    await pagination.updateComplete;

    const current = pagination.shadowRoot?.querySelector('[aria-current="page"]');
    expect(current?.textContent?.trim()).toBe('6');
    expect(pagination.shadowRoot?.querySelector('nav')?.getAttribute('aria-label')).toBe(
      'Pagination',
    );

    const next = pagination.shadowRoot?.querySelector<HTMLButtonElement>('[part="next"]');
    next?.focus();
    await userEvent.keyboard('{Enter}');
    await pagination.updateComplete;

    expect(pagination.page).toBe(7);
    expect(pagination.shadowRoot?.querySelector('[aria-current="page"]')?.textContent?.trim()).toBe(
      '7',
    );
  });

  it('renders an ellipsis between separated ranges', async () => {
    const pagination = createPagination();
    await pagination.updateComplete;

    expect(pagination.shadowRoot?.querySelectorAll('[part="ellipsis"]')).toHaveLength(2);
  });
});
