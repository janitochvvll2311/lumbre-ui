// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/button';
import '@lumbre-ui/components/empty-state';
import '@lumbre-ui/components/select';
import type { LmEmptyState, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="empty-state">
      <h2>Empty state</h2>
      <div class="row">
        <lm-empty-state compact heading="No results" description="Try another search.">
          <lm-button slot="actions" variant="outline" size="sm">Clear filters</lm-button>
        </lm-empty-state>
      </div>
    </section>

    <section class="section" data-page="empty-state">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="empty-heading" label="Heading" value="No results">
          <option value="No results">No results</option>
          <option value="No items">No items</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="empty-description" label="Description" value="Try another search.">
          <option value="Try another search.">Description</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="empty-compact" label="Compact" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="empty-actions" label="Actions slot" value="yes">
          <option value="yes">Button</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="empty-icon" label="Icon slot" value="none">
          <option value="none">None</option>
          <option value="search">search</option>
          <option value="info">info</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3)">
        <lm-empty-state
          id="empty-demo"
          heading="No results"
          description="Try another search."
        ></lm-empty-state>
      </div>
      <p id="empty-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const emptyDemo = document.querySelector<LmEmptyState>('#empty-demo');
  const emptyHeading = document.querySelector<LmSelect>('#empty-heading');
  const emptyDescription = document.querySelector<LmSelect>('#empty-description');
  const emptyCompact = document.querySelector<LmSelect>('#empty-compact');
  const emptyActions = document.querySelector<LmSelect>('#empty-actions');
  const emptyIcon = document.querySelector<LmSelect>('#empty-icon');
  const emptyStatus = document.querySelector<HTMLElement>('#empty-status');

  function updateEmptyDemo(): void {
    if (!emptyDemo) return;
    emptyDemo.heading = emptyHeading?.value === 'none' ? '' : emptyHeading?.value || '';
    emptyDemo.description = emptyDescription?.value === 'none' ? '' : emptyDescription?.value || '';
    emptyDemo.compact = emptyCompact?.value === 'yes';
    emptyDemo.querySelector(':scope > [slot="actions"]')?.remove();
    emptyDemo.querySelector(':scope > [slot="icon"]')?.remove();
    if (emptyActions?.value === 'yes') {
      const button = document.createElement('lm-button');
      button.slot = 'actions';
      button.variant = 'outline';
      button.textContent = 'Clear filters';
      emptyDemo.append(button);
    }
    if (emptyIcon?.value && emptyIcon.value !== 'none') {
      const icon = document.createElement('lm-icon');
      icon.slot = 'icon';
      icon.name = emptyIcon.value;
      emptyDemo.append(icon);
    }
    if (emptyStatus) {
      emptyStatus.textContent = `${emptyDemo.heading || 'no heading'} · ${
        emptyDemo.description ? 'description' : 'no description'
      } · ${emptyDemo.compact ? 'compact' : 'comfortable'} · ${
        emptyActions?.value === 'yes' ? 'actions' : 'no actions'
      } · ${emptyIcon?.value && emptyIcon.value !== 'none' ? `${emptyIcon.value} icon` : 'no icon'}`;
    }
  }

  for (const select of [emptyHeading, emptyDescription, emptyCompact, emptyActions, emptyIcon]) {
    select?.addEventListener('lm-change', updateEmptyDemo);
  }
  updateEmptyDemo();
}
