import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './flag.js';
import type { LmFlag } from './flag.js';

function createFlag(options: Partial<LmFlag> = {}): LmFlag {
  const main = document.createElement('main');
  const flag = document.createElement('lm-flag') as LmFlag;
  Object.assign(flag, options);
  main.append(flag);
  document.body.append(main);
  return flag;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
});

describe('lm-flag in the browser', () => {
  it('has no axe violations when labeled', async () => {
    const flag = createFlag({ country: 'es', label: 'Spain' });
    await flag.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await flag.updateComplete;
      await expectAxeClean();
    }
  });

  it('has no axe violations when decorative', async () => {
    createFlag({ country: 'us' });
    await expectAxeClean();
  });

  it('loads the bundled flag asset', async () => {
    const flag = createFlag({ country: 'us' });
    await flag.updateComplete;

    const image = flag.shadowRoot?.querySelector<HTMLImageElement>('[part~="flag"]');
    await image?.decode().catch(() => undefined);

    expect(image?.naturalWidth).toBeGreaterThan(0);
  });

  it('uses a 4:3 rectangle and a 1:1 circle', async () => {
    const flag = createFlag({ country: 'es' });
    await flag.updateComplete;

    const rect = flag.getBoundingClientRect();
    expect(rect.width / rect.height).toBeCloseTo(4 / 3, 1);

    flag.shape = 'circle';
    await flag.updateComplete;

    const circle = flag.getBoundingClientRect();
    expect(circle.width / circle.height).toBeCloseTo(1, 1);
  });
});
