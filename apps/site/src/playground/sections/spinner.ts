// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/select';
import '@lumbre-ui/components/spinner';
import type { LmSelect, LmSpinner } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="spinner">
      <h2>Spinner</h2>
      <div class="demo-controls">
        <lm-select id="spinner-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="spinner-label" label="Status message" value="default">
          <option value="default">Default (localized Loading)</option>
          <option value="Loading accounts">Loading accounts</option>
          <option value="Saving changes">Saving changes</option>
        </lm-select>
      </div>
      <div class="row" style="margin-block-start: var(--lm-space-3)">
        <lm-spinner id="spinner-demo"></lm-spinner>
        <span id="spinner-status" class="muted"></span>
      </div>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const spinnerDemo = document.querySelector<LmSpinner>('#spinner-demo');
  const spinnerSize = document.querySelector<LmSelect>('#spinner-size');
  const spinnerLabel = document.querySelector<LmSelect>('#spinner-label');
  const spinnerStatus = document.querySelector<HTMLElement>('#spinner-status');

  function updateSpinnerDemo(): void {
    if (!spinnerDemo) return;
    const label = spinnerLabel?.value === 'default' ? '' : spinnerLabel?.value || '';
    spinnerDemo.size = (spinnerSize?.value ?? 'md') as LmSpinner['size'];
    spinnerDemo.label = label;
    if (spinnerStatus) {
      spinnerStatus.textContent = `${spinnerDemo.size} · ${label || 'default Loading message'}`;
    }
  }

  for (const select of [spinnerSize, spinnerLabel]) {
    select?.addEventListener('lm-change', updateSpinnerDemo);
  }
  updateSpinnerDemo();
}
