import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './format-date.js';
import type { LmFormatDate } from './format-date.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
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
});
