// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/breadcrumb';
import '@lumbre-ui/components/select';
import type { LmBreadcrumb, LmBreadcrumbItem, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="breadcrumb">
      <h2>Breadcrumb</h2>
      <lm-breadcrumb>
        <lm-breadcrumb-item href="#">Home</lm-breadcrumb-item>
        <lm-breadcrumb-item href="#">Library</lm-breadcrumb-item>
        <lm-breadcrumb-item current>Data</lm-breadcrumb-item>
      </lm-breadcrumb>
    </section>

    <section class="section" data-page="breadcrumb">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="breadcrumb-label" label="Landmark name" value="Breadcrumb">
          <option value="Breadcrumb">Breadcrumb</option>
          <option value="Page path">Page path</option>
        </lm-select>
        <lm-select id="breadcrumb-separator" label="Separator" value="›">
          <option value="›">Chevron</option>
          <option value="/">Slash</option>
          <option value="·">Dot</option>
        </lm-select>
        <lm-select id="breadcrumb-auto-current" label="Auto current" value="yes">
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </lm-select>
        <lm-select id="breadcrumb-item-separator" label="Item separator" value="">
          <option value="">Default</option>
          <option value="/">Slash</option>
          <option value="·">Dot</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3)">
        <lm-breadcrumb id="breadcrumb-demo" label="Breadcrumb">
          <lm-breadcrumb-item href="#/">Home</lm-breadcrumb-item>
          <lm-breadcrumb-item id="breadcrumb-library" href="#/library">Library</lm-breadcrumb-item>
          <lm-breadcrumb-item>Data</lm-breadcrumb-item>
        </lm-breadcrumb>
      </div>
      <p id="breadcrumb-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const breadcrumbDemo = document.querySelector<LmBreadcrumb>('#breadcrumb-demo');
  const breadcrumbLibrary = document.querySelector<LmBreadcrumbItem>('#breadcrumb-library');
  const breadcrumbLabel = document.querySelector<LmSelect>('#breadcrumb-label');
  const breadcrumbSeparator = document.querySelector<LmSelect>('#breadcrumb-separator');
  const breadcrumbAutoCurrent = document.querySelector<LmSelect>('#breadcrumb-auto-current');
  const breadcrumbItemSeparator = document.querySelector<LmSelect>('#breadcrumb-item-separator');
  const breadcrumbStatus = document.querySelector<HTMLElement>('#breadcrumb-status');

  function updateBreadcrumbDemo(): void {
    if (!breadcrumbDemo) return;
    breadcrumbDemo.label = breadcrumbLabel?.value || 'Breadcrumb';
    breadcrumbDemo.separator = breadcrumbSeparator?.value || '›';
    breadcrumbDemo.autoCurrent = breadcrumbAutoCurrent?.value !== 'no';
    if (breadcrumbLibrary) breadcrumbLibrary.separator = breadcrumbItemSeparator?.value || '';
    if (breadcrumbStatus) {
      breadcrumbStatus.textContent = `${breadcrumbDemo.label} · separator ${breadcrumbDemo.separator} · ${
        breadcrumbDemo.autoCurrent ? 'auto current' : 'manual current'
      } · item ${breadcrumbLibrary?.separator || 'default'} separator`;
    }
  }

  for (const select of [
    breadcrumbLabel,
    breadcrumbSeparator,
    breadcrumbAutoCurrent,
    breadcrumbItemSeparator,
  ]) {
    select?.addEventListener('lm-change', updateBreadcrumbDemo);
  }
  updateBreadcrumbDemo();
}
