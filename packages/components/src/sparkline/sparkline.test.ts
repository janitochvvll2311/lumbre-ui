import { afterEach, describe, expect, it } from 'vitest';
import './sparkline.js';
import type { LmSparkline } from './sparkline.js';

function createSparkline(values: readonly number[] = [10, 20, 15]): LmSparkline {
  const sparkline = document.createElement('lm-sparkline') as LmSparkline;
  sparkline.values = values;
  sparkline.label = 'Revenue trend';
  document.body.append(sparkline);
  return sparkline;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-sparkline', () => {
  it('renders a labeled line trend without chart chrome', async () => {
    const sparkline = createSparkline();
    await sparkline.updateComplete;

    const svg = sparkline.shadowRoot?.querySelector('svg');
    expect(svg?.getAttribute('role')).toBe('img');
    expect(svg?.getAttribute('aria-label')).toBe('Revenue trend');
    expect(sparkline.shadowRoot?.querySelector('path[part~="mark"]')).not.toBeNull();
    expect(sparkline.shadowRoot?.querySelector('table')).toBeNull();
    expect(sparkline.shadowRoot?.querySelector('text')).toBeNull();
  });

  it('supports area, bar and single-point trends', async () => {
    const sparkline = createSparkline();
    sparkline.type = 'area';
    await sparkline.updateComplete;
    expect(sparkline.shadowRoot?.querySelector('path.area')).not.toBeNull();

    sparkline.type = 'bar';
    await sparkline.updateComplete;
    expect(sparkline.shadowRoot?.querySelectorAll('rect[part~="mark"]')).toHaveLength(3);

    sparkline.values = [5];
    sparkline.type = 'line';
    await sparkline.updateComplete;
    expect(sparkline.shadowRoot?.querySelector('circle[part~="mark"]')).not.toBeNull();
  });

  it('uses value-label as the accessible alternative and respects explicit bounds', async () => {
    const sparkline = createSparkline([10, 20, 30]);
    sparkline.valueLabel = 'Revenue up 200% to 30';
    await sparkline.updateComplete;
    expect(sparkline.shadowRoot?.querySelector('svg')?.getAttribute('aria-label')).toBe(
      'Revenue up 200% to 30',
    );

    sparkline.min = 0;
    sparkline.max = 100;
    await sparkline.updateComplete;
    const path = sparkline.shadowRoot?.querySelector('path[part~="mark"]')?.getAttribute('d') ?? '';
    expect(path).toContain('M');
  });

  it('keeps a valid domain with inverted bounds, flat zeros and bounded area baselines', async () => {
    const sparkline = createSparkline([0, 0, 0]);
    await sparkline.updateComplete;
    expect(sparkline.shadowRoot?.querySelector('path[part~="mark"]')).not.toBeNull();

    sparkline.min = 30;
    sparkline.max = 10;
    await sparkline.updateComplete;
    const path = sparkline.shadowRoot?.querySelector('path[part~="mark"]')?.getAttribute('d') ?? '';
    expect(path).toBeTruthy();
    expect(path).not.toContain('NaN');

    sparkline.type = 'area';
    sparkline.values = [12, 18, 24];
    sparkline.min = 10;
    sparkline.max = 30;
    await sparkline.updateComplete;
    const area = sparkline.shadowRoot?.querySelector('path.area')?.getAttribute('d') ?? '';
    expect(area).toContain('30');
    expect(area).not.toContain('NaN');
  });

  it('shows empty and error states with localized defaults and overrides', async () => {
    const sparkline = createSparkline([]);
    await sparkline.updateComplete;
    expect(sparkline.shadowRoot?.querySelector('[part~="message"]')?.textContent?.trim()).toBe(
      'No data',
    );

    sparkline.emptyText = 'Sin datos';
    await sparkline.updateComplete;
    expect(sparkline.shadowRoot?.querySelector('[part~="message"]')?.textContent?.trim()).toBe(
      'Sin datos',
    );

    sparkline.error = true;
    await sparkline.updateComplete;
    const alert = sparkline.shadowRoot?.querySelector('[part~="message"]');
    expect(alert?.getAttribute('role')).toBe('alert');
    expect(alert?.textContent?.trim()).toBe('Unable to render');

    sparkline.errorText = 'Error de datos';
    await sparkline.updateComplete;
    expect(sparkline.shadowRoot?.querySelector('[part~="message"]')?.textContent?.trim()).toBe(
      'Error de datos',
    );
  });
});
