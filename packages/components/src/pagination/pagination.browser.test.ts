import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './pagination.js';
import type { LmPagination } from './pagination.js';
import { paginationStyles } from './pagination.styles.js';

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
  document.documentElement.removeAttribute('dir');
  resetViewport();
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

  it('updates localized controls and supports RTL, mobile widths, disabled and forced colors', async () => {
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const pagination = createPagination();
    await pagination.updateComplete;
    await configureLumbreLocalization({ locale: 'es' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    await pagination.updateComplete;

    expect(pagination.shadowRoot?.querySelector('nav')?.getAttribute('aria-label')).toBe(
      'Paginación',
    );
    expect(pagination.shadowRoot?.querySelector('[part="prev"]')?.getAttribute('aria-label')).toBe(
      'Página anterior',
    );
    expect(pagination.shadowRoot?.querySelector('[part="next"]')?.getAttribute('aria-label')).toBe(
      'Página siguiente',
    );
    expect(pagination.matches(':dir(rtl)')).toBe(true);
    expect(pagination.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    pagination.disabled = true;
    await pagination.updateComplete;
    expect(pagination.shadowRoot?.querySelector<HTMLButtonElement>('[part="next"]')?.disabled).toBe(
      true,
    );

    const styles = paginationStyles.cssText;
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).toContain('Highlight');
    expect(styles).toContain('GrayText');
    expect(styles).not.toContain('animation:');
    expect(styles).not.toContain('transition:');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
