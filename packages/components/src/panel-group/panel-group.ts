import { html, type PropertyValues } from 'lit';
import {
  createId,
  defineElement,
  LumbreElement,
  RelocationController,
  ResizableController,
  type ResizeOrientation,
} from '@lumbre-ui/core';
import { msg } from '@lumbre-ui/core/i18n';
import { panelGroupStyles } from './panel-group.styles.js';
import type { LmPanelZone } from '../panel-zone/panel-zone.js';
import type { LmPanel } from '../panel/panel.js';
import type { LmWindow } from '../window/window.js';

interface DetachedPanel {
  window: LmWindow;
  source: LmPanelZone;
  noHeader: boolean;
}

const MIN_SIZE = 10;

/**
 * A recursive layout node for panel zones and nested panel groups.
 *
 * Children are direct `lm-panel-zone` or `lm-panel-group` elements. The group
 * distributes percentage sizes, renders a divider on every child except the
 * last and coordinates pointer and keyboard resizing.
 *
 * @summary Recursive, resizable panel layout.
 *
 * @customElement lm-panel-group
 *
 * @slot - `lm-panel-zone` or nested `lm-panel-group` elements.
 *
 * @part base - The layout container.
 * @part resize-handle - The divider handle assigned by the parent group.
 *
 * @cssprop --lm-panel-zone-border - Divider color.
 *
 * @fires lm-panel-resize - Emitted after resizing. `detail` has `orientation` and `sizes`.
 * @fires lm-panel-move - Emitted after moving a panel between zones.
 * @fires lm-panel-reorder - Emitted after reordering a panel inside a zone.
 * @fires lm-panel-split - Emitted after creating an automatic split zone.
 * @fires lm-panel-detach-request - Cancelable request to move a panel into a window.
 * @fires lm-panel-detach - Emitted after a panel moved into a floating window.
 * @fires lm-panel-dock - Emitted after a floating panel returned to a zone.
 */
export class LmPanelGroup extends LumbreElement {
  static styles = panelGroupStyles;

  static properties = {
    orientation: { type: String, reflect: true },
    size: { type: Number },
    resizeHandle: { attribute: 'resize-handle', type: String, reflect: true },
    relocatable: { type: Boolean, reflect: true },
    autoCreated: { attribute: 'auto-created', type: Boolean, reflect: true },
  };

  /** Split direction. */
  declare orientation: ResizeOrientation;
  /** Percentage size assigned by the parent group. */
  declare size: number;
  /** Divider orientation assigned by the parent group. */
  declare resizeHandle: ResizeOrientation | '';
  /** Enables moving panels between descendant zones. */
  declare relocatable: boolean;
  /** Removes the group automatically when it has no layout children. */
  declare autoCreated: boolean;

  private dragSizes: number[] = [];
  private relocationPanel: LmPanel | null = null;
  private relocationSource: LmPanelZone | null = null;
  private relocationSourceElement: HTMLElement | null = null;
  private relocationKind: 'panel' | 'tab' = 'panel';
  private previewTarget: LmPanelZone | null = null;
  private splitTarget: LmPanelZone | null = null;
  private splitSide: 'left' | 'right' | 'top' | 'bottom' | null = null;
  private dragActive = false;
  private dragLabel = '';
  private readonly detached = new Map<LmPanel, DetachedPanel>();
  private windowZ = 80;

  private readonly resizable = new ResizableController(this, {
    orientation: () => this.orientation,
    origin: () => this,
    onStart: () => {
      this.dragSizes = this.layoutChildren.map((child) => child.size);
    },
    onResize: (index, delta) => this.applyDelta(index, delta),
    onEnd: () => {
      this.dragSizes = [];
      this.emitResize();
    },
  });

  private readonly relocation = new RelocationController<LmPanelZone>(this, {
    targetAtPoint: (x, y) => this.zoneAtPoint(x, y),
    onStart: (event) => {
      this.setAttribute('data-relocating', '');
      this.setAttribute('data-relocation-kind', this.relocationKind);
      this.relocationSourceElement?.setAttribute('data-relocating', '');
      this.dragActive = true;
      this.dragLabel =
        this.relocationPanel?.querySelector('[slot="header"]')?.textContent?.trim() ||
        this.relocationPanel?.heading ||
        this.relocationPanel?.name ||
        '';
      this.updateGhost(event.clientX, event.clientY);
      this.requestUpdate();
    },
    onMove: (target, event) => this.updatePreview(target, event),
    onDrop: (target, event) => this.finishRelocation(target, event),
    onCancel: () => this.finishRelocation(null),
  });

  constructor() {
    super();
    this.orientation = 'horizontal';
    this.size = Number.NaN;
    this.resizeHandle = '';
    this.relocatable = false;
    this.autoCreated = false;
  }

  /** Topmost group that enables relocation for the tree. */
  get relocationRoot(): LmPanelGroup {
    const parent = this.parentElement?.closest('lm-panel-group') as LmPanelGroup | null;
    return parent?.relocationRoot ?? this;
  }

  /** Direct zones and nested groups, in DOM order. */
  get layoutChildren(): Array<LmPanelZone | LmPanelGroup> {
    return Array.from(this.children ?? []).filter(
      (child): child is LmPanelZone | LmPanelGroup =>
        child.localName === 'lm-panel-zone' || child.localName === 'lm-panel-group',
    );
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('pointerdown', this.handlePointerDown);
    this.addEventListener('keydown', this.handleKeydown);
    this.addEventListener('lm-panel-detach-request', this.handlePanelDetachRequest);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('pointerdown', this.handlePointerDown);
    this.removeEventListener('keydown', this.handleKeydown);
    this.removeEventListener('lm-panel-detach-request', this.handlePanelDetachRequest);
    this.resizable.destroy();
    super.disconnectedCallback();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (this.children) this.sync();
    this.scheduleAutoRemove();
  }

  protected render() {
    return html`<div part="base" class="base">
        <slot @slotchange=${this.handleSlotChange}></slot>
      </div>
      <div
        part="resize-handle"
        class="resize-handle"
        role="separator"
        tabindex=${this.resizeHandle ? 0 : -1}
        aria-orientation=${this.resizeHandle === 'vertical' ? 'vertical' : 'horizontal'}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow=${Math.round(Number.isFinite(this.size) ? this.size : 0)}
        aria-label=${msg('Resize panels', { id: 'panelGroup.resize' })}
      ></div>
      <div part="drag-ghost" class="drag-ghost" ?hidden=${!this.dragActive} aria-hidden="true">
        ${this.dragLabel}
      </div>`;
  }

  private sync(): void {
    const children = this.layoutChildren;
    if (children.length === 0) return;

    const known = children.filter((child) => Number.isFinite(child.size));
    const knownTotal = known.reduce((total, child) => total + child.size, 0);
    const missing = children.length - known.length;
    const fallback = missing > 0 ? Math.max(0, 100 - knownTotal) / missing : 0;

    children.forEach((child) => {
      if (!Number.isFinite(child.size)) child.size = fallback;
    });
    this.applySizes();
    const relocatable = this.relocationRoot.relocatable;
    this.querySelectorAll<LmPanelZone>('lm-panel-zone').forEach((zone) => {
      zone.relocatable = relocatable;
    });
    children.forEach((child, index) => {
      child.resizeHandle = index === children.length - 1 ? '' : this.orientation;
      if (index === children.length - 1) child.size = Math.max(child.size, 0);
    });
  }

  private applySizes(): void {
    this.layoutChildren.forEach((child) => {
      child.style.flex = `${Math.max(0, child.size)} 1 0%`;
      child.style.minInlineSize = '0';
      child.style.minBlockSize = '0';
    });
  }

  private applyDelta(index: number, delta: number): void {
    const children = this.layoutChildren;
    const first = children[index];
    const second = children[index + 1];
    if (!first || !second) return;

    const startFirst = this.dragSizes[index] ?? first.size;
    const startSecond = this.dragSizes[index + 1] ?? second.size;
    const total = startFirst + startSecond;
    const nextFirst = Math.min(Math.max(startFirst + delta, MIN_SIZE), total - MIN_SIZE);
    first.size = nextFirst;
    second.size = total - nextFirst;
    this.applySizes();
  }

  private emitResize(): void {
    this.emit('lm-panel-resize', {
      orientation: this.orientation,
      sizes: this.layoutChildren.map((child) => child.size),
    });
  }

  private childFromHandle(event: Event): {
    child: LmPanelZone | LmPanelGroup;
    index: number;
  } | null {
    const path = event.composedPath();
    const handle = path.find(
      (node): node is HTMLElement =>
        node instanceof HTMLElement && node.classList.contains('resize-handle'),
    );
    if (!handle) return null;

    const child = path.find(
      (node): node is LmPanelZone | LmPanelGroup =>
        node instanceof HTMLElement &&
        node.parentElement === this &&
        (node.localName === 'lm-panel-zone' || node.localName === 'lm-panel-group'),
    );
    if (!child) return null;
    const index = this.layoutChildren.indexOf(child);
    return index >= 0 && index < this.layoutChildren.length - 1 ? { child, index } : null;
  }

  private readonly handlePointerDown = (event: PointerEvent): void => {
    if (this.startRelocation(event)) {
      event.stopPropagation();
      return;
    }
    const result = this.childFromHandle(event);
    if (!result) return;
    event.stopPropagation();
    this.resizable.start(result.index, event);
  };

  private panelAndZoneFromPath(path: EventTarget[]): { panel: LmPanel; zone: LmPanelZone } | null {
    const zone = path.find(
      (node): node is LmPanelZone =>
        node instanceof HTMLElement && node.localName === 'lm-panel-zone',
    );
    if (!zone) return null;

    const panelElement = path.find(
      (node): node is LmPanel => node instanceof HTMLElement && node.localName === 'lm-panel',
    );
    const tab = path.find(
      (node): node is HTMLElement =>
        node instanceof HTMLElement && node.hasAttribute('data-lm-panel-tab'),
    );
    const name = tab?.dataset.panelName;
    const panel =
      panelElement ?? (name ? zone.panels.find((candidate) => candidate.name === name) : undefined);
    if (!panel || !zone.panels.includes(panel)) return null;
    return { panel, zone };
  }

  private startRelocation(event: PointerEvent): boolean {
    if (!this.relocatable || this !== this.relocationRoot) return false;
    const path = event.composedPath();
    const handle = path.find(
      (node): node is HTMLElement =>
        node instanceof HTMLElement && node.classList.contains('drag-handle'),
    );
    if (!handle) return false;

    const result = this.panelAndZoneFromPath(path);
    if (!result) return false;

    const tab = path.find(
      (node): node is HTMLElement =>
        node instanceof HTMLElement && node.hasAttribute('data-lm-panel-tab'),
    );
    this.relocationPanel = result.panel;
    this.relocationSource = result.zone;
    this.relocationKind = tab ? 'tab' : 'panel';
    this.relocationSourceElement = tab ?? result.panel;
    this.relocation.start(event);
    return true;
  }

  private relocationZones(): LmPanelZone[] {
    return Array.from(this.querySelectorAll<LmPanelZone>('lm-panel-zone'));
  }

  private zoneAtPoint(x: number, y: number): LmPanelZone | null {
    const elements =
      typeof document.elementsFromPoint === 'function' ? document.elementsFromPoint(x, y) : [];
    for (const element of elements) {
      if (element instanceof HTMLElement && element.localName === 'lm-panel-zone') {
        return element as LmPanelZone;
      }
    }

    for (const zone of this.relocationZones()) {
      const rect = zone.getBoundingClientRect();
      if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) return zone;
    }
    return null;
  }

  private updateGhost(x: number, y: number): void {
    this.style.setProperty('--lm-drag-x', `${x}px`);
    this.style.setProperty('--lm-drag-y', `${y}px`);
  }

  private updatePreview(target: LmPanelZone | null, event: PointerEvent): void {
    this.updateGhost(event.clientX, event.clientY);
    if (target !== this.previewTarget) {
      this.clearDropTarget(this.previewTarget);
      this.previewTarget = target;
    }
    this.splitTarget = null;
    this.splitSide = null;
    if (!target) return;

    const anchoredTab = this.relocationKind === 'tab' && target === this.relocationSource;
    target.removeAttribute('data-drop-target');
    target.removeAttribute('data-drop-split');
    // A tab already anchored to this zone only reorders; do not paint a focus
    // outline or split preview that would compete with the tab drag animation.
    if (anchoredTab) return;

    const side =
      this.relocationKind === 'panel'
        ? this.splitSideAt(target, event.clientX, event.clientY)
        : null;
    if (side) {
      this.splitTarget = target;
      this.splitSide = side;
      target.setAttribute('data-drop-split', side);
    } else {
      target.setAttribute('data-drop-target', '');
    }
  }

  private finishRelocation(target: LmPanelZone | null, event?: PointerEvent): void {
    const panel = this.relocationPanel;
    const source = this.relocationSource;
    const splitTarget = this.splitTarget;
    const splitSide = this.splitSide;
    const sourceElement = this.relocationSourceElement;

    this.relocationPanel = null;
    this.relocationSource = null;
    this.relocationSourceElement = null;
    this.previewTarget = null;
    this.splitTarget = null;
    this.splitSide = null;
    this.dragActive = false;
    this.dragLabel = '';
    this.requestUpdate();
    this.removeAttribute('data-relocating');
    this.removeAttribute('data-relocation-kind');
    this.relocationZones().forEach((zone) => this.clearDropTarget(zone));
    sourceElement?.removeAttribute('data-relocating');

    if (!panel || !source) return;
    if (!target) {
      if (event) this.requestDetach(panel, source, event);
      return;
    }
    if (this.relocationKind !== 'tab' && splitTarget && splitSide) {
      this.splitZone(splitTarget, splitSide, panel, source);
      return;
    }
    if (target !== source) {
      this.movePanel(panel, source, target);
      return;
    }
    if (!event) return;

    const result = source.reorderAt(panel.name, event.clientX, event.clientY);
    if (result && result.from !== result.to) {
      this.emit('lm-panel-reorder', {
        name: panel.name,
        zone: source.name,
        from: result.from,
        to: result.to,
      });
    }
  }

  private clearDropTarget(zone: LmPanelZone | null): void {
    zone?.removeAttribute('data-drop-target');
    zone?.removeAttribute('data-drop-split');
  }

  private splitSideAt(
    zone: LmPanelZone,
    x: number,
    y: number,
  ): 'left' | 'right' | 'top' | 'bottom' | null {
    const rect = zone.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const distances = [
      { side: 'left' as const, value: (x - rect.left) / rect.width },
      { side: 'right' as const, value: (rect.right - x) / rect.width },
      { side: 'top' as const, value: (y - rect.top) / rect.height },
      { side: 'bottom' as const, value: (rect.bottom - y) / rect.height },
    ].sort((a, b) => a.value - b.value);
    const nearest = distances[0];
    return nearest && nearest.value <= 0.25 ? nearest.side : null;
  }

  private splitZone(
    target: LmPanelZone,
    side: 'left' | 'right' | 'top' | 'bottom',
    panel: LmPanel,
    source: LmPanelZone,
  ): void {
    const parent = target.parentElement;
    if (!(parent instanceof HTMLElement)) return;

    const group = document.createElement('lm-panel-group') as LmPanelGroup;
    const newZone = document.createElement('lm-panel-zone') as LmPanelZone;
    const originalSize = target.size;
    const name = createId('lm-panel-zone');
    const horizontal = side === 'left' || side === 'right';

    group.orientation = horizontal ? 'horizontal' : 'vertical';
    group.autoCreated = true;
    group.size = Number.isFinite(originalSize) ? originalSize : 50;
    newZone.name = name;
    newZone.label = panel.heading || panel.name || name;
    newZone.autoCreated = true;
    newZone.size = 50;
    newZone.relocatable = this.relocationRoot.relocatable;
    target.size = 50;

    target.replaceWith(group);
    group.append(target);
    newZone.append(panel);
    if (side === 'left' || side === 'top') group.insertBefore(newZone, target);
    else group.append(newZone);

    newZone.select(panel.name);
    this.emit('lm-panel-split', {
      target: target.name,
      zone: name,
      orientation: group.orientation,
      side,
    });
    this.emit('lm-panel-move', { name: panel.name, from: source.name, to: name });
  }

  private readonly handlePanelDetachRequest = (event: Event): void => {
    if (event.target === this || event.defaultPrevented) return;
    if (this.relocationRoot !== this) return;
    const name = (event as CustomEvent<{ name?: string }>).detail?.name;
    if (!name) return;
    const zone = this.relocationZones().find((candidate) =>
      candidate.panels.some((panel) => panel.name === name),
    );
    const panel = zone?.panels.find((candidate) => candidate.name === name);
    if (!zone || !panel) return;
    event.stopPropagation();
    this.requestDetach(panel, zone);
  };

  /**
   * Asks whether the panel may leave the layout. The request is cancelable so a
   * host can compose its own detach behavior without the group creating a
   * window. When it is not canceled, the default is a floating `lm-window`.
   */
  private requestDetach(panel: LmPanel, source: LmPanelZone, event?: PointerEvent): void {
    const request = this.emit(
      'lm-panel-detach-request',
      { name: panel.name, from: source.name },
      { cancelable: true },
    );
    if (request.defaultPrevented) return;
    if (event) {
      void this.detachPanel(panel, source, event.clientX, event.clientY);
      return;
    }
    const rect = panel.getBoundingClientRect();
    void this.detachPanel(panel, source, rect.left, rect.top);
  }

  private async detachPanel(
    panel: LmPanel,
    source: LmPanelZone,
    x: number,
    y: number,
  ): Promise<void> {
    if (!customElements.get('lm-window')) {
      this.emit('lm-panel-detach', { name: panel.name, from: source.name, window: null });
      return;
    }

    const rect = panel.getBoundingClientRect();
    const win = document.createElement('lm-window') as LmWindow;
    const noHeader = panel.noHeader;
    win.open = true;
    win.heading = panel.heading || panel.name;
    win.x = Math.max(8, x - 24);
    win.y = Math.max(8, y - 24);
    win.width = Math.max(280, Math.round(rect.width || 360));
    win.height = Math.max(180, Math.round(rect.height || 260));

    panel.noHeader = true;
    panel.panelMode = 'window';
    panel.selected = true;
    win.append(panel);
    document.body.append(win);
    this.detached.set(panel, { window: win, source, noHeader });
    this.bringWindowToFront(win);
    win.addEventListener('pointerdown', () => this.bringWindowToFront(win));
    win.addEventListener('lm-close', () => this.dockPanel(panel));
    win.addEventListener('lm-move', () => this.maybeDockFromWindow(panel));
    this.emit('lm-panel-detach', { name: panel.name, from: source.name, window: win });
  }

  private bringWindowToFront(win: LmWindow): void {
    this.windowZ += 1;
    win.style.setProperty('--lm-window-z', String(this.windowZ));
  }

  private maybeDockFromWindow(panel: LmPanel): void {
    const entry = this.detached.get(panel);
    if (!entry) return;
    const rect = entry.window.getBoundingClientRect();
    const target = this.zoneAtLayoutPoint(
      rect.left + rect.width / 2,
      rect.top + Math.min(24, rect.height / 2),
    );
    if (target) this.dockPanel(panel, target);
  }

  private dockPanel(panel: LmPanel, target?: LmPanelZone): void {
    const entry = this.detached.get(panel);
    if (!entry) return;
    const destination =
      target ?? (entry.source.isConnected ? entry.source : this.relocationZones()[0]);
    if (!destination) return;

    panel.noHeader = entry.noHeader;
    panel.panelMode = 'stack';
    entry.window.remove();
    this.detached.delete(panel);
    destination.append(panel);
    destination.select(panel.name);
    this.emit('lm-panel-dock', { name: panel.name, to: destination.name });
  }

  private zoneAtLayoutPoint(x: number, y: number): LmPanelZone | null {
    for (const zone of this.relocationZones()) {
      const rect = zone.getBoundingClientRect();
      if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) return zone;
    }
    return null;
  }

  private movePanel(panel: LmPanel, source: LmPanelZone, target: LmPanelZone, focus = false): void {
    const name = panel.name;
    target.append(panel);
    target.select(name);
    if (focus) void target.updateComplete.then(() => target.focusPanel(name));
    this.emit('lm-panel-move', { name, from: source.name, to: target.name });
  }

  private relocateWithKeyboard(event: KeyboardEvent, panel: LmPanel, source: LmPanelZone): void {
    const zones = this.relocationZones().filter((zone) => zone !== source);
    if (zones.length === 0) return;
    const rect = source.getBoundingClientRect();
    const sourceX = rect.left + rect.width / 2;
    const sourceY = rect.top + rect.height / 2;
    const vertical = event.key === 'ArrowUp' || event.key === 'ArrowDown';
    const positive = event.key === 'ArrowRight' || event.key === 'ArrowDown';
    const candidates = zones
      .map((zone) => {
        const zoneRect = zone.getBoundingClientRect();
        const x = zoneRect.left + zoneRect.width / 2;
        const y = zoneRect.top + zoneRect.height / 2;
        return { zone, dx: x - sourceX, dy: y - sourceY };
      })
      .filter(({ dx, dy }) => {
        const delta = vertical ? dy : dx;
        return positive ? delta > 1 : delta < -1;
      })
      .sort((a, b) => Math.hypot(a.dx, a.dy) - Math.hypot(b.dx, b.dy));
    const target = candidates[0]?.zone;
    if (!target) return;
    event.preventDefault();
    event.stopPropagation();
    this.movePanel(panel, source, target, true);
  }

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    const arrowKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
    const path = event.composedPath();
    const target = this.panelAndZoneFromPath(path);

    if (
      this.relocatable &&
      this === this.relocationRoot &&
      event.altKey &&
      event.shiftKey &&
      arrowKeys.includes(event.key) &&
      target
    ) {
      const keys =
        target.zone.layout === 'tabs' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
      if (keys.includes(event.key)) {
        event.preventDefault();
        event.stopPropagation();
        const index = target.zone.panels.indexOf(target.panel);
        const delta = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
        const result = target.zone.reorderTo(target.panel.name, index + delta);
        if (result && result.from !== result.to) {
          this.emit('lm-panel-reorder', {
            name: target.panel.name,
            zone: target.zone.name,
            from: result.from,
            to: result.to,
          });
        }
        void target.zone.updateComplete.then(() => target.zone.focusPanel(target.panel.name));
        return;
      }
    }

    if (
      this.relocatable &&
      this === this.relocationRoot &&
      event.altKey &&
      arrowKeys.includes(event.key) &&
      target
    ) {
      this.relocateWithKeyboard(event, target.panel, target.zone);
      return;
    }

    const result = this.childFromHandle(event);
    if (!result) return;

    const orientation = result.child.resizeHandle;
    if (!orientation) return;
    const keys =
      orientation === 'horizontal' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
    if (!keys.includes(event.key)) return;

    event.preventDefault();
    event.stopPropagation();
    const step = event.shiftKey ? 10 : 2;
    const positive = event.key === 'ArrowRight' || event.key === 'ArrowDown';
    const rtl = orientation === 'horizontal' && getComputedStyle(this).direction === 'rtl';
    const direction = (positive ? 1 : -1) * (rtl ? -1 : 1);
    this.dragSizes = this.layoutChildren.map((child) => child.size);
    this.applyDelta(result.index, direction * step);
    this.dragSizes = [];
    this.emitResize();
  };

  private readonly handleSlotChange = (): void => {
    this.sync();
    this.requestUpdate();
    this.scheduleAutoRemove();
  };

  private scheduleAutoRemove(): void {
    if (!this.autoCreated || !this.isConnected || !this.hasUpdated) return;
    queueMicrotask(() => {
      if (!this.isConnected || !this.autoCreated || this.layoutChildren.length > 0) return;
      this.remove();
    });
  }
}

defineElement('lm-panel-group', LmPanelGroup);

declare global {
  interface HTMLElementTagNameMap {
    'lm-panel-group': LmPanelGroup;
  }
}
