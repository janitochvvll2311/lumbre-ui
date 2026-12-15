import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './progress.js';
import type { LmProgress } from './progress.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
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
});
