import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import { formatStyles } from '../format/format.js';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './format-bytes.js';
import type { LmFormatBytes } from './format-bytes.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-format-bytes in the browser', () => {
  it('formats bytes and stays axe clean in both themes', async () => {
    const element = document.createElement('lm-format-bytes') as LmFormatBytes;
    element.locale = 'en-US';
    element.value = 1536;
    element.display = 'long';
    const main = document.createElement('main');
    main.append(element);
    document.body.append(main);
    await element.updateComplete;

    expect(element.shadowRoot?.querySelector('[part="base"]')?.textContent).toBe('1.5 kilobytes');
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
    const element = document.createElement('lm-format-bytes') as LmFormatBytes;
    element.value = 1536;
    element.display = 'long';
    const main = document.createElement('main');
    main.append(element);
    document.body.append(main);
    await element.updateComplete;

    expect(element.shadowRoot?.querySelector('[part="base"]')?.textContent).toBe(
      new Intl.NumberFormat('es', {
        style: 'unit',
        unit: 'kilobyte',
        unitDisplay: 'long',
        maximumFractionDigits: 1,
      }).format(1.5),
    );
    expect(element.matches(':dir(rtl)')).toBe(true);
    expect(element.tabIndex).toBe(-1);
    expect(element.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    element.locale = 'en-US';
    await element.updateComplete;
    expect(element.shadowRoot?.querySelector('[part="base"]')?.textContent).toBe('1.5 kilobytes');

    element.value = Number.NaN;
    await element.updateComplete;
    expect(element.shadowRoot?.querySelector('[part="base"]')?.textContent).toBe('');

    const styles = formatStyles.cssText;
    expect(styles).toContain('display: inline');
    expect(styles).toContain('white-space: nowrap');
    expect(styles).not.toContain('animation:');
    expect(styles).not.toContain('transition:');
    expect(styles).not.toContain('color:');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
