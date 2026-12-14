// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/sparkline';
import '@lumbre-ui/components/select';
import type { LmSelect, LmSparkline } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="sparkline">
      <h2>Sparkline</h2>
      <p class="muted">
        Tendencias compactas para celdas, métricas y texto inline. Sin ejes, leyenda, tooltip ni
        tabla; el nombre accesible viene de <code>label</code> o <code>value-label</code>.
      </p>
      <div style="display: grid; gap: var(--lm-space-3); max-inline-size: 24rem">
        <div>
          <strong>Revenue</strong>
          <lm-sparkline
            id="sparkline-sample-line"
            label="Revenue trend"
            value-label="Revenue up 20% to 24"
            style="--lm-sparkline-width: 8rem"
          ></lm-sparkline>
        </div>
        <div>
          <strong>Latency</strong>
          <lm-sparkline
            id="sparkline-sample-area"
            type="area"
            label="Latency trend"
            style="--lm-sparkline-width: 8rem"
          ></lm-sparkline>
        </div>
        <div>
          <strong>Requests</strong>
          <lm-sparkline
            id="sparkline-sample-bar"
            type="bar"
            label="Requests trend"
            style="--lm-sparkline-width: 8rem"
          ></lm-sparkline>
        </div>
      </div>
    </section>

    <section class="section" data-page="sparkline">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="sparkline-type" label="Type" value="line">
          <option value="line">Line</option>
          <option value="area">Area</option>
          <option value="bar">Bar</option>
        </lm-select>
        <lm-select id="sparkline-data" label="Dataset" value="growth">
          <option value="growth">Growth</option>
          <option value="volatile">Volatile</option>
          <option value="flat">Flat</option>
          <option value="single">Single value</option>
        </lm-select>
        <lm-select id="sparkline-state" label="State" value="data">
          <option value="data">Data</option>
          <option value="empty">Empty</option>
          <option value="error">Error</option>
        </lm-select>
        <lm-select id="sparkline-bounds" label="Bounds" value="auto">
          <option value="auto">Auto</option>
          <option value="zero">0–40</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3); max-inline-size: 20rem">
        <lm-sparkline id="sparkline-demo" label="Demo trend"></lm-sparkline>
      </div>
      <p id="sparkline-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const sparklineDemo = document.querySelector<LmSparkline>('#sparkline-demo');
  const sparklineType = document.querySelector<LmSelect>('#sparkline-type');
  const sparklineData = document.querySelector<LmSelect>('#sparkline-data');
  const sparklineState = document.querySelector<LmSelect>('#sparkline-state');
  const sparklineBounds = document.querySelector<LmSelect>('#sparkline-bounds');
  const sparklineStatus = document.querySelector<HTMLElement>('#sparkline-status');

  const DATASETS: Record<string, number[]> = {
    growth: [10, 14, 12, 19, 24],
    volatile: [18, 6, 22, 9, 25, 13],
    flat: [12, 12, 12, 12, 12],
    single: [18],
  };

  for (const [id, values, type] of [
    ['#sparkline-sample-line', [12, 18, 9, 24], 'line'],
    ['#sparkline-sample-area', [12, 16, 14, 18, 15, 20], 'area'],
    ['#sparkline-sample-bar', [4, 8, 6, 12, 9, 14], 'bar'],
  ] as const) {
    const sample = document.querySelector<LmSparkline>(id);
    if (!sample) continue;
    sample.type = type;
    sample.values = values;
  }

  function updateSparklineDemo(): void {
    if (!sparklineDemo) return;
    const type = (sparklineType?.value ?? 'line') as LmSparkline['type'];
    const data = sparklineData?.value || 'growth';
    const state = sparklineState?.value || 'data';
    sparklineDemo.type = type;
    sparklineDemo.error = state === 'error';
    sparklineDemo.values = state === 'empty' ? [] : [...(DATASETS[data] ?? DATASETS.growth!)];
    sparklineDemo.min = sparklineBounds?.value === 'zero' ? 0 : undefined;
    sparklineDemo.max = sparklineBounds?.value === 'zero' ? 40 : undefined;
    sparklineDemo.valueLabel =
      state === 'data'
        ? `Demo trend, ${data}, ${sparklineDemo.values.length} points`
        : 'Demo trend';
    if (sparklineStatus) {
      sparklineStatus.textContent = `${type} · ${data} · ${state} · ${
        sparklineBounds?.value === 'zero' ? 'bounded 0–40' : 'auto bounds'
      }`;
    }
  }

  for (const select of [sparklineType, sparklineData, sparklineState, sparklineBounds]) {
    select?.addEventListener('lm-change', updateSparklineDemo);
  }
  updateSparklineDemo();
}
