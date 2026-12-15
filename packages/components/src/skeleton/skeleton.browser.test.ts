import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './skeleton.js';
import type { LmSkeleton } from './skeleton.js';
import { skeletonStyles } from './skeleton.styles.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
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

  it('supports RTL, mobile rows, forced colors and reduced motion', async () => {
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const main = document.createElement('main');
    const skeleton = document.createElement('lm-skeleton') as LmSkeleton;
    skeleton.variant = 'rect';
    skeleton.direction = 'row';
    skeleton.count = 3;
    skeleton.animation = 'shimmer';
    skeleton.label = 'Cargando perfil';
    main.append(skeleton);
    document.body.append(main);
    await skeleton.updateComplete;

    const lines = skeleton.shadowRoot?.querySelector('.lines') as HTMLElement;
    expect(skeleton.matches(':dir(rtl)')).toBe(true);
    expect(getComputedStyle(lines).flexDirection).toBe('row');
    expect(lines.getAttribute('role')).toBe('status');
    expect(lines.getAttribute('aria-label')).toBe('Cargando perfil');
    expect(skeleton.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    const styles = skeletonStyles.cssText;
    expect(styles).toContain('prefers-reduced-motion: reduce');
    expect(styles).toContain('animation: none');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    await expectAxeClean();
  });
});
