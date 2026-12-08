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
    onStart: () => {
      this.setAttribute('data-relocating', '');
      this.setAttribute('data-relocation-kind', this.relocationKind);
      this.relocationSourceElement?.setAttribute('data-relocating', '');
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
  }

  override disconnectedCallback(): void {
    this.removeEventListener('pointerdown', this.handlePointerDown);
    this.removeEventListener('keydown', this.handleKeydown);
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
      ></div>`;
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

  private updatePreview(target: LmPanelZone | null, event: PointerEvent): void {
    if (target !== this.previewTarget) {
      this.clearDropTarget(this.previewTarget);
      this.previewTarget = target;
    }
    this.splitTarget = null;
    this.splitSide = null;
    if (!target) return;

    const side =
      this.relocationKind !== 'tab' || target !== this.relocationSource
        ? this.splitSideAt(target, event.clientX, event.clientY)
        : null;
    target.removeAttribute('data-drop-target');
    target.removeAttribute('data-drop-split');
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
    this.removeAttribute('data-relocating');
    this.removeAttribute('data-relocation-kind');
    this.relocationZones().forEach((zone) => this.clearDropTarget(zone));
    sourceElement?.removeAttribute('data-relocating');

    if (!panel || !source || !target) return;
    if (splitTarget && splitSide) {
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
    void source.updateComplete.then(() => source.focusPanel(panel.name));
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
    void newZone.updateComplete.then(() => newZone.focusPanel(panel.name));
    this.emit('lm-panel-split', {
      target: target.name,
      zone: name,
      orientation: group.orientation,
      side,
    });
    this.emit('lm-panel-move', { name: panel.name, from: source.name, to: name });
  }

  private movePanel(panel: LmPanel, source: LmPanelZone, target: LmPanelZone): void {
    const name = panel.name;
    target.append(panel);
    target.select(name);
    void target.updateComplete.then(() => target.focusPanel(name));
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
    this.movePanel(panel, source, target);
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
