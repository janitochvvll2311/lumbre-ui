import { html, type PropertyValues } from 'lit';
import {
  defineElement,
  LumbreElement,
  ResizableController,
  type ResizeOrientation,
} from '@lumbre-ui/core';
import { msg } from '@lumbre-ui/core/i18n';
import { panelGroupStyles } from './panel-group.styles.js';
import type { LmPanelZone } from '../panel-zone/panel-zone.js';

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
 */
export class LmPanelGroup extends LumbreElement {
  static styles = panelGroupStyles;

  static properties = {
    orientation: { type: String, reflect: true },
    size: { type: Number },
    resizeHandle: { attribute: 'resize-handle', type: String, reflect: true },
  };

  /** Split direction. */
  declare orientation: ResizeOrientation;
  /** Percentage size assigned by the parent group. */
  declare size: number;
  /** Divider orientation assigned by the parent group. */
  declare resizeHandle: ResizeOrientation | '';

  private dragSizes: number[] = [];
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

  constructor() {
    super();
    this.orientation = 'horizontal';
    this.size = Number.NaN;
    this.resizeHandle = '';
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
    const result = this.childFromHandle(event);
    if (!result) return;
    event.stopPropagation();
    this.resizable.start(result.index, event);
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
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
  };
}

defineElement('lm-panel-group', LmPanelGroup);

declare global {
  interface HTMLElementTagNameMap {
    'lm-panel-group': LmPanelGroup;
  }
}
