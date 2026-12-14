// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/button';
import '@lumbre-ui/components/drawer';
import '@lumbre-ui/components/select';
import '@lumbre-ui/components/switch';
import { wireOpen, wireClose } from './shared.js';
import type { LmDrawer, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="drawer">
      <h2>Drawer</h2>
      <div class="row">
        <lm-button id="open-drawer">Open drawer</lm-button>
        <lm-button id="open-drawer-top" variant="outline">Top drawer</lm-button>
        <lm-button id="open-bottom-sheet" variant="ghost">Bottom sheet</lm-button>
      </div>
      <lm-drawer id="demo-drawer" label="Filters" placement="end">
        <div class="fields">
          <lm-switch label="Only active"></lm-switch>
          <lm-switch label="Include archived"></lm-switch>
        </div>
        <lm-button slot="footer" id="cancel-drawer" variant="ghost">Cancel</lm-button>
        <lm-button slot="footer" id="apply-drawer">Apply</lm-button>
      </lm-drawer>
      <lm-drawer id="top-drawer" label="Details" placement="top" size="lg">
        <p>Details slide from the top edge.</p>
        <lm-button slot="footer" id="close-top-drawer">Close</lm-button>
      </lm-drawer>
      <lm-drawer id="bottom-sheet" label="Details" placement="bottom">
        <p>Bottom sheets grow with their content up to the maximum height.</p>
      </lm-drawer>
    </section>

    <section class="section" data-page="drawer">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="drawer-placement" label="Placement" value="end">
          <option value="start">Start</option>
          <option value="end">End</option>
          <option value="top">Top</option>
          <option value="bottom">Bottom sheet</option>
        </lm-select>
        <lm-select id="drawer-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="drawer-label" label="Accessible name" value="Filters">
          <option value="Filters">Filters</option>
          <option value="Details">Details</option>
        </lm-select>
        <lm-select id="drawer-dismissible" label="Dismissible" value="yes">
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </lm-select>
        <lm-select id="drawer-open" label="Open" value="no">
          <option value="no">Closed</option>
          <option value="yes">Open</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3)">
        <lm-drawer id="drawer-config-demo" label="Filters" placement="end">
          <div class="fields">
            <lm-switch label="Only active"></lm-switch>
            <lm-switch label="Include archived"></lm-switch>
          </div>
          <lm-button slot="footer" id="drawer-config-close" variant="ghost">Close</lm-button>
        </lm-drawer>
      </div>
      <p id="drawer-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const drawerDemo = document.querySelector<LmDrawer>('#drawer-config-demo');
  const drawerPlacement = document.querySelector<LmSelect>('#drawer-placement');
  const drawerSize = document.querySelector<LmSelect>('#drawer-size');
  const drawerLabel = document.querySelector<LmSelect>('#drawer-label');
  const drawerDismissible = document.querySelector<LmSelect>('#drawer-dismissible');
  const drawerOpen = document.querySelector<LmSelect>('#drawer-open');
  const drawerStatus = document.querySelector<HTMLElement>('#drawer-status');

  function updateDrawerDemo(): void {
    if (!drawerDemo) return;
    drawerDemo.placement = (drawerPlacement?.value ?? 'end') as LmDrawer['placement'];
    drawerDemo.size = (drawerSize?.value ?? 'md') as LmDrawer['size'];
    drawerDemo.label = drawerLabel?.value || 'Filters';
    drawerDemo.dismissible = drawerDismissible?.value === 'yes';
    const shouldOpen = drawerOpen?.value === 'yes';
    if (shouldOpen && !drawerDemo.open) drawerDemo.show();
    else if (!shouldOpen && drawerDemo.open) drawerDemo.hide();
    if (drawerStatus && !drawerDemo.open) {
      drawerStatus.textContent = `${drawerDemo.placement} · ${drawerDemo.size} · ${
        drawerDemo.label
      } · ${drawerDemo.dismissible ? 'dismissible' : 'fixed'} · closed`;
    }
  }

  for (const select of [drawerPlacement, drawerSize, drawerLabel, drawerDismissible, drawerOpen]) {
    select?.addEventListener('lm-change', updateDrawerDemo);
  }
  updateDrawerDemo();

  drawerDemo?.addEventListener('lm-open', (event) => {
    if (drawerOpen) drawerOpen.value = 'yes';
    if (drawerStatus) {
      const detail = (event as CustomEvent<{ placement: string; size: string }>).detail;
      drawerStatus.textContent = `open · ${detail.placement} · ${detail.size}`;
    }
  });
  drawerDemo?.addEventListener('lm-close', (event) => {
    if (drawerOpen) drawerOpen.value = 'no';
    if (drawerStatus) drawerStatus.textContent = `close · ${(event as CustomEvent).detail.reason}`;
  });
  document
    .querySelector('#drawer-config-close')
    ?.addEventListener('click', () => drawerDemo?.hide());

  wireOpen('#open-drawer', '#demo-drawer');
  wireOpen('#open-drawer-top', '#top-drawer');
  wireOpen('#open-bottom-sheet', '#bottom-sheet');
  wireClose('#cancel-drawer', '#demo-drawer');
  wireClose('#apply-drawer', '#demo-drawer');
  wireClose('#close-top-drawer', '#top-drawer');
}
