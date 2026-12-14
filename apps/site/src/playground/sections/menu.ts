// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/button';
import '@lumbre-ui/components/menu';
import '@lumbre-ui/components/select';
import type { LmMenu, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="menu">
      <h2>Menu</h2>
      <div class="demo-controls">
        <lm-select id="menu-presentation" label="Presentation" value="auto">
          <option value="auto">Auto</option>
          <option value="popover">Popover</option>
          <option value="sheet">Sheet</option>
        </lm-select>
        <lm-select id="menu-placement" label="Placement" value="bottom-start">
          <option value="bottom-start">bottom-start</option>
          <option value="bottom-end">bottom-end</option>
          <option value="top-start">top-start</option>
          <option value="top-end">top-end</option>
          <option value="right-start">right-start</option>
          <option value="left-start">left-start</option>
        </lm-select>
        <lm-select id="menu-disabled" label="Disabled" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="menu-label" label="Accessible name" value="Actions">
          <option value="Actions">Actions</option>
          <option value="More actions">More actions</option>
        </lm-select>
      </div>
      <p id="menu-status" class="muted" style="margin-block-start: var(--lm-space-3)"></p>
      <div class="row" style="margin-block-start: var(--lm-space-3)">
        <lm-menu id="menu-demo">
          <lm-button slot="trigger" variant="outline">Actions</lm-button>
          <lm-menu-item href="#menu-profile">Profile</lm-menu-item>
          <lm-menu-item>
            More
            <lm-menu slot="submenu" placement="right-start">
              <lm-menu-item href="#menu-settings">Settings</lm-menu-item>
              <lm-menu-item href="#menu-help">Help</lm-menu-item>
            </lm-menu>
          </lm-menu-item>
          <lm-menu-item href="#menu-archive" disabled>Archive</lm-menu-item>
        </lm-menu>
        <lm-menu presentation="sheet" aria-label="Sheet actions">
          <lm-button slot="trigger" variant="ghost">Sheet menu</lm-button>
          <lm-menu-item href="#menu-sheet-one">First action</lm-menu-item>
          <lm-menu-item href="#menu-sheet-two">Second action</lm-menu-item>
        </lm-menu>
      </div>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const menuDemo = document.querySelector<LmMenu>('#menu-demo');
  const menuPresentation = document.querySelector<LmSelect>('#menu-presentation');
  const menuPlacement = document.querySelector<LmSelect>('#menu-placement');
  const menuDisabled = document.querySelector<LmSelect>('#menu-disabled');
  const menuLabel = document.querySelector<LmSelect>('#menu-label');
  const menuStatus = document.querySelector<HTMLElement>('#menu-status');

  function updateMenuDemo(): void {
    if (!menuDemo) return;
    menuDemo.presentation = (menuPresentation?.value ?? 'auto') as LmMenu['presentation'];
    menuDemo.placement = (menuPlacement?.value ?? 'bottom-start') as LmMenu['placement'];
    menuDemo.disabled = menuDisabled?.value === 'yes';
    menuDemo.ariaLabel = menuLabel?.value || 'Actions';
    if (menuStatus) {
      menuStatus.textContent = `${menuDemo.presentation} · ${menuDemo.placement} · ${
        menuDemo.disabled ? 'disabled' : 'enabled'
      } · ${menuDemo.ariaLabel}`;
    }
  }

  for (const select of [menuPresentation, menuPlacement, menuDisabled, menuLabel]) {
    select?.addEventListener('lm-change', updateMenuDemo);
  }
  updateMenuDemo();

  menuDemo?.addEventListener('lm-open', (event) => {
    if (menuStatus) menuStatus.textContent = `open · ${(event as CustomEvent).detail.presentation}`;
  });
  menuDemo?.addEventListener('lm-close', (event) => {
    if (menuStatus)
      menuStatus.textContent = `close · ${(event as CustomEvent).detail.presentation}`;
  });
}
