import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './badge.js';
import { badgeStyles } from './badge.styles.js';
import type { LmBadge } from './badge.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
});

describe('lm-badge in the browser', () => {
  it('has no axe violations for every tone and variant', async () => {
    const main = document.createElement('main');
    document.body.append(main);
    const tones = ['neutral', 'primary', 'success', 'warning', 'danger'];
    const variants = ['solid', 'soft', 'outline'];

    for (const tone of tones) {
      for (const variant of variants) {
        const badge = document.createElement('lm-badge') as LmBadge;
        badge.tone = tone as LmBadge['tone'];
        badge.variant = variant as LmBadge['variant'];
        badge.textContent = `${tone} ${variant}`;
        main.append(badge);
        await badge.updateComplete;
      }
    }

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await expectAxeClean();
    }
  });

  it('scales sizes and pill, follows RTL and defines forced-colors', async () => {
    const main = document.createElement('main');
    const badge = document.createElement('lm-badge') as LmBadge;
    badge.textContent = 'Active';
    main.append(badge);
    document.body.append(main);
    await badge.updateComplete;

    const base = badge.shadowRoot?.querySelector<HTMLElement>('[part="base"]');
    const small = parseFloat(getComputedStyle(base as HTMLElement).fontSize);
    badge.size = 'lg';
    await badge.updateComplete;
    expect(parseFloat(getComputedStyle(base as HTMLElement).fontSize)).toBeGreaterThan(small);

    badge.pill = true;
    await badge.updateComplete;
    expect(getComputedStyle(base as HTMLElement).borderRadius).toBe('999px');

    document.documentElement.dir = 'rtl';
    await badge.updateComplete;
    expect(getComputedStyle(base as HTMLElement).direction).toBe('rtl');

    const styles = badgeStyles.cssText;
    expect(styles).toContain('forced-colors: active');
    expect(styles).not.toContain('animation');
    expect(styles).not.toContain('transition');
  });

  it('renders its slotted content', async () => {
    const main = document.createElement('main');
    const badge = document.createElement('lm-badge') as LmBadge;
    badge.textContent = '3 pending';
    main.append(badge);
    document.body.append(main);
    await badge.updateComplete;

    expect(badge.shadowRoot?.querySelector('slot')?.assignedNodes()[0]?.textContent).toBe(
      '3 pending',
    );
  });
});
