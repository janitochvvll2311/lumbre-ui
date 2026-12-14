// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/page-grid';
import '@lumbre-ui/components/select';
import type { LmPageGrid, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="page-grid">
      <h2>Page grid</h2>
      <lm-page-grid gap="md" class="demo-page-grid">
        <div class="demo-item" data-span="8">Main · 8/12</div>
        <aside class="demo-item" data-span="4">Aside · 4/12</aside>
        <div class="demo-item" data-span="4">Card · 4/12</div>
        <div class="demo-item" data-span="4">Card · 4/12</div>
        <div class="demo-item" data-span="4">Card · 4/12</div>
      </lm-page-grid>
    </section>

    <section class="section" data-page="page-grid">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="page-grid-gap" label="Gap" value="">
          <option value="">Mode default</option>
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="page-grid-span-main" label="Main span" value="8">
          <option value="4">4</option>
          <option value="6">6</option>
          <option value="8">8</option>
          <option value="12">12</option>
        </lm-select>
        <lm-select id="page-grid-span-aside" label="Aside span" value="4">
          <option value="4">4</option>
          <option value="6">6</option>
          <option value="8">8</option>
        </lm-select>
        <lm-select id="page-grid-container" label="Container" value="inline-size">
          <option value="inline-size">Inline size</option>
          <option value="none">None</option>
        </lm-select>
      </div>
      <div class="demo-page-grid" style="margin-block-start: var(--lm-space-3)">
        <lm-page-grid id="page-grid-demo">
          <div id="page-grid-main" class="demo-item" data-span="8">Main · span 8</div>
          <div id="page-grid-aside" class="demo-item" data-span="4">Aside · span 4</div>
          <div class="demo-item" data-span="4">Card · span 4</div>
          <div class="demo-item" data-span="4">Card · span 4</div>
          <div class="demo-item" data-span="4">Card · span 4</div>
        </lm-page-grid>
      </div>
      <p id="page-grid-status" class="muted">Use the viewport control in the toolbar to change mode.</p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const pageGridDemo = document.querySelector<LmPageGrid>('#page-grid-demo');
  const pageGridMain = document.querySelector<HTMLElement>('#page-grid-main');
  const pageGridAside = document.querySelector<HTMLElement>('#page-grid-aside');
  const pageGridGap = document.querySelector<LmSelect>('#page-grid-gap');
  const pageGridSpanMain = document.querySelector<LmSelect>('#page-grid-span-main');
  const pageGridSpanAside = document.querySelector<LmSelect>('#page-grid-span-aside');
  const pageGridContainer = document.querySelector<LmSelect>('#page-grid-container');
  const pageGridStatus = document.querySelector<HTMLElement>('#page-grid-status');

  function updatePageGridDemo(): void {
    if (!pageGridDemo) return;
    if (pageGridGap?.value) pageGridDemo.setAttribute('gap', pageGridGap.value);
    else pageGridDemo.removeAttribute('gap');
    pageGridDemo.container = (pageGridContainer?.value ?? 'inline-size') as LmPageGrid['container'];
    pageGridMain?.setAttribute('data-span', pageGridSpanMain?.value || '8');
    pageGridAside?.setAttribute('data-span', pageGridSpanAside?.value || '4');
    if (pageGridMain) pageGridMain.textContent = `Main · span ${pageGridSpanMain?.value || '8'}`;
    if (pageGridAside)
      pageGridAside.textContent = `Aside · span ${pageGridSpanAside?.value || '4'}`;
    if (pageGridStatus) {
      pageGridStatus.textContent = `${pageGridGap?.value || 'mode gap'} · main ${
        pageGridSpanMain?.value || '8'
      } · aside ${pageGridSpanAside?.value || '4'} · container ${pageGridDemo.container} · use the toolbar viewport control to switch mode`;
    }
  }

  for (const select of [pageGridGap, pageGridSpanMain, pageGridSpanAside, pageGridContainer]) {
    select?.addEventListener('lm-change', updatePageGridDemo);
  }
  updatePageGridDemo();
}
