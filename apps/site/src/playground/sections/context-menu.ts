// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/menu';
import '@lumbre-ui/components/select';
import type { LmMenu, LmMenuItem, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="context-menu">
      <h2>Context menu</h2>
      <div class="demo-controls">
        <lm-select id="context-presentation" label="Presentation" value="auto">
          <option value="auto">Auto</option>
          <option value="popover">Popover</option>
          <option value="sheet">Sheet</option>
        </lm-select>
        <lm-select id="context-placement" label="Placement" value="bottom-start">
          <option value="bottom-start">bottom-start</option>
          <option value="right-start">right-start</option>
          <option value="left-start">left-start</option>
          <option value="top-start">top-start</option>
        </lm-select>
        <lm-select id="context-submenu" label="Submenu levels" value="one">
          <option value="none">None</option>
          <option value="one">One level</option>
          <option value="two">Two levels</option>
        </lm-select>
        <lm-select id="context-disabled" label="Disabled items" value="one">
          <option value="none">No disabled item</option>
          <option value="one">Archive disabled</option>
        </lm-select>
      </div>
      <p id="context-status" class="muted" style="margin-block-start: var(--lm-space-3)"></p>
      <p class="muted">Right-click anywhere inside the zone to open the menu at the pointer.</p>
      <div id="context-zone" class="context-zone" tabindex="0">
        Right-click in this area
      </div>
      <lm-menu id="context-menu" aria-label="Context actions">
        <lm-menu-item>Duplicate</lm-menu-item>
        <lm-menu-item>
          Arrange
          <lm-menu slot="submenu" placement="right-start" aria-label="Arrange actions">
            <lm-menu-item>Bring to front</lm-menu-item>
            <lm-menu-item>Bring forward</lm-menu-item>
            <lm-menu-item>Send backward</lm-menu-item>
            <lm-menu-item>Send to back</lm-menu-item>
            <lm-menu-item>Align left</lm-menu-item>
            <lm-menu-item>Align center</lm-menu-item>
            <lm-menu-item>Align right</lm-menu-item>
            <lm-menu-item>Distribute evenly</lm-menu-item>
          </lm-menu>
        </lm-menu-item>
        <lm-menu-item>Rename</lm-menu-item>
        <lm-menu-item disabled>Archive</lm-menu-item>
      </lm-menu>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const contextMenu = document.querySelector<LmMenu>('#context-menu');
  const contextPresentation = document.querySelector<LmSelect>('#context-presentation');
  const contextPlacement = document.querySelector<LmSelect>('#context-placement');
  const contextSubmenu = document.querySelector<LmSelect>('#context-submenu');
  const contextDisabled = document.querySelector<LmSelect>('#context-disabled');
  const contextStatus = document.querySelector<HTMLElement>('#context-status');

  function createMenuItem(
    label: string,
    options: { disabled?: boolean; submenu?: LmMenu } = {},
  ): LmMenuItem {
    const item = document.createElement('lm-menu-item') as LmMenuItem;
    item.textContent = label;
    item.disabled = options.disabled ?? false;
    if (options.submenu) {
      options.submenu.slot = 'submenu';
      item.append(options.submenu);
    }
    return item;
  }

  function createSubmenu(label: string, items: HTMLElement[]): LmMenu {
    const menu = document.createElement('lm-menu') as LmMenu;
    menu.placement = 'right-start';
    menu.ariaLabel = label;
    menu.append(...items);
    return menu;
  }

  function contextMenuItems(): HTMLElement[] {
    const alignItems = ['Align left', 'Align center', 'Align right', 'Distribute evenly'].map(
      (label) => createMenuItem(label),
    );
    const arrangeItems = ['Bring to front', 'Bring forward', 'Send backward', 'Send to back'].map(
      (label) => createMenuItem(label),
    );
    if ((contextSubmenu?.value ?? 'one') === 'two') {
      arrangeItems.push(
        createMenuItem('More', { submenu: createSubmenu('More actions', alignItems) }),
      );
    }
    const items: HTMLElement[] = [createMenuItem('Duplicate')];
    if ((contextSubmenu?.value ?? 'one') !== 'none') {
      items.push(
        createMenuItem('Arrange', { submenu: createSubmenu('Arrange actions', arrangeItems) }),
      );
    }
    items.push(createMenuItem('Rename'));
    items.push(createMenuItem('Archive', { disabled: contextDisabled?.value === 'one' }));
    return items;
  }

  function updateContextMenuDemo(): void {
    if (!contextMenu) return;
    contextMenu.presentation = (contextPresentation?.value ?? 'auto') as LmMenu['presentation'];
    contextMenu.placement = (contextPlacement?.value ?? 'bottom-start') as LmMenu['placement'];
    contextMenu.replaceChildren(...contextMenuItems());
    if (contextStatus) {
      contextStatus.textContent = `${contextMenu.presentation} · ${contextMenu.placement} · ${
        contextSubmenu?.value ?? 'one'
      } submenu · ${contextDisabled?.value === 'one' ? 'one disabled item' : 'no disabled items'}`;
    }
  }

  for (const select of [contextPresentation, contextPlacement, contextSubmenu, contextDisabled]) {
    select?.addEventListener('lm-change', updateContextMenuDemo);
  }
  updateContextMenuDemo();

  contextMenu?.addEventListener('lm-open', (event) => {
    if (contextStatus)
      contextStatus.textContent = `open · ${(event as CustomEvent).detail.presentation}`;
  });
  contextMenu?.addEventListener('lm-close', (event) => {
    if (contextStatus)
      contextStatus.textContent = `close · ${(event as CustomEvent).detail.presentation}`;
  });

  const contextZone = document.querySelector<HTMLElement>('#context-zone');
  contextZone?.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    contextMenu?.show({ x: event.clientX, y: event.clientY });
  });
  contextZone?.addEventListener('keydown', (event) => {
    if (event.key !== 'ContextMenu' && !(event.shiftKey && event.key === 'F10')) return;
    event.preventDefault();
    const rect = contextZone.getBoundingClientRect();
    contextMenu?.show({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
  });
}
