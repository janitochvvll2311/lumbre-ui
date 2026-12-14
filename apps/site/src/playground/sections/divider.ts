// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/column';
import '@lumbre-ui/components/divider';
import '@lumbre-ui/components/row';
import '@lumbre-ui/components/select';
import type { LmDivider, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="divider">
      <h2>Divider</h2>
      <div class="demo-controls">
        <lm-select id="divider-orientation" label="Orientation" value="horizontal">
          <option value="horizontal">Horizontal</option>
          <option value="vertical">Vertical</option>
        </lm-select>
        <lm-select id="divider-decorative" label="Decorative" value="no">
          <option value="no">No (separator)</option>
          <option value="yes">Yes (presentation)</option>
        </lm-select>
        <lm-select id="divider-thickness" label="Thickness" value="1px">
          <option value="1px">1 px</option>
          <option value="2px">2 px</option>
          <option value="4px">4 px</option>
        </lm-select>
      </div>
      <div class="divider-stage" id="divider-stage" data-orientation="horizontal">
        <span>Section above</span>
        <lm-divider id="divider-demo"></lm-divider>
        <span>Section below</span>
      </div>
      <p id="divider-status" class="muted" style="margin-block-start: var(--lm-space-3)"></p>
      <lm-column gap="md">
        <span>Section above</span>
        <lm-divider></lm-divider>
        <span>Section below</span>
        <lm-row gap="sm">
          <span>Inbox</span>
          <lm-divider vertical></lm-divider>
          <span>Archive</span>
          <lm-divider vertical></lm-divider>
          <span>Trash</span>
        </lm-row>
      </lm-column>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const dividerDemo = document.querySelector<LmDivider>('#divider-demo');
  const dividerStage = document.querySelector<HTMLElement>('#divider-stage');
  const dividerOrientation = document.querySelector<LmSelect>('#divider-orientation');
  const dividerDecorative = document.querySelector<LmSelect>('#divider-decorative');
  const dividerThickness = document.querySelector<LmSelect>('#divider-thickness');
  const dividerStatus = document.querySelector<HTMLElement>('#divider-status');

  function updateDividerDemo(): void {
    if (!dividerDemo) return;
    const orientation = dividerOrientation?.value === 'vertical' ? 'vertical' : 'horizontal';
    const decorative = dividerDecorative?.value === 'yes';
    const thickness = dividerThickness?.value || '1px';
    dividerDemo.vertical = orientation === 'vertical';
    dividerDemo.decorative = decorative;
    dividerDemo.style.setProperty('--lm-divider-thickness', thickness);
    if (dividerStage) dividerStage.dataset.orientation = orientation;
    if (dividerStatus) {
      dividerStatus.textContent = `${orientation} · ${
        decorative ? 'presentation (decorative)' : 'separator'
      } · ${thickness}`;
    }
  }

  for (const select of [dividerOrientation, dividerDecorative, dividerThickness]) {
    select?.addEventListener('lm-change', updateDividerDemo);
  }
  updateDividerDemo();
}
