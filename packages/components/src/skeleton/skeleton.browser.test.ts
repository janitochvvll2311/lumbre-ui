import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './skeleton.js';
import type { LmSkeleton } from './skeleton.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
});

describe('lm-skeleton in the browser', () => {
  it('has no axe violations with and without an accessible label', async () => {
    const main = document.createElement('main');
    const decorative = document.createElement('lm-skeleton') as LmSkeleton;
    decorative.lines = 3;
    const labeled = document.createElement('lm-skeleton') as LmSkeleton;
    labeled.label = 'Loading profile';
    labeled.animation = 'pulse';
    main.append(decorative, labeled);
    document.body.append(main);
    await Promise.all([decorative.updateComplete, labeled.updateComplete]);

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await expectAxeClean();
    }
    expect(labeled.shadowRoot?.querySelector('.lines')?.getAttribute('role')).toBe('status');
    expect(decorative.shadowRoot?.querySelector('.lines')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
  });
});
