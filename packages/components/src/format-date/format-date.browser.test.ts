import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import { formatStyles } from '../format/format.js';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './format-date.js';
import type { LmFormatDate } from './format-date.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-format-date in the browser', () => {
  it('formats a localized date and stays axe clean in both themes', async () => {
    const element = document.createElement('lm-format-date') as LmFormatDate;
    element.date = '2024-03-05T12:00:00Z';
    element.timeZone = 'UTC';
    element.locale = 'en-US';
    const main = document.createElement('main');
    main.append(element);
    document.body.append(main);
    await element.updateComplete;

    expect(element.shadowRoot?.querySelector('[part="base"]')?.textContent).toBe('3/5/2024');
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
    const element = document.createElement('lm-format-date') as LmFormatDate;
    element.date = '2024-03-05T12:00:00Z';
    element.timeZone = 'UTC';
    const main = document.createElement('main');
    main.append(element);
    document.body.append(main);
    await element.updateComplete;

    expect(element.shadowRoot?.querySelector('[part="base"]')?.textContent).toBe(
      new Intl.DateTimeFormat('es').format(new Date('2024-03-05T12:00:00Z')),
    );
    expect(element.matches(':dir(rtl)')).toBe(true);
    expect(element.tabIndex).toBe(-1);
    expect(element.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    element.locale = 'en-US';
    await element.updateComplete;
    expect(element.shadowRoot?.querySelector('[part="base"]')?.textContent).toBe('3/5/2024');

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
