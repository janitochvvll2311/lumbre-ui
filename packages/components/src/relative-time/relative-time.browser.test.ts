import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import { formatStyles } from '../format/format.js';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './relative-time.js';
import type { LmRelativeTime } from './relative-time.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-relative-time in the browser', () => {
  it('formats a relative time and stays axe clean in both themes', async () => {
    const date = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();
    const element = document.createElement('lm-relative-time') as LmRelativeTime;
    element.date = date;
    element.locale = 'en-US';
    element.numeric = 'always';
    const main = document.createElement('main');
    main.append(element);
    document.body.append(main);
    await element.updateComplete;

    expect(element.shadowRoot?.querySelector('[part="base"]')?.textContent).toBe('3 days ago');
    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await element.updateComplete;
      await expectAxeClean();
    }
  });

  it('follows the active locale, RTL, invalid states and mobile widths', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const date = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();
    const element = document.createElement('lm-relative-time') as LmRelativeTime;
    element.date = date;
    element.numeric = 'always';
    const main = document.createElement('main');
    main.append(element);
    document.body.append(main);
    await element.updateComplete;

    expect(element.shadowRoot?.querySelector('[part="base"]')?.textContent).toBe(
      new Intl.RelativeTimeFormat('es', { numeric: 'always', style: 'long' }).format(-3, 'day'),
    );
    expect(element.matches(':dir(rtl)')).toBe(true);
    expect(element.tabIndex).toBe(-1);
    expect(element.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    element.locale = 'en-US';
    await element.updateComplete;
    expect(element.shadowRoot?.querySelector('[part="base"]')?.textContent).toBe('3 days ago');

    element.date = 'not-a-date';
    await element.updateComplete;
    expect(element.shadowRoot?.querySelector('[part="base"]')?.textContent).toBe('');

    const styles = formatStyles.cssText;
    expect(styles).toContain('white-space: nowrap');
    expect(styles).not.toContain('animation:');
    expect(styles).not.toContain('transition:');
    expect(styles).not.toContain('color:');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
