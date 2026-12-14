// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/button';
import '@lumbre-ui/components/column';
import '@lumbre-ui/components/grid';
import '@lumbre-ui/components/row';
import '@lumbre-ui/components/select';
import type { LmColumn, LmGrid, LmRow, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="layout-primitives">
      <h2>Layout primitives</h2>
      <lm-column gap="lg">
        <lm-row gap="sm">
          <strong>Cluster</strong>
          <lm-button size="sm">Save</lm-button>
          <lm-button size="sm" variant="outline">Cancel</lm-button>
          <lm-button size="sm" variant="ghost">Reset</lm-button>
        </lm-row>
        <lm-grid min="12rem" gap="sm">
          <div class="demo-item">Auto 1</div>
          <div class="demo-item">Auto 2</div>
          <div class="demo-item">Auto 3</div>
          <div class="demo-item">Auto 4</div>
        </lm-grid>
        <lm-grid columns="3" min="0" gap="sm">
          <div class="demo-item">Fixed 1</div>
          <div class="demo-item">Fixed 2</div>
          <div class="demo-item">Fixed 3</div>
        </lm-grid>
      </lm-column>
    </section>

    <section class="section" data-page="layout-primitives">
      <h2>Column</h2>
      <div class="demo-controls">
        <lm-select id="column-gap" label="Gap" value="md">
          <option value="none">None</option>
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="column-align" label="Align" value="stretch">
          <option value="start">Start</option>
          <option value="center">Center</option>
          <option value="end">End</option>
          <option value="stretch">Stretch</option>
        </lm-select>
        <lm-select id="column-justify" label="Justify" value="start">
          <option value="start">Start</option>
          <option value="center">Center</option>
          <option value="end">End</option>
          <option value="between">Between</option>
          <option value="around">Around</option>
          <option value="evenly">Evenly</option>
        </lm-select>
        <lm-select id="column-container" label="Container" value="inline-size">
          <option value="inline-size">Inline size</option>
          <option value="none">None</option>
        </lm-select>
      </div>
      <lm-column
        id="column-demo"
        gap="md"
        style="margin-block-start: var(--lm-space-3); min-block-size: 8rem"
      >
        <div class="demo-item">One</div>
        <div class="demo-item">Two</div>
        <div class="demo-item">Three</div>
      </lm-column>
      <p id="column-status" class="muted"></p>

      <h2 style="margin-block-start: var(--lm-space-6)">Row</h2>
      <div class="demo-controls">
        <lm-select id="row-gap" label="Gap" value="md">
          <option value="none">None</option>
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="row-align" label="Align" value="center">
          <option value="start">Start</option>
          <option value="center">Center</option>
          <option value="end">End</option>
          <option value="stretch">Stretch</option>
        </lm-select>
        <lm-select id="row-justify" label="Justify" value="start">
          <option value="start">Start</option>
          <option value="center">Center</option>
          <option value="end">End</option>
          <option value="between">Between</option>
          <option value="around">Around</option>
          <option value="evenly">Evenly</option>
        </lm-select>
        <lm-select id="row-container" label="Container" value="inline-size">
          <option value="inline-size">Inline size</option>
          <option value="none">None</option>
        </lm-select>
      </div>
      <lm-row id="row-demo" gap="md" style="margin-block-start: var(--lm-space-3)">
        <div class="demo-item">One</div>
        <div class="demo-item">Two</div>
        <div class="demo-item">Three</div>
      </lm-row>
      <p id="row-status" class="muted"></p>

      <h2 style="margin-block-start: var(--lm-space-6)">Grid</h2>
      <div class="demo-controls">
        <lm-select id="grid-gap" label="Gap" value="md">
          <option value="none">None</option>
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="grid-columns" label="Columns" value="0">
          <option value="0">Auto-fit</option>
          <option value="2">2</option>
          <option value="3">3</option>
        </lm-select>
        <lm-select id="grid-min" label="Min width" value="8rem">
          <option value="6rem">6 rem</option>
          <option value="8rem">8 rem</option>
          <option value="12rem">12 rem</option>
        </lm-select>
        <lm-select id="grid-container" label="Container" value="inline-size">
          <option value="inline-size">Inline size</option>
          <option value="none">None</option>
        </lm-select>
      </div>
      <lm-grid id="grid-demo" gap="md" min="8rem" style="margin-block-start: var(--lm-space-3)">
        <div class="demo-item">One</div>
        <div class="demo-item">Two</div>
        <div class="demo-item">Three</div>
        <div class="demo-item">Four</div>
      </lm-grid>
      <p id="grid-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const columnDemo = document.querySelector<LmColumn>('#column-demo');
  const columnGap = document.querySelector<LmSelect>('#column-gap');
  const columnAlign = document.querySelector<LmSelect>('#column-align');
  const columnJustify = document.querySelector<LmSelect>('#column-justify');
  const columnContainer = document.querySelector<LmSelect>('#column-container');
  const columnStatus = document.querySelector<HTMLElement>('#column-status');

  function updateColumnDemo(): void {
    if (!columnDemo) return;
    columnDemo.gap = (columnGap?.value ?? 'md') as LmColumn['gap'];
    columnDemo.align = (columnAlign?.value ?? 'stretch') as LmColumn['align'];
    columnDemo.justify = (columnJustify?.value ?? 'start') as LmColumn['justify'];
    columnDemo.container = (columnContainer?.value ?? 'inline-size') as LmColumn['container'];
    if (columnStatus) {
      columnStatus.textContent = `${columnDemo.gap} · ${columnDemo.align} · ${columnDemo.justify} · container ${columnDemo.container}`;
    }
  }

  for (const select of [columnGap, columnAlign, columnJustify, columnContainer]) {
    select?.addEventListener('lm-change', updateColumnDemo);
  }
  updateColumnDemo();

  const rowDemo = document.querySelector<LmRow>('#row-demo');
  const rowGap = document.querySelector<LmSelect>('#row-gap');
  const rowAlign = document.querySelector<LmSelect>('#row-align');
  const rowJustify = document.querySelector<LmSelect>('#row-justify');
  const rowContainer = document.querySelector<LmSelect>('#row-container');
  const rowStatus = document.querySelector<HTMLElement>('#row-status');

  function updateRowDemo(): void {
    if (!rowDemo) return;
    rowDemo.gap = (rowGap?.value ?? 'md') as LmRow['gap'];
    rowDemo.align = (rowAlign?.value ?? 'center') as LmRow['align'];
    rowDemo.justify = (rowJustify?.value ?? 'start') as LmRow['justify'];
    rowDemo.container = (rowContainer?.value ?? 'inline-size') as LmRow['container'];
    if (rowStatus) {
      rowStatus.textContent = `${rowDemo.gap} · ${rowDemo.align} · ${rowDemo.justify} · container ${rowDemo.container}`;
    }
  }

  for (const select of [rowGap, rowAlign, rowJustify, rowContainer]) {
    select?.addEventListener('lm-change', updateRowDemo);
  }
  updateRowDemo();

  const gridDemo = document.querySelector<LmGrid>('#grid-demo');
  const gridGap = document.querySelector<LmSelect>('#grid-gap');
  const gridColumns = document.querySelector<LmSelect>('#grid-columns');
  const gridMin = document.querySelector<LmSelect>('#grid-min');
  const gridContainer = document.querySelector<LmSelect>('#grid-container');
  const gridStatus = document.querySelector<HTMLElement>('#grid-status');

  function updateGridDemo(): void {
    if (!gridDemo) return;
    gridDemo.gap = (gridGap?.value ?? 'md') as LmGrid['gap'];
    gridDemo.columns = Number(gridColumns?.value || 0);
    gridDemo.min = gridMin?.value || '16rem';
    gridDemo.container = (gridContainer?.value ?? 'inline-size') as LmGrid['container'];
    if (gridStatus) {
      gridStatus.textContent = `${gridDemo.gap} · ${
        gridDemo.columns ? `${gridDemo.columns} fixed columns` : `auto-fit from ${gridDemo.min}`
      } · container ${gridDemo.container}`;
    }
  }

  for (const select of [gridGap, gridColumns, gridMin, gridContainer]) {
    select?.addEventListener('lm-change', updateGridDemo);
  }
  updateGridDemo();
}
