import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { resetViewport, setViewport } from '@test-utils/viewport';
import { formatStyles } from '../format/format.js';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './format-phone.js';
import type { LmFormatPhone } from './format-phone.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-format-phone in the browser', () => {
  it('formats an international number and stays axe clean in both themes', async () => {
    const element = document.createElement('lm-format-phone') as LmFormatPhone;
    element.value = '+34 600 123 456';
    element.format = 'international';
    const main = document.createElement('main');
    main.append(element);
    document.body.append(main);
    await element.updateComplete;

    expect(element.shadowRoot?.querySelector('[part="base"]')?.textContent).toContain('600');
    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await element.updateComplete;
      await expectAxeClean();
    }
  });

  it('supports RTL, mobile widths, canonical formats and fallback values', async () => {
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const element = document.createElement('lm-format-phone') as LmFormatPhone;
    element.value = '+34 600 123 456';
    element.format = 'e164';
    const main = document.createElement('main');
    main.append(element);
    document.body.append(main);
    await element.updateComplete;

    const base = () => element.shadowRoot?.querySelector('[part="base"]')?.textContent;
    expect(base()).toBe('+34600123456');
    expect(element.matches(':dir(rtl)')).toBe(true);
    expect(element.tabIndex).toBe(-1);
    expect(element.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    element.format = 'rfc3966';
    await element.updateComplete;
    expect(base()).toBe('tel:+34600123456');

    element.value = 'not a number';
    await element.updateComplete;
    expect(base()).toBe('not a number');

    element.value = '   ';
    await element.updateComplete;
    expect(base()).toBe('');

    const styles = formatStyles.cssText;
    expect(styles).toContain('white-space: nowrap');
    expect(styles).not.toContain('animation:');
    expect(styles).not.toContain('transition:');
    expect(styles).not.toContain('color:');
    await expectAxeClean();
  });
});
