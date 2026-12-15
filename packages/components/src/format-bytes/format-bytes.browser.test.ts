import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './format-bytes.js';
import type { LmFormatBytes } from './format-bytes.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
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
});
