// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/button';
import '@lumbre-ui/components/icon';
import '@lumbre-ui/components/select';
import '@lumbre-ui/components/window';
import type {
  LmIcon,
  LmPanel,
  LmPanelGroup,
  LmPanelZone,
  LmSelect,
  LmWindow,
} from '@lumbre-ui/components';

let dockListenersWired = false;

const markup = `
    <section class="section" data-page="floating-window">
      <h2>Floating window</h2>
      <div class="row">
        <lm-button id="open-window">Open inspector</lm-button>
        <lm-button id="open-console-window" variant="outline">Open console</lm-button>
        <lm-button id="open-panel-window" variant="ghost">Open panel window</lm-button>
        <lm-button id="open-tabs-window" variant="ghost">Open tabs window</lm-button>
      </div>
      <lm-window id="demo-window" width="360" height="240">
        <span slot="header" class="window-heading">
          <lm-icon name="search"></lm-icon>
          Inspector
        </span>
        <lm-button slot="actions" size="sm" variant="ghost">Pin</lm-button>
        <p>Drag the header to move the window.</p>
        <p>Resize it from any edge or corner. Minimize both windows to see them stack.</p>
      </lm-window>
      <lm-window id="demo-console" heading="Console" width="320" height="200">
        <span slot="header" class="window-heading">
          <lm-icon name="info"></lm-icon>
          Console
        </span>
        <p>Minimized windows dock at the bottom and stack horizontally.</p>
      </lm-window>
    </section>

    <section class="section" data-page="floating-window">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="window-open" label="Open" value="no">
          <option value="no">Closed</option>
          <option value="yes">Open</option>
        </lm-select>
        <lm-select id="window-heading" label="Heading" value="Inspector">
          <option value="Inspector">Inspector</option>
          <option value="Console">Console</option>
          <option value="">None (aria-label)</option>
        </lm-select>
        <lm-select id="window-width" label="Width" value="360">
          <option value="280">280 px</option>
          <option value="360">360 px</option>
          <option value="480">480 px</option>
        </lm-select>
        <lm-select id="window-height" label="Height" value="240">
          <option value="180">180 px</option>
          <option value="240">240 px</option>
          <option value="320">320 px</option>
        </lm-select>
        <lm-select id="window-controls" label="Controls" value="all">
          <option value="all">All enabled</option>
          <option value="no-close">No close</option>
          <option value="no-resize">No resize</option>
          <option value="no-move">No move</option>
          <option value="fixed">Fixed panel</option>
        </lm-select>
        <lm-select id="window-no-header" label="No header" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="window-maximized" label="Maximized" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="window-minimized" label="Minimized" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
      </div>
      <div class="row" style="margin-block-start: var(--lm-space-3)">
        <button id="window-center" type="button">Center window</button>
      </div>
      <p id="window-status" class="muted"></p>
      <lm-window id="window-config-demo" heading="Inspector" width="360" height="240">
        <p>Drag the header to move this window. Resize it from any edge or corner.</p>
      </lm-window>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const windowDemo = document.querySelector<LmWindow>('#window-config-demo');
  const windowOpen = document.querySelector<LmSelect>('#window-open');
  const windowHeading = document.querySelector<LmSelect>('#window-heading');
  const windowWidth = document.querySelector<LmSelect>('#window-width');
  const windowHeight = document.querySelector<LmSelect>('#window-height');
  const windowControls = document.querySelector<LmSelect>('#window-controls');
  const windowNoHeader = document.querySelector<LmSelect>('#window-no-header');
  const windowMaximized = document.querySelector<LmSelect>('#window-maximized');
  const windowMinimized = document.querySelector<LmSelect>('#window-minimized');
  const windowStatus = document.querySelector<HTMLElement>('#window-status');

  function updateWindowDemo(): void {
    if (!windowDemo) return;
    const controls = windowControls?.value ?? 'all';
    windowDemo.width = Number(windowWidth?.value || 360);
    windowDemo.height = Number(windowHeight?.value || 240);
    windowDemo.heading = windowHeading?.value ?? '';
    windowDemo.label = windowDemo.heading ? '' : 'Drawing tools';
    windowDemo.closable = controls !== 'no-close' && controls !== 'fixed';
    windowDemo.resizable = controls !== 'no-resize' && controls !== 'fixed';
    windowDemo.movable = controls !== 'no-move' && controls !== 'fixed';
    windowDemo.maximizable = controls !== 'fixed';
    windowDemo.minimizable = controls !== 'fixed';
    windowDemo.noHeader = windowNoHeader?.value === 'yes';
    windowDemo.maximized = windowMaximized?.value === 'yes';
    windowDemo.minimized = windowMinimized?.value === 'yes';
    const shouldOpen = windowOpen?.value === 'yes';
    if (shouldOpen && !windowDemo.open) {
      windowDemo.center();
      windowDemo.open = true;
    } else if (!shouldOpen && windowDemo.open) {
      windowDemo.close();
    }
    if (windowStatus) {
      windowStatus.textContent = `${windowDemo.open ? 'open' : 'closed'} · ${
        windowDemo.heading || windowDemo.label
      } · ${windowDemo.width}×${windowDemo.height} · ${
        windowDemo.maximized ? 'maximized' : windowDemo.minimized ? 'minimized' : 'normal'
      } · ${controls} · ${windowDemo.noHeader ? 'no header' : 'header'}`;
    }
  }

  for (const select of [
    windowOpen,
    windowHeading,
    windowWidth,
    windowHeight,
    windowControls,
    windowNoHeader,
    windowMaximized,
    windowMinimized,
  ]) {
    select?.addEventListener('lm-change', updateWindowDemo);
  }
  updateWindowDemo();

  document.querySelector('#window-center')?.addEventListener('click', () => {
    windowDemo?.center();
  });
  windowDemo?.addEventListener('lm-move', () => {
    if (windowStatus) {
      windowStatus.textContent = `moved · ${Math.round(windowDemo.x)} / ${Math.round(windowDemo.y)}`;
    }
  });
  windowDemo?.addEventListener('lm-resize', (event) => {
    if (windowStatus) {
      const detail = (event as CustomEvent<{ width: number; height: number }>).detail;
      windowStatus.textContent = `resized · ${Math.round(detail.width)}×${Math.round(detail.height)}`;
    }
  });
  windowDemo?.addEventListener('lm-close', () => {
    if (windowOpen) windowOpen.value = 'no';
    updateWindowDemo();
  });

  const demoWindow = document.querySelector<LmWindow>('#demo-window');
  const demoConsole = document.querySelector<LmWindow>('#demo-console');
  interface DetachedHeadingNode {
    node: Element;
    slot: string | null;
    temporary?: boolean;
  }

  interface DetachedPanelInfo {
    panel: LmPanel;
    noHeader: boolean;
    panelMode: LmPanel['panelMode'];
    heading: DetachedHeadingNode[];
    wrapper: HTMLElement | null;
  }

  const detachedPanels = new WeakMap<LmWindow, DetachedPanelInfo>();

  function releasePanelHeading(panel: LmPanel, returnTo?: Element | null): void {
    const zone =
      returnTo?.localName === 'lm-panel-zone'
        ? (returnTo as LmPanelZone)
        : panel.parentElement?.localName === 'lm-panel-zone'
          ? (panel.parentElement as LmPanelZone)
          : null;
    zone?.releasePanel(panel.name);
  }

  function adoptPanelHeading(
    windowElement: LmWindow,
    panel: LmPanel,
  ): { heading: DetachedHeadingNode[]; wrapper: HTMLElement | null } {
    const nodes = Array.from(panel.children).filter(
      (node): node is HTMLElement =>
        node instanceof HTMLElement &&
        (node.getAttribute('slot') === 'header' ||
          node.getAttribute('slot') === 'icon' ||
          node.getAttribute('slot') === 'actions'),
    );
    const records: DetachedHeadingNode[] = nodes.map((node) => ({
      node,
      slot: node.getAttribute('slot'),
    }));
    const headingNodes = nodes.filter((node) => node.getAttribute('slot') !== 'actions');

    if (panel.icon && !headingNodes.some((node) => node.getAttribute('slot') === 'icon')) {
      const icon = document.createElement('lm-icon') as LmIcon;
      icon.setAttribute('name', panel.icon);
      headingNodes.unshift(icon);
      records.push({ node: icon, slot: null, temporary: true });
    }

    let wrapper: HTMLElement | null = null;
    if (headingNodes.length > 0) {
      wrapper = document.createElement('span');
      wrapper.className = 'window-panel-heading';
      wrapper.setAttribute('slot', 'header');
      for (const node of headingNodes) {
        node.removeAttribute('slot');
        wrapper.append(node);
      }
      windowElement.append(wrapper);
    }

    for (const node of nodes) {
      if (node.getAttribute('slot') !== 'actions') continue;
      windowElement.append(node);
    }

    return { heading: records, wrapper };
  }

  function openDetachedWindow(
    panel: LmPanel,
    returnTo?: Element | null,
    clientX?: number,
    clientY?: number,
    group?: Element | null,
  ): void {
    const parent = panel.parentElement;
    const noHeader = panel.noHeader;
    const panelMode = panel.panelMode;
    const windowElement = document.createElement('lm-window') as LmWindow;
    windowElement.open = true;
    windowElement.heading = panel.heading || panel.name || 'Panel';
    windowElement.width = 360;
    windowElement.height = 260;
    if (clientX != null && clientY != null) {
      windowElement.x = clientX + 12;
      windowElement.y = clientY + 12;
    }

    releasePanelHeading(panel, returnTo);
    const { heading, wrapper } = adoptPanelHeading(windowElement, panel);
    panel.noHeader = true;
    panel.panelMode = 'window';
    panel.selected = true;
    windowElement.append(panel);
    document.body.append(windowElement);
    detachedPanels.set(windowElement, { panel, noHeader, panelMode, heading, wrapper });
    windowElement.addEventListener('lm-close', () => {
      restoreDetachedState(windowElement, [panel]);
      const destination = detachedDestination(returnTo, parent, group);
      if (destination) destination.append(panel);
      else panel.remove();
      windowElement.remove();
    });
  }

  /**
   * The source zone may have been removed by the ancestor while the panel lived
   * in a floating window. Restore into the first live zone of the group, or into
   * a fresh section when the group has none left.
   */
  function detachedDestination(
    returnTo?: Element | null,
    parent?: Element | null,
    group?: Element | null,
  ): Element | null {
    for (const element of [returnTo, parent]) {
      if (element?.isConnected && element.localName === 'lm-panel-zone') return element;
    }
    if (!group?.isConnected) return null;
    const zone = group.querySelector('lm-panel-zone');
    if (zone) return zone;

    const created = document.createElement('lm-panel-zone') as LmPanelZone;
    created.name = `restored-${Date.now()}`;
    created.label = 'Restored';
    group.append(created);
    return created;
  }

  type ZoneTarget = Element & {
    select?(name: string): void;
    size?: number;
    relocatable?: boolean;
  };
  type DockSide = 'left' | 'right' | 'top' | 'bottom';
  interface DockAction {
    zone: ZoneTarget;
    side: DockSide | null;
  }

  let previewWindow: LmWindow | null = null;
  let previewAction: DockAction | null = null;
  let dockTimer: ReturnType<typeof setTimeout> | null = null;
  let armedWindow: LmWindow | null = null;
  let armedAction: DockAction | null = null;
  const DOCK_QUIET_MS = 50;

  function clearDockTimer(): void {
    if (dockTimer) clearTimeout(dockTimer);
    dockTimer = null;
    armedWindow = null;
    armedAction = null;
  }

  function windowPanels(windowElement: LmWindow): LmPanel[] {
    return [...windowElement.querySelectorAll<LmPanel>('lm-panel')];
  }

  function zoneAtPoint(x: number, y: number, windowElement: LmWindow): ZoneTarget | null {
    for (const zone of document.querySelectorAll<ZoneTarget>('lm-panel-zone')) {
      if (windowElement.contains(zone)) continue;
      const rect = zone.getBoundingClientRect();
      if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) return zone;
    }
    return null;
  }

  function actionAt(
    windowElement: LmWindow,
    clientX?: number,
    clientY?: number,
  ): DockAction | null {
    const rect = windowElement.getBoundingClientRect();
    const x = clientX ?? rect.left + windowElement.width / 2;
    const y = clientY ?? rect.top + Math.min(24, windowElement.height / 2);
    const zone = zoneAtPoint(x, y, windowElement);
    if (!zone) return null;

    const zoneRect = zone.getBoundingClientRect();
    if (zoneRect.width <= 0 || zoneRect.height <= 0) return { zone, side: null };
    const distances = [
      { side: 'left' as const, value: (x - zoneRect.left) / zoneRect.width },
      { side: 'right' as const, value: (zoneRect.right - x) / zoneRect.width },
      { side: 'top' as const, value: (y - zoneRect.top) / zoneRect.height },
      { side: 'bottom' as const, value: (zoneRect.bottom - y) / zoneRect.height },
    ].sort((a, b) => a.value - b.value);
    const nearest = distances[0];
    return { zone, side: nearest && nearest.value <= 0.25 ? nearest.side : null };
  }

  function clearDockPreview(): void {
    if (previewAction) {
      previewAction.zone.removeAttribute('data-drop-target');
      previewAction.zone.removeAttribute('data-drop-split');
    }
    previewWindow = null;
    previewAction = null;
  }

  function showDockPreview(windowElement: LmWindow, action: DockAction | null): void {
    if (
      previewWindow === windowElement &&
      previewAction?.zone === action?.zone &&
      previewAction?.side === action?.side
    ) {
      return;
    }
    clearDockPreview();
    previewWindow = windowElement;
    previewAction = action;
    if (!action) return;
    if (action.side) action.zone.setAttribute('data-drop-split', action.side);
    else action.zone.setAttribute('data-drop-target', '');
  }

  function restoreDetachedState(windowElement: LmWindow, panels: LmPanel[]): void {
    const info = detachedPanels.get(windowElement);
    if (!info || !panels.includes(info.panel)) return;

    for (const { node, slot, temporary } of info.heading) {
      if (temporary) {
        node.remove();
        continue;
      }
      if (slot) node.setAttribute('slot', slot);
      else node.removeAttribute('slot');
      info.panel.append(node);
    }
    info.wrapper?.remove();
    info.panel.noHeader = info.noHeader;
    info.panel.panelMode = info.panelMode;
    detachedPanels.delete(windowElement);
  }

  function splitZoneForPanels(
    zone: ZoneTarget,
    side: DockSide,
    panels: LmPanel[],
    windowElement: LmWindow,
  ): void {
    const parent = zone.parentElement;
    if (!parent) return;
    const group = document.createElement('lm-panel-group') as LmPanelGroup;
    const newZone = document.createElement('lm-panel-zone') as LmPanelZone;
    const originalSize = zone.size ?? Number.NaN;
    const horizontal = side === 'left' || side === 'right';

    group.orientation = horizontal ? 'horizontal' : 'vertical';
    group.autoCreated = true;
    group.size = Number.isFinite(originalSize) ? originalSize : 50;
    newZone.name = `floating-${Date.now()}`;
    newZone.label = panels[0]?.heading || 'Floating';
    newZone.autoCreated = true;
    newZone.size = 50;
    newZone.relocatable = zone.relocatable ?? false;
    zone.size = 50;

    zone.replaceWith(group);
    group.append(zone);
    if (side === 'left' || side === 'top') group.insertBefore(newZone, zone);
    else group.append(newZone);

    restoreDetachedState(windowElement, panels);
    for (const panel of panels) newZone.append(panel);
    newZone.select(panels[0]!.name);
    windowElement.remove();
  }

  function commitWindowDock(windowElement: LmWindow, action: DockAction | null): void {
    const panels = windowPanels(windowElement);
    if (!action || panels.length === 0) return;
    if (action.side) {
      splitZoneForPanels(action.zone, action.side, panels, windowElement);
      return;
    }

    restoreDetachedState(windowElement, panels);
    for (const panel of panels) action.zone.append(panel);
    action.zone.select?.(panels[0]!.name);
    windowElement.remove();
  }

  if (!dockListenersWired) {
    dockListenersWired = true;

    document.addEventListener('lm-drag', (event) => {
      if (!(event.target instanceof HTMLElement) || event.target.localName !== 'lm-window') return;
      const windowElement = event.target as LmWindow;
      clearDockTimer();
      clearDockPreview();
      if (windowPanels(windowElement).length === 0) {
        return;
      }
      const detail = (event as CustomEvent<{ clientX: number; clientY: number }>).detail;
      const action = actionAt(windowElement, detail?.clientX, detail?.clientY);
      if (!action) {
        return;
      }

      // Automatic docking waits for the window to stay still. Dragging to
      // reposition must not arm a drop.
      dockTimer = setTimeout(() => {
        if (!windowElement.isConnected) return;
        armedWindow = windowElement;
        armedAction = action;
        showDockPreview(windowElement, action);
      }, DOCK_QUIET_MS);
    });

    document.addEventListener('lm-move', (event) => {
      if (!(event.target instanceof HTMLElement) || event.target.localName !== 'lm-window') return;
      const windowElement = event.target as LmWindow;
      const action = armedWindow === windowElement ? armedAction : null;
      clearDockTimer();
      clearDockPreview();
      commitWindowDock(windowElement, action);
    });

    document.addEventListener('lm-panel-detach', (event) => {
      const detail = (
        event as CustomEvent<{
          name?: string;
          from?: string;
          panel?: LmPanel;
          clientX?: number;
          clientY?: number;
        }>
      ).detail;
      const panel =
        detail?.panel ??
        (event
          .composedPath()
          .find(
            (node): node is LmPanel => node instanceof HTMLElement && node.localName === 'lm-panel',
          ) as LmPanel | undefined);
      if (!panel) return;

      const group = event.target instanceof Element ? event.target.closest('lm-panel-group') : null;
      const sourceZone =
        group && detail?.from
          ? [...group.querySelectorAll('lm-panel-zone')].find(
              (zone) => zone.getAttribute('name') === detail.from,
            )
          : panel.parentElement?.localName === 'lm-panel-zone'
            ? panel.parentElement
            : null;
      openDetachedWindow(panel, sourceZone, detail?.clientX, detail?.clientY, group);
    });
  }

  document.querySelector('#open-window')?.addEventListener('click', () => {
    if (demoWindow) demoWindow.open = true;
  });
  document.querySelector('#open-console-window')?.addEventListener('click', () => {
    if (demoConsole) demoConsole.open = true;
  });

  function openPanelWindowDemo(): void {
    const windowElement = document.createElement('lm-window') as LmWindow;
    windowElement.open = true;
    windowElement.heading = 'Detached panel';
    windowElement.width = 320;
    windowElement.height = 220;
    const panel = document.createElement('lm-panel') as LmPanel;
    panel.name = `floating-${Date.now()}`;
    panel.heading = 'Detached panel';
    panel.innerHTML = '<p>Drag this window over a panel zone to dock it.</p>';
    windowElement.append(panel);
    document.body.append(windowElement);
  }

  document.querySelector('#open-panel-window')?.addEventListener('click', openPanelWindowDemo);

  let tabsWindowCount = 0;

  function openTabsWindowDemo(): void {
    const id = ++tabsWindowCount;
    const windowElement = document.createElement('lm-window') as LmWindow;
    windowElement.classList.add('tabbed-window');
    windowElement.open = true;
    windowElement.heading = 'Tabbed window';
    windowElement.width = 420;
    windowElement.height = 300;

    const group = document.createElement('lm-panel-group') as LmPanelGroup;
    group.relocatable = true;
    const zone = document.createElement('lm-panel-zone') as LmPanelZone;
    zone.name = `window-zone-${id}`;
    zone.label = 'Window tabs';

    for (const [index, title] of ['Overview', 'Details', 'Activity'].entries()) {
      const panel = document.createElement('lm-panel') as LmPanel;
      panel.name = `window-${id}-panel-${index}`;
      panel.heading = title;
      panel.closable = true;
      panel.innerHTML = `<p>${title} panel inside a floating window.</p>`;
      zone.append(panel);
    }

    group.append(zone);
    windowElement.append(group);
    document.body.append(windowElement);
  }

  document.querySelector('#open-tabs-window')?.addEventListener('click', openTabsWindowDemo);
}
