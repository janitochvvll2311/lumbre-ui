import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './sparkline.js';
import type { LmSparkline } from './sparkline.js';
import { sparklineStyles } from './sparkline.styles.js';

function createSparkline(type: LmSparkline['type'] = 'line'): LmSparkline {
  const sparkline = document.createElement('lm-sparkline') as LmSparkline;
  sparkline.type = type;
  sparkline.label = 'Revenue trend';
  sparkline.valueLabel = 'Revenue up 20% to 30';
  sparkline.values = [10, 20, 15, 30, 25];
  document.body.append(sparkline);
  return sparkline;
}

afterEach(() => {
  resetViewport();
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
});

describe('lm-sparkline in the browser', () => {
  it.each(['line', 'area', 'bar'] as const)(
    'is axe clean for %s in light and dark themes',
    async (type) => {
      createSparkline(type);
      await Promise.resolve();
      for (const theme of ['light', 'dark'] as const) {
        document.documentElement.dataset.lmTheme = theme;
        await expectAxeClean();
      }
    },
  );

  it('does not overflow a narrow container or pointer interactions', async () => {
    setViewport('mobile');
    const host = document.createElement('div');
    host.style.maxInlineSize = '120px';
    const sparkline = createSparkline('area');
    host.append(sparkline);
    document.body.append(host);
    await sparkline.updateComplete;

    const root = document.documentElement;
    expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
    expect(sparkline.shadowRoot?.querySelector('[part~="tooltip"]')).toBeNull();
    expect(sparkline.tabIndex).toBe(-1);
    expect(sparkline.shadowRoot?.querySelector('svg')?.hasAttribute('tabindex')).toBe(false);
  });

  it('keeps the accessible name and RTL layout stable', async () => {
    document.documentElement.dir = 'rtl';
    const sparkline = createSparkline('bar');
    await sparkline.updateComplete;
    const svg = sparkline.shadowRoot?.querySelector('svg');
    expect(svg?.getAttribute('aria-label')).toBe('Revenue up 20% to 30');
    expect(sparkline.getBoundingClientRect().width).toBeGreaterThan(0);
  });

  it('localizes fallback labels/messages and supports forced colors', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    const sparkline = createSparkline('line');
    sparkline.label = '';
    sparkline.valueLabel = '';
    await sparkline.updateComplete;
    expect(sparkline.shadowRoot?.querySelector('svg')?.getAttribute('aria-label')).toBe(
      'Minigráfico',
    );

    sparkline.values = [];
    await sparkline.updateComplete;
    expect(sparkline.shadowRoot?.querySelector('[part~="message"]')?.textContent).toContain(
      'Sin datos',
    );

    sparkline.error = true;
    await sparkline.updateComplete;
    const message = sparkline.shadowRoot?.querySelector('[part~="message"]');
    expect(message?.getAttribute('role')).toBe('alert');
    expect(message?.textContent).toContain('No se pudo renderizar');

    const styles = sparklineStyles.cssText;
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).not.toContain('animation:');
    expect(styles).not.toContain('transition:');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
