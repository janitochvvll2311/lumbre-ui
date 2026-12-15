import { html, type PropertyValues } from 'lit';
import {
  createId,
  defineElement,
  DisclosureGroupController,
  LumbreElement,
  parseDuration,
  prefersReducedMotion,
  RelocationGesture,
  ResizeGesture,
  type ResizeOrientation,
} from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import { panelGroupStyles } from './panel-group.styles.js';
import type { LmPanelZone } from '../panel-zone/panel-zone.js';
import type { LmPanel } from '../panel/panel.js';
import {
  emitResizeLimit,
  fitSizes,
  limitsOf,
  resizeKind,
  type ResizablePanelNode,
} from '../panel/resize.js';

/** Modifier that switches a pointer resize to the adjacent-pair behavior. */
export type ResizeModifier = 'alt' | 'ctrl' | 'meta' | 'shift' | 'none';

/** Split layout or a vertical stack of collapsible sections. */
export type PanelGroupLayout = 'split' | 'stack';

/**
 * A recursive layout node for panel zones and nested panel groups.
 *
 * Children are direct `lm-panel-zone` or `lm-panel-group` elements. In `split`
 * layout the group distributes percentage sizes, renders a divider on every
 * child except the last and coordinates pointer and keyboard resizing. In
 * `stack` layout the direct zones become collapsible sections in DOM order.
 *
 * @summary Recursive panel layout with split and stack modes.
 *
 * @customElement lm-panel-group
 *
 * @slot - `lm-panel-zone` or nested `lm-panel-group` elements.
 *
 * @part base - The layout container.
 * @part resize-handle - The divider handle assigned by the parent group.
 * @part resize-grip - The grip shown on hover, focus or while resizing.
 *
 * @cssprop --lm-panel-zone-border - Divider color.
 * @cssprop --lm-panel-divider-size - Gap between children and divider hit area.
 * @cssprop --lm-panel-divider-color - Grip border color.
 * @cssprop --lm-panel-stack-duration - Stack collapse/expand duration.
 * @cssprop --lm-panel-stack-easing - Stack collapse/expand easing.
 *
 * @fires lm-panel-resize - Emitted after resizing. `detail` has `orientation` and `sizes`.
 * @fires lm-panel-resize-limit - Emitted when a child resize crosses its min/max limits.
 * @fires lm-panel-move - Emitted after moving a panel between zones.
 * @fires lm-panel-reorder - Emitted after reordering a panel inside a zone.
 * @fires lm-panel-split - Emitted after creating an automatic split zone.
 * @fires lm-panel-detach - Emitted when a panel is dropped outside every zone.
 */
export class LmPanelGroup extends LumbreElement {
  static styles = panelGroupStyles;

  static properties = {
    orientation: { type: String, reflect: true },
    layout: { type: String, reflect: true },
    size: { type: Number },
    resizeHandle: { attribute: 'resize-handle', type: String, reflect: true },
    resizeModifier: { attribute: 'resize-modifier', type: String, reflect: true },
    relocatable: { type: Boolean, reflect: true },
    reorderable: { type: Boolean, reflect: true },
    single: { type: Boolean, reflect: true },
    autoCreated: { attribute: 'auto-created', type: Boolean, reflect: true },
    minSize: { attribute: 'min-size', type: Number },
    maxSize: { attribute: 'max-size', type: Number },
  };

  /** Split direction. */
  declare orientation: ResizeOrientation;
  /** Split layout or a vertical stack of collapsible zones. */
  declare layout: PanelGroupLayout;
  /** Percentage size assigned by the parent group. */
  declare size: number;
  /** Divider orientation assigned by the parent group. */
  declare resizeHandle: ResizeOrientation | '';
  /**
   * Modifier held during pointer resizing to use the adjacent-pair behavior
   * instead of the default proportional two-side behavior.
   */
  declare resizeModifier: ResizeModifier;
  /** Enables moving panels between descendant zones. */
  declare relocatable: boolean;
  /** Enables reordering panels inside their zone. */
  declare reorderable: boolean;
  /** Restricts a stack layout to one expanded section at a time. */
  declare single: boolean;
  /** Removes the group automatically when it has no layout children. */
  declare autoCreated: boolean;
  /** Minimum percentage size assigned by the parent group. */
  declare minSize: number;
  /** Maximum percentage size assigned by the parent group. */
  declare maxSize: number;

  private dragSizes: number[] = [];
  private resizeScale = 1;
  private resizeMode: 'proportional' | 'pair' = 'proportional';
  private normalizeScheduled = false;
  private reconciling = false;
  private relocationPanel: LmPanel | null = null;
  private relocationSource: LmPanelZone | null = null;
  private relocationSourceElement: HTMLElement | null = null;
  private relocationKind: 'panel' | 'tab' = 'panel';
  private relocationFrom = -1;
  private previewTarget: LmPanelZone | null = null;
  private splitTarget: LmPanelZone | null = null;
  private splitSide: 'left' | 'right' | 'top' | 'bottom' | null = null;
  private dragActive = false;
  private dragLabel = '';
  private dragOriginX = 0;
  private dragOriginY = 0;
  private tabStartRect: DOMRect | null = null;
  private tabStripRect: DOMRect | null = null;
  private tabVisual = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private splitTimer: ReturnType<typeof setTimeout> | null = null;
  private splitCandidate: LmPanelZone | null = null;
  private resizingChild: HTMLElement | null = null;
  private readonly limitedTargets = new Set<HTMLElement>();
  private readonly sectionExpanded = new Map<LmPanelZone, boolean>();
  private readonly sectionGrow = new Map<LmPanelZone, number>();
  private stackAnimations: Animation[] = [];
  private stackAnimationToken = 0;
  private readonly stackDisclosure = new DisclosureGroupController<LmPanelZone>({
    items: () => this.stackSections.filter((section) => section.collapsible),
    single: () => this.single,
    isOpen: (section) => !section.collapsed,
    setOpen: (section, open) => {
      section.collapsed = !open;
    },
    focus: (section) => section.focusChrome(),
  });

  private readonly resizable = new ResizeGesture(this, {
    orientation: () => this.resizeOrientation,
    origin: () => this,
    onStart: (_, event) => {
      this.dragSizes = this.resizableChildren.map((child) => child.size);
      this.resizeScale = this.gapResizeScale();
      this.resizeMode = this.modifierPressed(event) ? 'pair' : 'proportional';
      this.limitedTargets.clear();
    },
    onResize: (index, delta) => this.applyDelta(index, delta, this.resizeMode),
    onEnd: () => {
      this.dragSizes = [];
      this.resizeScale = 1;
      this.resizeMode = 'proportional';
      this.limitedTargets.clear();
      this.clearResizeVisual();
      this.emitResize();
    },
  });

  private readonly relocation = new RelocationGesture<LmPanelZone>({
    targetAtPoint: (x, y) => this.zoneAtPoint(x, y),
    onStart: (event) => {
      this.lastPointerX = event.clientX;
      this.lastPointerY = event.clientY;
      this.dragLabel =
        this.relocationPanel?.querySelector('[slot="header"]')?.textContent?.trim() ||
        this.relocationPanel?.heading ||
        this.relocationPanel?.name ||
        '';
      this.updateGhost(event.clientX, event.clientY);
      if (this.relocationKind === 'panel') {
        this.activateDragVisual();
        return;
      }
      this.tabStartRect = this.relocationSource?.tabRect(this.relocationPanel?.name ?? '') ?? null;
      this.tabStripRect = this.relocationSource?.tabStripRect ?? null;
      this.tabVisual = false;
    },
    onMove: (target, event) => this.updatePreview(target, event),
    onDrop: (target, event) => this.finishRelocation(target, event),
    onCancel: () => this.finishRelocation(null),
  });

  constructor() {
    super();
    this.orientation = 'horizontal';
    this.layout = 'split';
    this.size = Number.NaN;
    this.resizeHandle = '';
    this.resizeModifier = 'alt';
    this.relocatable = false;
    this.reorderable = false;
    this.single = false;
    this.autoCreated = false;
    this.minSize = 10;
    this.maxSize = 100;
    enableLocaleUpdates(this);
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

  /** Direct zones used as stack sections. @internal */
  get stackSections(): LmPanelZone[] {
    return this.layoutChildren.filter(
      (child): child is LmPanelZone => child.localName === 'lm-panel-zone',
    );
  }

  /** Children that participate in the current resize gesture. @internal */
  private get resizableChildren(): Array<LmPanelZone | LmPanelGroup> {
    return this.layout === 'stack'
      ? this.stackSections.filter((section) => !section.collapsed)
      : this.layoutChildren;
  }

  /** Resize axis used by the child dividers. @internal */
  private get resizeOrientation(): ResizeOrientation {
    return this.layout === 'stack' ? 'vertical' : this.orientation;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('pointerdown', this.handlePointerDown);
    this.addEventListener('keydown', this.handleKeydown);
    this.addEventListener('lm-zone-collapse-request', this.handleZoneCollapse);
    this.addEventListener('lm-zone-collapse', this.handleZoneCollapseChange);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('pointerdown', this.handlePointerDown);
    this.removeEventListener('keydown', this.handleKeydown);
    this.removeEventListener('lm-zone-collapse-request', this.handleZoneCollapse);
    this.removeEventListener('lm-zone-collapse', this.handleZoneCollapseChange);
    this.clearSplitDwell();
    this.clearResizeVisual();
    this.resizable.destroy();
    this.relocation.destroy();
    super.disconnectedCallback();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (this.children) this.sync();
    this.scheduleAutoRemove();
    this.scheduleNormalize();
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
      >
        <span part="resize-grip" class="resize-grip" aria-hidden="true"></span>
      </div>
      <div part="drag-ghost" class="drag-ghost" ?hidden=${!this.dragActive} aria-hidden="true">
        ${this.dragLabel}
      </div>`;
  }

  private sync(): void {
    if (this.reconciling) return;
    const children = this.layoutChildren;
    if (children.length === 0) return;

    const relocatable = this.relocationRoot.relocatable;
    const reorderable = this.relocationRoot.reorderable;
    this.querySelectorAll<LmPanelZone>('lm-panel-zone').forEach((zone) => {
      zone.relocatable = relocatable;
      zone.reorderable = reorderable;
    });

    if (this.layout === 'stack') {
      this.syncStack();
      return;
    }

    this.cancelStackAnimation();
    this.sectionExpanded.clear();
    this.sectionGrow.clear();

    const known = children.filter((child) => Number.isFinite(child.size));
    const knownTotal = known.reduce((total, child) => total + child.size, 0);
    const missing = children.length - known.length;
    const fallback = missing > 0 ? Math.max(0, 100 - knownTotal) / missing : 0;

    children.forEach((child) => {
      if (!Number.isFinite(child.size)) child.size = fallback;
    });

    const total = children.reduce((sum, child) => sum + Math.max(0, child.size), 0);
    if (total <= 0) {
      children.forEach((child) => (child.size = 100 / children.length));
    } else if (Math.abs(total - 100) > 0.01) {
      const scale = 100 / total;
      children.forEach((child) => (child.size = Math.max(0, child.size) * scale));
    }

    this.applySizes();
    children.forEach((child, index) => {
      child.resizeHandle = index === children.length - 1 ? '' : this.orientation;
      if (index === children.length - 1) child.size = Math.max(child.size, 0);
    });
  }

  private applySizes(): void {
    this.layoutChildren.forEach((child) => {
      this.resetStackSizing(child);
      if (child.localName === 'lm-panel-zone' && (child as LmPanelZone).collapsed) {
        (child as LmPanelZone).collapsed = false;
      }
      child.style.flex = `${Math.max(0, child.size)} 1 0%`;
      child.style.minInlineSize = '0';
      child.style.minBlockSize = '0';
    });
  }

  /**
   * Re-applies stack sizing when a section's chrome height changes, for example
   * when a zone heading appears or grows while its section is collapsed.
   * @internal
   */
  refreshStack(): void {
    if (this.layout !== 'stack' || this.dragActive || this.resizingChild) return;
    if (this.stackAnimations.length > 0) return;
    this.syncStack();
  }

  private syncStack(): void {
    const sections = this.stackSections;
    if (sections.length === 0) return;
    if (this.single) this.stackDisclosure.sync();

    const previousExpanded = new Map(this.sectionExpanded);
    const fromGrow = new Map<LmPanelZone, number>();
    let changed = false;
    for (const section of sections) {
      const next = !section.collapsed;
      const previous = previousExpanded.get(section);
      const grow = this.sectionGrow.get(section);
      fromGrow.set(
        section,
        typeof grow === 'number' ? grow : previous === true ? Math.max(0, section.size) : 0,
      );
      if (previous === undefined) this.sectionExpanded.set(section, next);
      else if (previous !== next) {
        changed = true;
        this.sectionExpanded.set(section, next);
      }
    }
    for (const section of [...this.sectionExpanded.keys()]) {
      if (sections.includes(section)) continue;
      this.sectionExpanded.delete(section);
      this.sectionGrow.delete(section);
      this.resetStackStyles(section);
    }

    const expanded = sections.filter((section) => !section.collapsed);
    const known = expanded.filter((section) => Number.isFinite(section.size));
    const total = known.reduce((sum, section) => sum + section.size, 0);

    if (expanded.length > 0) {
      if (known.length !== expanded.length || total <= 0) {
        const each = 100 / expanded.length;
        for (const section of expanded) section.size = each;
      } else if (expanded.length === sections.length && Math.abs(total - 100) > 0.01) {
        const scale = 100 / total;
        for (const section of expanded) section.size = Math.max(0, section.size) * scale;
      }
    }

    this.cancelStackAnimation();
    if (changed && this.hasUpdated && this.canAnimateStack(sections)) {
      this.animateStackSections(sections, expanded, previousExpanded, fromGrow);
      return;
    }
    this.applyStackSizes(sections, expanded);
  }

  private resetStackSizing(section: LmPanelZone | LmPanelGroup): void {
    section.style.removeProperty('flex');
    section.style.removeProperty('min-block-size');
    section.style.removeProperty('block-size');
    if (section.localName === 'lm-panel-zone') (section as LmPanelZone).stackAnimating = false;
  }

  private resetStackStyles(section: LmPanelZone | LmPanelGroup): void {
    this.resetStackSizing(section);
    section.resizeHandle = '';
  }

  private sectionChromeHeight(section: LmPanelZone): number {
    const heading = section.headingRect?.height ?? 0;
    return heading + (section.chromeRect?.height ?? section.tabStripRect?.height ?? 0);
  }

  private sectionCollapsedHeight(section: LmPanelZone): number {
    const styles = getComputedStyle(section);
    const start = Number.parseFloat(styles.paddingBlockStart) || 0;
    const end = Number.parseFloat(styles.paddingBlockEnd) || 0;
    return this.sectionChromeHeight(section) + start + end;
  }

  private canAnimateStack(sections: LmPanelZone[]): boolean {
    if (prefersReducedMotion()) return false;
    const first = sections[0];
    return Boolean(first && typeof first.animate === 'function');
  }

  private applyStackSizes(sections: LmPanelZone[], expanded: LmPanelZone[]): void {
    const expandedSet = new Set(expanded);
    for (const section of sections) {
      const grow = section.collapsed ? 0 : Math.max(0, section.size);
      section.stackAnimating = false;
      section.style.removeProperty('min-block-size');
      section.resizeHandle = '';
      if (section.collapsed) {
        section.style.flex = '0 0 auto';
        section.style.blockSize = `${this.sectionCollapsedHeight(section)}px`;
      } else {
        section.style.removeProperty('block-size');
        section.style.flex = `${grow} 1 0%`;
      }
      this.sectionGrow.set(section, grow);
    }
    expanded.forEach((section, index) => {
      section.resizeHandle = index < expanded.length - 1 ? 'vertical' : '';
    });
    for (const section of sections) {
      if (!expandedSet.has(section)) section.resizeHandle = '';
    }
  }

  private animateStackSections(
    sections: LmPanelZone[],
    expanded: LmPanelZone[],
    previousExpanded: Map<LmPanelZone, boolean>,
    fromGrow: Map<LmPanelZone, number>,
  ): void {
    const styles = getComputedStyle(this);
    const duration = parseDuration(styles.getPropertyValue('--lm-panel-stack-duration'), 160);
    const easing = styles.getPropertyValue('--lm-panel-stack-easing').trim() || 'ease';
    if (duration <= 0) {
      this.applyStackSizes(sections, expanded);
      return;
    }

    const token = ++this.stackAnimationToken;
    const targetGrow = new Map<LmPanelZone, number>();
    for (const section of sections) {
      targetGrow.set(section, section.collapsed ? 0 : Math.max(0, section.size));
    }

    for (const section of sections) {
      const from = fromGrow.get(section) ?? targetGrow.get(section) ?? 0;
      const target = targetGrow.get(section) ?? 0;
      const wasExpanded = previousExpanded.get(section);
      const opening = wasExpanded !== true && !section.collapsed;
      const closing = wasExpanded === true && section.collapsed;
      const minHeight = this.sectionCollapsedHeight(section);

      section.stackAnimating = closing;
      if (!closing && section.collapsed) {
        section.style.removeProperty('min-block-size');
        section.style.flex = '0 0 auto';
        section.resizeHandle = '';
        this.sectionGrow.set(section, 0);
        continue;
      }
      if (closing || opening) {
        section.style.minBlockSize = `${minHeight}px`;
      } else {
        section.style.removeProperty('min-block-size');
      }
      section.resizeHandle = '';
      section.style.removeProperty('block-size');
      section.style.flex = `${from} 1 0%`;

      if (Math.abs(from - target) < 0.01) {
        this.sectionGrow.set(section, target);
        continue;
      }
      const animation = section.animate([{ flexGrow: from }, { flexGrow: target }], {
        duration,
        easing,
        fill: 'none',
      });
      this.stackAnimations.push(animation);
    }

    expanded.forEach((section, index) => {
      section.resizeHandle = index < expanded.length - 1 ? 'vertical' : '';
    });

    const animations = this.stackAnimations;
    Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (token !== this.stackAnimationToken) return;
      this.stackAnimations = [];
      this.applyStackSizes(sections, expanded);
    });
  }

  private cancelStackAnimation(): void {
    if (this.stackAnimations.length === 0) return;
    this.stackAnimationToken += 1;
    for (const animation of this.stackAnimations) animation.cancel();
    this.stackAnimations = [];
    for (const section of this.stackSections) {
      section.stackAnimating = false;
      section.style.removeProperty('min-block-size');
    }
  }

  private gapResizeScale(): number {
    const children = this.resizableChildren;
    const first = children[0];
    if (children.length < 2 || !first) return 1;

    const style = getComputedStyle(first);
    const horizontal = this.resizeOrientation === 'horizontal';
    const gap = parseFloat(horizontal ? style.paddingInlineEnd : style.paddingBlockEnd);
    const rect = this.getBoundingClientRect();
    const size = horizontal ? rect.width : rect.height;
    if (!Number.isFinite(gap) || gap <= 0 || size <= 0) return 1;

    const available = size - gap * (children.length - 1);
    return available > 0 ? size / available : 1;
  }

  private applyDelta(
    index: number,
    delta: number,
    mode: 'proportional' | 'pair' = this.resizeMode,
  ): void {
    delta *= this.resizeScale;
    const children = this.resizableChildren;
    if (index < 0 || index >= children.length - 1) return;

    const start = children.map((child, childIndex) => {
      const value = this.dragSizes[childIndex];
      return typeof value === 'number' && Number.isFinite(value) ? value : Math.max(0, child.size);
    });
    const total = start.reduce((sum, size) => sum + size, 0);
    if (total <= 0) return;

    const desired = start.slice();
    if (mode === 'pair') {
      const first = start[index] ?? 0;
      const second = start[index + 1] ?? 0;
      const firstTotal = first + second;
      const nextFirst = first + delta;
      desired[index] = nextFirst;
      desired[index + 1] = firstTotal - nextFirst;
    } else {
      const leftTotal = start.slice(0, index + 1).reduce((sum, size) => sum + size, 0);
      const rightTotal = total - leftTotal;
      const nextLeftTotal = leftTotal + delta;
      const leftScale = leftTotal > 0 ? nextLeftTotal / leftTotal : 1;
      const rightScale = rightTotal > 0 ? (total - nextLeftTotal) / rightTotal : 1;
      for (const [childIndex, size] of start.entries()) {
        desired[childIndex] = size * (childIndex <= index ? leftScale : rightScale);
      }
    }

    const { sizes, limited } = fitSizes(desired, children, total);
    children.forEach((child, childIndex) => {
      child.size = Math.max(0, sizes[childIndex] ?? 0);
    });
    if (this.layout === 'stack') {
      this.applyStackSizes(
        this.stackSections,
        this.stackSections.filter((s) => !s.collapsed),
      );
    } else {
      this.applySizes();
    }
    this.reportLimits(limited, children);
  }

  private reportLimits(
    limited: Array<{ index: number; requested: number; size: number }>,
    children: ResizablePanelNode[],
  ): void {
    for (const { index, requested, size } of limited) {
      const child = children[index];
      if (!child || this.limitedTargets.has(child)) continue;
      this.limitedTargets.add(child);
      emitResizeLimit(
        child,
        resizeKind(child),
        this.resizeOrientation,
        requested,
        limitsOf(child),
        size,
      );
    }
  }

  private modifierPressed(event: {
    altKey: boolean;
    ctrlKey: boolean;
    metaKey: boolean;
    shiftKey: boolean;
  }): boolean {
    switch (this.resizeModifier) {
      case 'alt':
        return event.altKey;
      case 'ctrl':
        return event.ctrlKey;
      case 'meta':
        return event.metaKey;
      case 'shift':
        return event.shiftKey;
      case 'none':
        return false;
      default:
        return event.altKey;
    }
  }

  private clearResizeVisual(): void {
    this.resizingChild?.removeAttribute('data-resizing');
    this.resizingChild = null;
  }

  private emitResize(): void {
    this.emit('lm-panel-resize', {
      orientation: this.resizeOrientation,
      sizes: this.resizableChildren.map((child) => child.size),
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
    const owner = handle.getRootNode();
    if (!(owner instanceof ShadowRoot)) return null;

    const child = path.find(
      (node): node is LmPanelZone | LmPanelGroup =>
        node instanceof HTMLElement &&
        node.parentElement === this &&
        (node.localName === 'lm-panel-zone' || node.localName === 'lm-panel-group'),
    );
    if (!child || owner.host !== child) return null;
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
    const index =
      this.layout === 'stack' ? this.resizableChildren.indexOf(result.child) : result.index;
    if (index < 0 || index >= this.resizableChildren.length - 1) return;
    this.clearResizeVisual();
    this.resizingChild = result.child;
    result.child.setAttribute('data-resizing', '');
    this.resizable.start(index, event);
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

  private interactiveEvent(event: Event): boolean {
    return event
      .composedPath()
      .some(
        (node): boolean =>
          node instanceof HTMLElement &&
          node.matches(
            'button, a, input, select, textarea, [part~="close"], [part~="actions"], [slot="actions"], [part~="control"]',
          ),
      );
  }

  private startRelocation(event: PointerEvent): boolean {
    if (!this.relocatable || this !== this.relocationRoot) return false;
    if (this.interactiveEvent(event)) return false;
    const path = event.composedPath();
    const handle = path.find(
      (node): node is HTMLElement =>
        node instanceof HTMLElement &&
        (node.classList.contains('drag-handle') ||
          (this.reorderable &&
            (node.localName === 'summary' ||
              node.localName === 'lm-tab' ||
              node.matches('[part~="header"]')))),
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
    this.relocationFrom = result.zone.panels.indexOf(result.panel);
    this.relocationSourceElement = tab ?? result.panel;
    this.dragOriginX = event.clientX;
    this.dragOriginY = event.clientY;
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
    this.lastPointerX = event.clientX;
    this.lastPointerY = event.clientY;
    if (target !== this.previewTarget) {
      this.clearDropTarget(this.previewTarget);
      this.previewTarget = target;
    }

    if (this.relocationKind === 'tab') {
      this.updateTabPreview(target, event);
      return;
    }

    this.splitTarget = null;
    this.splitSide = null;
    if (!target) return;

    target.removeAttribute('data-drop-target');
    target.removeAttribute('data-drop-split');
    const side = this.splitSideAt(target, event.clientX, event.clientY);
    if (side) {
      this.splitTarget = target;
      this.splitSide = side;
      target.setAttribute('data-drop-split', side);
    } else {
      target.setAttribute('data-drop-target', '');
    }
  }

  private updateTabPreview(target: LmPanelZone | null, event: PointerEvent): void {
    if (!this.isTabOutsideStrip(event)) {
      if (this.relocationKind === 'tab' && this.relocationPanel && this.relocationSource) {
        this.relocationSource.reorderAt(this.relocationPanel.name, event.clientX, event.clientY);
      }
      this.deactivateDragVisual();
      this.clearSplitDwell();
      this.previewTarget?.removeAttribute('data-drop-target');
      this.previewTarget?.removeAttribute('data-drop-split');
      return;
    }

    this.activateDragVisual();

    if (!target) {
      this.clearSplitDwell();
      return;
    }

    const content = target.contentRect;
    const overContent = content != null && this.pointInRect(event.clientX, event.clientY, content);
    if (!overContent) {
      this.clearSplitDwell();
      target.removeAttribute('data-drop-split');
      if (target === this.relocationSource) target.removeAttribute('data-drop-target');
      else target.setAttribute('data-drop-target', '');
      return;
    }

    if (this.splitTarget === target && this.splitSide) {
      const side = this.splitSideForContent(target);
      this.splitSide = side;
      target.removeAttribute('data-drop-target');
      target.setAttribute('data-drop-split', side);
      return;
    }

    target.removeAttribute('data-drop-split');
    if (target !== this.relocationSource) target.setAttribute('data-drop-target', '');
    else target.removeAttribute('data-drop-target');
    this.scheduleSplit(target);
  }

  private isTabOutsideStrip(event: PointerEvent): boolean {
    if (!this.tabStartRect || !this.tabStripRect) return true;
    const strip = this.tabStripRect;
    if (this.pointInRect(event.clientX, event.clientY, strip)) return false;
    const dx = event.clientX - this.dragOriginX;
    const dy = event.clientY - this.dragOriginY;
    const left = this.tabStartRect.left + dx;
    const right = this.tabStartRect.right + dx;
    const top = this.tabStartRect.top + dy;
    const bottom = this.tabStartRect.bottom + dy;
    return right < strip.left || left > strip.right || bottom < strip.top || top > strip.bottom;
  }

  private pointInRect(x: number, y: number, rect: DOMRectReadOnly): boolean {
    return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
  }

  private splitSideForContent(zone: LmPanelZone): 'left' | 'right' | 'top' | 'bottom' {
    const rect = zone.contentRect ?? zone.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return 'right';
    const distances = [
      { side: 'left' as const, value: (this.lastPointerX - rect.left) / rect.width },
      { side: 'right' as const, value: (rect.right - this.lastPointerX) / rect.width },
      { side: 'top' as const, value: (this.lastPointerY - rect.top) / rect.height },
      { side: 'bottom' as const, value: (rect.bottom - this.lastPointerY) / rect.height },
    ].sort((a, b) => a.value - b.value);
    return distances[0]?.side ?? 'right';
  }

  private scheduleSplit(target: LmPanelZone): void {
    if (this.splitTimer && this.splitCandidate === target) return;
    this.clearSplitDwell();
    this.splitCandidate = target;
    this.splitTimer = setTimeout(() => {
      this.splitTimer = null;
      const candidate = this.splitCandidate;
      if (!candidate || !this.relocationPanel) return;
      const side = this.splitSideForContent(candidate);
      this.splitTarget = candidate;
      this.splitSide = side;
      candidate.removeAttribute('data-drop-target');
      candidate.setAttribute('data-drop-split', side);
      this.requestUpdate();
    }, 50);
  }

  private clearSplitDwell(): void {
    if (this.splitTimer) {
      clearTimeout(this.splitTimer);
      this.splitTimer = null;
    }
    this.splitCandidate = null;
    this.splitTarget = null;
    this.splitSide = null;
  }

  private activateDragVisual(): void {
    this.dragActive = true;
    this.tabVisual = this.relocationKind === 'tab';
    this.setAttribute('data-relocating', '');
    this.setAttribute('data-relocation-kind', this.relocationKind);
    this.relocationSourceElement?.setAttribute('data-relocating', '');
    this.requestUpdate();
  }

  private deactivateDragVisual(): void {
    if (!this.dragActive) return;
    this.dragActive = false;
    this.tabVisual = false;
    this.requestUpdate();
    this.removeAttribute('data-relocating');
    this.removeAttribute('data-relocation-kind');
    this.relocationSourceElement?.removeAttribute('data-relocating');
  }

  private finishRelocation(target: LmPanelZone | null, event?: PointerEvent): void {
    const panel = this.relocationPanel;
    const source = this.relocationSource;
    const splitTarget = this.splitTarget;
    const splitSide = this.splitSide;
    const sourceElement = this.relocationSourceElement;
    const tabVisual = this.tabVisual;
    const relocationFrom = this.relocationFrom;

    this.clearSplitDwell();
    this.relocationPanel = null;
    this.relocationSource = null;
    this.relocationSourceElement = null;
    this.relocationFrom = -1;
    this.previewTarget = null;
    this.splitTarget = null;
    this.splitSide = null;
    this.tabStartRect = null;
    this.tabStripRect = null;
    this.dragActive = false;
    this.dragLabel = '';
    this.requestUpdate();
    this.removeAttribute('data-relocating');
    this.removeAttribute('data-relocation-kind');
    this.relocationZones().forEach((zone) => this.clearDropTarget(zone));
    sourceElement?.removeAttribute('data-relocating');

    if (!panel || !source) return;
    if (!target) {
      if (event) {
        this.emit('lm-panel-detach', {
          name: panel.name,
          from: source.name,
          panel,
          clientX: event.clientX,
          clientY: event.clientY,
        });
      }
      return;
    }
    if (splitTarget && splitSide) {
      this.splitZone(splitTarget, splitSide, panel, source);
      return;
    }
    if (target !== source) {
      this.movePanel(panel, source, target);
      return;
    }
    if (!event) return;

    if (this.relocationKind === 'tab') {
      const to = source.panels.indexOf(panel);
      if (relocationFrom >= 0 && to !== relocationFrom) {
        this.emit('lm-panel-reorder', {
          name: panel.name,
          zone: source.name,
          from: relocationFrom,
          to,
        });
      }
      return;
    }
    if (tabVisual) return;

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
    if (parent instanceof LmPanelGroup && parent.layout === 'stack') {
      parent.splitStackSection(target, side, panel, source);
      return;
    }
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
    newZone.reorderable = this.relocationRoot.reorderable;
    target.size = 50;

    source.releasePanel(panel.name);
    target.replaceWith(group);
    group.append(target);
    newZone.append(panel);
    if (side === 'left' || side === 'top') group.insertBefore(newZone, target);
    else group.append(newZone);

    group.sync();
    if (parent instanceof LmPanelGroup) {
      parent.sync();
      parent.requestUpdate();
    }

    newZone.select(panel.name);
    this.emit('lm-panel-split', {
      target: target.name,
      zone: name,
      orientation: group.orientation,
      side,
    });
    this.emit('lm-panel-move', { name: panel.name, from: source.name, to: name });
  }

  private splitStackSection(
    target: LmPanelZone,
    side: 'left' | 'right' | 'top' | 'bottom',
    panel: LmPanel,
    source: LmPanelZone,
  ): void {
    const newZone = document.createElement('lm-panel-zone') as LmPanelZone;
    const name = createId('lm-panel-zone');
    newZone.name = name;
    newZone.label = panel.heading || panel.name || name;
    newZone.autoCreated = true;
    newZone.collapsible = target.collapsible;
    newZone.relocatable = this.relocationRoot.relocatable;
    newZone.reorderable = this.relocationRoot.reorderable;
    newZone.size = 50;
    target.size = 50;

    source.releasePanel(panel.name);
    newZone.append(panel);
    const before = side === 'left' || side === 'top';
    this.insertBefore(newZone, before ? target : target.nextSibling);
    this.sync();
    this.requestUpdate();
    newZone.select(panel.name);

    this.emit('lm-panel-split', {
      target: target.name,
      zone: name,
      orientation: 'vertical',
      side: before ? 'top' : 'bottom',
    });
    this.emit('lm-panel-move', { name: panel.name, from: source.name, to: name });
  }

  private movePanel(panel: LmPanel, source: LmPanelZone, target: LmPanelZone, focus = false): void {
    const name = panel.name;
    if (target.collapsed) target.collapsed = false;
    source.releasePanel(name);
    target.append(panel);
    target.select(name);

    // Reapply sizes and divider handles synchronously so the gap and its hit
    // area never disappear between the DOM move and the next slotchange.
    for (const zone of [source, target]) {
      const group = zone.parentElement;
      if (!(group instanceof LmPanelGroup)) continue;
      group.sync();
      group.requestUpdate();
    }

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

  private readonly handleZoneCollapse = (event: Event): void => {
    if (this.layout !== 'stack') return;
    const detail = (event as CustomEvent<{ name?: string; collapsed?: boolean }>).detail;
    if (!detail || detail.collapsed || !this.single) return;
    const section = this.stackSections.find((candidate) => candidate.name === detail.name);
    if (!section) return;
    queueMicrotask(() => {
      if (event.defaultPrevented) return;
      this.stackDisclosure.request(section, true);
      void section.updateComplete.then(() => section.scrollIntoView({ block: 'nearest' }));
    });
  };

  private readonly handleZoneCollapseChange = (event: Event): void => {
    if (this.layout !== 'stack') return;
    const detail = (event as CustomEvent<{ name?: string }>).detail;
    if (!detail?.name) return;
    this.requestUpdate();
  };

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
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        event.stopPropagation();
        const index = target.zone.panels.indexOf(target.panel);
        const delta = event.key === 'ArrowRight' ? 1 : -1;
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

    const section = path.find(
      (node): node is LmPanelZone =>
        node instanceof HTMLElement &&
        node.localName === 'lm-panel-zone' &&
        node.parentElement === this,
    );
    const collapse = path.find(
      (node): node is HTMLElement =>
        node instanceof HTMLElement && node.matches('[part~="collapse"]'),
    );
    const collapseOwner = collapse?.getRootNode();
    if (
      this.layout === 'stack' &&
      section &&
      collapse &&
      collapseOwner instanceof ShadowRoot &&
      collapseOwner.host === section &&
      this.stackDisclosure.handleKeydown(event, section, 'vertical')
    ) {
      return;
    }

    const result = this.childFromHandle(event);
    if (!result) return;

    const index =
      this.layout === 'stack' ? this.resizableChildren.indexOf(result.child) : result.index;
    if (index < 0 || index >= this.resizableChildren.length - 1) return;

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
    this.dragSizes = this.resizableChildren.map((child) => child.size);
    this.resizeScale = this.gapResizeScale();
    this.limitedTargets.clear();
    result.child.setAttribute('data-resizing', '');
    this.applyDelta(index, direction * step, this.modifierPressed(event) ? 'pair' : 'proportional');
    this.dragSizes = [];
    this.resizeScale = 1;
    result.child.removeAttribute('data-resizing');
    this.emitResize();
  };

  private readonly handleSlotChange = (): void => {
    this.sync();
    this.requestUpdate();
    this.scheduleAutoRemove();
    this.scheduleNormalize();
  };

  private scheduleNormalize(): void {
    if (this.normalizeScheduled || !this.hasUpdated) return;
    this.normalizeScheduled = true;
    queueMicrotask(() => {
      this.normalizeScheduled = false;
      this.normalize();
    });
  }

  /**
   * Collapses redundant auto-created groups.
   *
   * Same-orientation groups are flattened into their parent and single-child
   * auto-created groups are replaced by that child. Explicitly authored groups
   * are left as nesting boundaries.
   */
  normalize(): void {
    for (const child of this.layoutChildren) {
      if (child instanceof LmPanelGroup) child.normalize();
    }

    if (this.layout !== 'stack') {
      for (const child of [...this.layoutChildren]) {
        if (!(child instanceof LmPanelGroup)) continue;
        if (!child.autoCreated || child.orientation !== this.orientation) continue;
        if (child.layout === 'stack') continue;
        this.flattenGroup(child);
      }
    }

    if (
      this.autoCreated &&
      this.parentElement?.localName === 'lm-panel-group' &&
      this.layoutChildren.length === 1
    ) {
      this.unwrap(this.layoutChildren[0]!);
    }
  }

  private flattenGroup(group: LmPanelGroup): void {
    const parent = group.parentElement;
    if (!parent) return;
    const size = Number.isFinite(group.size) ? group.size : 100;
    const parentGroup = parent instanceof LmPanelGroup ? parent : null;
    const previous = this.reconciling;
    this.reconciling = true;
    group.reconciling = true;
    for (const child of [...group.layoutChildren]) {
      const childSize = Number.isFinite(child.size) ? child.size : 100;
      child.size = (size * childSize) / 100;
      parent.insertBefore(child, group);
    }
    group.remove();
    group.reconciling = false;
    this.reconciling = previous;
    parentGroup?.sync();
  }

  private unwrap(child: LmPanelZone | LmPanelGroup): void {
    const parent = this.parentElement;
    if (!parent) return;
    const parentGroup = parent instanceof LmPanelGroup ? parent : null;
    const previous = this.reconciling;
    this.reconciling = true;
    const size = Number.isFinite(this.size) ? this.size : child.size;
    if (Number.isFinite(size)) child.size = size;
    parent.insertBefore(child, this);
    this.remove();
    this.reconciling = previous;
    parentGroup?.sync();
    parentGroup?.normalize();
  }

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
