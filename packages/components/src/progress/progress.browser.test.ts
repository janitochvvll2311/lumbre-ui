import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './progress.js';
import type { LmProgress } from './progress.js';
import { progressStyles } from './progress.styles.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-progress in the browser', () => {
  it('has no axe violations in linear, circular and indeterminate states', async () => {
    const main = document.createElement('main');
    const linear = document.createElement('lm-progress') as LmProgress;
    linear.label = 'Upload';
    linear.value = 40;
    linear.showValue = true;
    const circular = document.createElement('lm-progress') as LmProgress;
    circular.label = 'Storage';
    circular.type = 'circular';
    circular.value = 72;
    const indeterminate = document.createElement('lm-progress') as LmProgress;
    indeterminate.label = 'Saving';
    indeterminate.indeterminate = true;
    main.append(linear, circular, indeterminate);
    document.body.append(main);
    await Promise.all([
      linear.updateComplete,
      circular.updateComplete,
      indeterminate.updateComplete,
    ]);

    await expectAxeClean();
    expect(linear.shadowRoot?.querySelector('[part="value"]')?.textContent).toBe('40%');
    expect(
      indeterminate.shadowRoot?.querySelector('[part~="base"]')?.hasAttribute('aria-valuenow'),
    ).toBe(false);
  });

  it('supports RTL, localized fallback label, tones and forced-colors/motion CSS', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const main = document.createElement('main');
    const progress = document.createElement('lm-progress') as LmProgress;
    progress.type = 'circular';
    progress.tone = 'danger';
    progress.value = 75;
    main.append(progress);
    document.body.append(main);
    await progress.updateComplete;

    const base = progress.shadowRoot?.querySelector('[part="base"]') as Element;
    expect(base.getAttribute('aria-label')).toBe('Cargando');
    expect(base.getAttribute('aria-valuenow')).toBe('75');
    expect(progress.matches(':dir(rtl)')).toBe(true);
    expect(progress.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    const styles = progressStyles.cssText;
    expect(styles).toContain('prefers-reduced-motion: reduce');
    expect(styles).toContain('transition: none');
    expect(styles).toContain('animation: none');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).toContain('Highlight');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
