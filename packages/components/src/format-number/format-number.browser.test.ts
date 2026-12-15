import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './format-number.js';
import type { LmFormatNumber } from './format-number.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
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
});
