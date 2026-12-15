import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import { formatStyles } from '../format/format.js';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './format-number.js';
import type { LmFormatNumber } from './format-number.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-format-number in the browser', () => {
  it('formats currency and stays axe clean in both themes', async () => {
    const element = document.createElement('lm-format-number') as LmFormatNumber;
    element.value = 1234.5;
    element.type = 'currency';
    element.currency = 'EUR';
    element.locale = 'en-US';
    const main = document.createElement('main');
    main.append(element);
    document.body.append(main);
    await element.updateComplete;

    expect(element.shadowRoot?.querySelector('[part="base"]')?.textContent).toContain('1,234.5');
    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await element.updateComplete;
      await expectAxeClean();
    }
  });

  it('follows the active locale, RTL and mobile widths as plain text', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const element = document.createElement('lm-format-number') as LmFormatNumber;
    element.value = 1234.5;
    const main = document.createElement('main');
    main.append(element);
    document.body.append(main);
    await element.updateComplete;

    const localized = element.shadowRoot?.querySelector('[part="base"]')?.textContent ?? '';
    expect(localized).toContain(',5');
    expect(localized).not.toBe('1,234.5');
    expect(element.matches(':dir(rtl)')).toBe(true);
    expect(element.tabIndex).toBe(-1);
    expect(element.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    element.locale = 'en-US';
    await element.updateComplete;
    expect(element.shadowRoot?.querySelector('[part="base"]')?.textContent).toBe('1,234.5');

    element.type = 'currency';
    element.currency = '';
    await element.updateComplete;
    expect(element.shadowRoot?.querySelector('[part="base"]')?.textContent).toBe('');

    const styles = formatStyles.cssText;
    expect(styles).toContain('display: inline');
    expect(styles).toContain('white-space: nowrap');
    expect(styles).toContain('font: inherit');
    expect(styles).not.toContain('animation:');
    expect(styles).not.toContain('transition:');
    expect(styles).not.toContain('color:');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
