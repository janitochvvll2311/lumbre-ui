// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/column';
import '@lumbre-ui/components/pagination';
import '@lumbre-ui/components/select';
import type { LmPagination, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="pagination">
      <h2>Pagination</h2>
      <lm-column gap="sm">
        <lm-pagination id="pagination-demo" total="12" page="6"></lm-pagination>
        <span id="pagination-value" class="muted">Page 6 of 12</span>
      </lm-column>
    </section>

    <section class="section" data-page="pagination">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="pagination-page" label="Page" value="6">
          <option value="1">1</option>
          <option value="6">6</option>
          <option value="12">12</option>
          <option value="99">99 (clamped)</option>
        </lm-select>
        <lm-select id="pagination-total" label="Total" value="12">
          <option value="5">5</option>
          <option value="12">12</option>
          <option value="40">40</option>
        </lm-select>
        <lm-select id="pagination-siblings" label="Siblings" value="1">
          <option value="0">0</option>
          <option value="1">1</option>
          <option value="2">2</option>
        </lm-select>
        <lm-select id="pagination-boundary" label="Boundary" value="1">
          <option value="0">0</option>
          <option value="1">1</option>
          <option value="2">2</option>
        </lm-select>
        <lm-select id="pagination-disabled" label="Disabled" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="pagination-label" label="Landmark name" value="Pages">
          <option value="Pages">Pages</option>
          <option value="Results pages">Results pages</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3)">
        <lm-pagination id="pagination-config-demo" total="12" page="6"></lm-pagination>
      </div>
      <p id="pagination-config-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const paginationDemo = document.querySelector<LmPagination>('#pagination-config-demo');
  const paginationPage = document.querySelector<LmSelect>('#pagination-page');
  const paginationTotal = document.querySelector<LmSelect>('#pagination-total');
  const paginationSiblings = document.querySelector<LmSelect>('#pagination-siblings');
  const paginationBoundary = document.querySelector<LmSelect>('#pagination-boundary');
  const paginationDisabled = document.querySelector<LmSelect>('#pagination-disabled');
  const paginationConfigLabel = document.querySelector<LmSelect>('#pagination-label');
  const paginationConfigStatus = document.querySelector<HTMLElement>('#pagination-config-status');

  function updatePaginationDemo(): void {
    if (!paginationDemo) return;
    paginationDemo.total = Number(paginationTotal?.value || 12);
    paginationDemo.page = Number(paginationPage?.value || 1);
    paginationDemo.siblings = Number(paginationSiblings?.value || 1);
    paginationDemo.boundary = Number(paginationBoundary?.value || 1);
    paginationDemo.disabled = paginationDisabled?.value === 'yes';
    paginationDemo.label = paginationConfigLabel?.value || 'Pages';
    if (paginationConfigStatus) {
      const requested = Number(paginationPage?.value || 1);
      const shownPage = Math.min(Math.max(requested, 1), paginationDemo.total);
      paginationConfigStatus.textContent = `page ${shownPage}/${paginationDemo.total} · ${
        paginationDemo.siblings
      } siblings · ${paginationDemo.boundary} boundary · ${
        paginationDemo.disabled ? 'disabled' : 'enabled'
      } · ${paginationDemo.label} · ${paginationDemo.items.length} items`;
    }
  }

  for (const select of [
    paginationPage,
    paginationTotal,
    paginationSiblings,
    paginationBoundary,
    paginationDisabled,
    paginationConfigLabel,
  ]) {
    select?.addEventListener('lm-change', updatePaginationDemo);
  }
  updatePaginationDemo();

  const pagination = document.querySelector<HTMLElement>('#pagination-demo');
  const paginationValue = document.querySelector<HTMLElement>('#pagination-value');
  pagination?.addEventListener('lm-change', (event) => {
    const detail = (event as CustomEvent<{ page: number }>).detail;
    if (paginationValue) paginationValue.textContent = `Page ${detail.page} of 12`;
  });
}
