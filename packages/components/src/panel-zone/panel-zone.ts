import { html, nothing, type PropertyValues } from 'lit';
import {
  animateFlip,
  createId,
  defineElement,
  DisclosureGroupController,
  LumbreElement,
  parseDuration,
  prefersReducedMotion,
  ReorderGesture,
  ResizeGesture,
  TabsController,
  type ResizeOrientation,
} from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import { panelZoneStyles } from './panel-zone.styles.js';
import '../scrollbar/scrollbar.js';
import type { LmPanel } from '../panel/panel.js';
import '../tabs/tab.js';
import type { LmTab } from '../tabs/tab.js';
import { emitResizeLimit, fitSizes, limitsOf, type ResizablePanelNode } from '../panel/resize.js';

export type PanelZoneLayout = 'tabs' | 'stack';

/**
 * A leaf region that arranges its `lm-panel` children as tabs or as a stack.
 *
 * The zone owns selection, tab roving focus and close handling for its direct
 * panels. It does not move panels between zones; that is the parent
 * `lm-panel-group`'s responsibility.
 *
 * @summary Leaf panel zone with tabs or stacked panels.
 *
 * @customElement lm-panel-zone
 *
 * @slot - `lm-panel` elements.
 *
 * @part base - The zone container.
 * @part chrome - The tab strip row that holds the collapse control.
 * @part collapse - The section collapse control.
 * @part tablist - The tab strip.
 * @part tab - The tab trigger.
 * @part tab-close - The tab close control.
 * @part panels - The themed panel scroller.
 * @part resize-handle - The divider handle assigned by the group.
 * @part resize-grip - The grip shown on hover, focus or while resizing.
 *
 * @cssprop --lm-panel-zone-bg - Zone background.
 * @cssprop --lm-panel-zone-border - Tab strip and divider border.
 * @cssprop --lm-panel-divider-size - Gap between children and divider hit area.
 * @cssprop --lm-panel-divider-color - Grip border color.
 * @cssprop --lm-panel-zone-tab-gap - Space between tabs.
 * @cssprop --lm-panel-zone-tab-height - Tab strip minimum height.
 * @cssprop --lm-panel-zone-tab-inset - Inline inset of the tab strip and tab content.
 * @cssprop --lm-panel-zone-stack-gap - Space between stacked panels.
 * @cssprop --lm-panel-zone-stack-padding - Stack padding.
 *
 * @fires lm-zone-select - Emitted when the selected panel changes. `detail` has `name` and `previous`.
 * @fires lm-zone-collapse-request - Cancelable section collapse request. `detail` has `name` and `collapsed`.
 * @fires lm-zone-collapse - Emitted after the section collapse state changes. `detail` has `name` and `collapsed`.
 * @fires lm-panel-close - Emitted when a tab close control removes a panel.
 * @fires lm-panel-resize - Emitted after resizing expanded stack panels.
 * @fires lm-panel-resize-limit - Emitted when a panel or zone resize crosses its limits.
 * @fires lm-panel-reorder - Emitted after reordering a panel inside the zone.
 */
export class LmPanelZone extends LumbreElement {
  static styles = panelZoneStyles;

  static properties = {
    name: { type: String, reflect: true },
    layout: { type: String, reflect: true },
    selected: { type: String, reflect: true },
    label: { type: String },
    size: { type: Number },
    resizeHandle: { attribute: 'resize-handle', type: String, reflect: true },
    relocatable: { type: Boolean, reflect: true },
    reorderable: { type: Boolean, reflect: true },
    single: { type: Boolean, reflect: true },
    collapsible: { type: Boolean, reflect: true },
    collapsed: { type: Boolean, reflect: true },
    stackAnimating: { state: true },
    autoCreated: { attribute: 'auto-created', type: Boolean, reflect: true },
    minSize: { attribute: 'min-size', type: Number },
    maxSize: { attribute: 'max-size', type: Number },
  };

  /** Identifier used by the parent group. */
  declare name: string;
  /** Tabbed or stacked arrangement. */
  declare layout: PanelZoneLayout;
  /** Selected panel name in tab layout. */
  declare selected: string;
  /** Accessible name for the tab list. */
  declare label: string;
  /** Percentage size assigned by the parent group. */
  declare size: number;
  /** Divider orientation assigned by the parent group. */
  declare resizeHandle: ResizeOrientation | '';
  /** Enables relocation handles on panels and tabs. */
  declare relocatable: boolean;
  /** Enables pointer and keyboard reordering inside the zone. */
  declare reorderable: boolean;
  /** Restricts stack layout to one expanded panel at a time. */
  declare single: boolean;
  /** Shows the section collapse control in the tab strip. */
  declare collapsible: boolean;
  /** Collapses the section, hiding its tab panels. */
  declare collapsed: boolean;
  /** Keeps the tab panels mounted while a stack group animates the section. @internal */
  declare stackAnimating: boolean;
  /** Removes the zone automatically when it becomes empty. */
  declare autoCreated: boolean;
  /** Minimum percentage size assigned by the parent group. */
  declare minSize: number;
  /** Maximum percentage size assigned by the parent group. */
  declare maxSize: number;

  private readonly panelsId: string;
  private readonly tabsController = new TabsController<LmTab, LmPanel>({
    host: this,
    tabs: () => this.tabElements,
    panels: () => this.panels,
    selected: () => this.selected,
    select: (name) => this.select(name),
    focus: (tab) => tab.focus(),
    scrollIntoView: (tab) => tab.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }),
    syncPanel: (panel, tab, selected) => {
      if (!tab) {
        panel.selected = false;
        return;
      }
      panel.panelMode = 'tab';
      panel.labelledBy = '';
      panel.selected = selected;
    },
  });
  private reorderPanelOrder: string[] = [];
  private readonly reorder = new ReorderGesture<HTMLElement>(this, {
    items: () => (this.layout === 'tabs' ? this.tabElements : this.panels),
    enabled: () => this.reorderable && !(this.relocatable && this.closest('lm-panel-group')),
    handle: (item) => this.reorderHandle(item),
    canStart: (event) => !this.interactiveEvent(event),
    axis: () => (this.layout === 'tabs' ? 'x' : 'y'),
    insert: (item, target, after) => this.insertReordered(item, target, after),
    scrollContainer: () => this.reorderScrollContainer(),
    onDragStart: () => {
      this.reorderPanelOrder = this.panels.map((panel) => panel.name);
      this.setAttribute('data-reordering', '');
    },
    onDragEnd: () => this.removeAttribute('data-reordering'),
    onReorder: ({ item, from, to }) => this.finishReorder(item, from, to),
  });
  private readonly stackDisclosure = new DisclosureGroupController<LmPanel>({
    items: () => this.panels.filter((panel) => panel.collapsible),
    single: () => this.single,
    isOpen: (panel) => !panel.collapsed,
    setOpen: (panel, open) => {
      panel.collapsed = !open;
    },
    focus: (panel) => panel.focusSummary(),
  });
  private readonly panelExpanded = new Map<LmPanel, boolean>();
  private readonly panelGrow = new Map<LmPanel, number>();
  private stackAnimations: Animation[] = [];
  private stackAnimationToken = 0;
  private readonly resizable = new ResizeGesture(this, {
    orientation: () => 'vertical',
    origin: () => this,
    onStart: () => {
      this.cancelStackAnimation();
      this.capturePanelSizes();
    },
    onResize: (index, delta) => this.resizePanelPair(index, delta),
    onEnd: () => this.endPanelResize(),
  });
  private panelDragSizes: number[] = [];
  private resizingPanel: LmPanel | null = null;
  private readonly limitedPanels = new Set<HTMLElement>();

  constructor() {
    super();
    this.name = '';
    this.layout = 'tabs';
    this.selected = '';
    this.label = '';
    this.size = Number.NaN;
    this.resizeHandle = '';
    this.relocatable = false;
    this.reorderable = false;
    this.single = false;
    this.collapsible = false;
    this.collapsed = false;
    this.stackAnimating = false;
    this.autoCreated = false;
    this.minSize = 10;
    this.maxSize = 100;
    this.panelsId = createId('lm-panel-zone-panels');
    enableLocaleUpdates(this);
  }

  /** Direct panel children, in DOM order. */
  get panels(): LmPanel[] {
    return Array.from(this.children ?? []).filter(
      (child): child is LmPanel => child.localName === 'lm-panel',
    );
  }

  /** Tab triggers created by the zone, in DOM order. @internal */
  get tabElements(): LmTab[] {
    return Array.from(this.shadowRoot?.querySelectorAll<LmTab>('lm-tab') ?? []);
  }

  /** Container that holds the zone tab triggers. @internal */
  get tabTrack(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>('[part~="tablist-track"]') ?? null;
  }

  /** Bounding rectangle of the tab strip, or null when stacked. */
  get tabStripRect(): DOMRect | null {
    const strip = this.shadowRoot?.querySelector<HTMLElement>('[part~="tablist"]');
    return strip ? strip.getBoundingClientRect() : null;
  }

  /** Bounding rectangle of the tab strip row, including the collapse control. @internal */
  get chromeRect(): DOMRect | null {
    const chrome = this.shadowRoot?.querySelector<HTMLElement>('[part~="chrome"]');
    return chrome ? chrome.getBoundingClientRect() : null;
  }

  /** Bounding rectangle of the content area that holds the panels. */
  get contentRect(): DOMRect | null {
    const content = this.shadowRoot?.querySelector<HTMLElement>('[part~="panels"]');
    return content ? content.getBoundingClientRect() : null;
  }

  /** Bounding rectangle of a tab trigger, by panel name. */
  tabRect(name: string): DOMRect | null {
    const buttons = this.shadowRoot?.querySelectorAll<HTMLElement>('[data-lm-panel-tab]');
    for (const button of buttons ?? []) {
      if (button.dataset.panelName === name) return button.getBoundingClientRect();
    }
    return null;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('lm-panel-close', this.handleClose);
    this.addEventListener('lm-panel-collapse-request', this.handlePanelCollapse);
    this.addEventListener('lm-close', this.handleTabClose);
    this.addEventListener('click', this.handleTabClick);
    this.addEventListener('keydown', this.handleKeydown);
    this.addEventListener('pointerdown', this.handlePointerDown);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('lm-panel-close', this.handleClose);
    this.removeEventListener('lm-panel-collapse-request', this.handlePanelCollapse);
    this.removeEventListener('lm-close', this.handleTabClose);
    this.removeEventListener('click', this.handleTabClick);
    this.removeEventListener('keydown', this.handleKeydown);
    this.removeEventListener('pointerdown', this.handlePointerDown);
    this.resizable.destroy();
    this.reorder.destroy();
    super.disconnectedCallback();
  }

  /** Selects a panel by name and emits `lm-zone-select`. */
  select(name: string, emit = true): void {
    if (!this.panels.some((panel) => panel.name === name)) return;
    const previous = this.selected;
    if (previous === name) return;
    this.selected = name;
    if (emit) this.emit('lm-zone-select', { name, previous });
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    if (this.children) this.sync();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (changed.has('collapsed')) {
      this.emit('lm-zone-collapse', { name: this.name, collapsed: this.collapsed });
    }
    this.syncTabs();
    this.scheduleAutoRemove();
  }

  protected render() {
    const tabs = this.layout === 'tabs';

    return html`<div part="base" class="base">
        ${
          tabs
            ? html`<div part="chrome" class="chrome">
                ${this.renderCollapseControl()}
                <lm-scrollbar part="tablist" class="tablist" .focusable=${false}>
                  <div
                    part="tablist-track"
                    class="tablist-track"
                    role="tablist"
                    aria-orientation="horizontal"
                    aria-label=${this.label || msg('Panels', { id: 'panelZone.label' })}
                  ></div>
                </lm-scrollbar>
              </div>`
            : nothing
        }
        ${
          tabs
            ? html`<lm-scrollbar
                part="panels"
                class="panels"
                id=${this.panelsId}
                .focusable=${false}
                ?hidden=${this.collapsed && !this.stackAnimating}
                ?inert=${this.collapsed && !this.stackAnimating}
              >
                <slot @slotchange=${this.handleSlotChange}></slot>
              </lm-scrollbar>`
            : html`<div part="panels" class="panels stack">
                <slot @slotchange=${this.handleSlotChange}></slot>
              </div>`
        }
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
      </div>`;
  }

  private renderCollapseControl() {
    if (!this.collapsible) return nothing;
    return html`<button
      part="collapse"
      class="collapse"
      type="button"
      aria-expanded=${this.collapsed ? 'false' : 'true'}
      aria-controls=${this.panelsId}
      aria-label=${
        this.collapsed
          ? msg('Expand', { id: 'panel.expand' })
          : msg('Collapse', { id: 'panel.collapse' })
      }
      @click=${this.requestCollapse}
    >
      <span class="chevron" aria-hidden="true"></span>
    </button>`;
  }

  private readonly requestCollapse = (): void => {
    const collapsed = !this.collapsed;
    const event = this.emit(
      'lm-zone-collapse-request',
      { name: this.name, collapsed },
      { cancelable: true },
    );
    if (!event.defaultPrevented) this.collapsed = collapsed;
  };

  /** Focuses the section collapse control, or the selected tab when absent. */
  focusChrome(): void {
    const collapse = this.shadowRoot?.querySelector<HTMLElement>('[part~="collapse"]');
    if (collapse) {
      collapse.focus();
      return;
    }
    this.focusTab(this.selected || this.panels[0]?.name || '');
  }

  private syncTabs(): void {
    if (this.layout !== 'tabs') return;
    const track = this.shadowRoot?.querySelector<HTMLElement>('[part~="tablist-track"]');
    if (!track) return;

    const panels = this.panels;
    const tabs = new Map<string, LmTab>();
    for (const tab of this.tabElements) tabs.set(tab.name, tab);

    for (const panel of panels) {
      let tab = tabs.get(panel.name);
      if (!tab) {
        tab = document.createElement('lm-tab') as LmTab;
        tab.name = panel.name;
        tab.setAttribute('exportparts', 'base: tab, close: tab-close');
        tab.setAttribute('data-lm-panel-tab', '');
        track.append(tab);
        tabs.set(panel.name, tab);
      }
      tab.dataset.panelName = panel.name;
      tab.closable = panel.closable;
      tab.dragHandle = this.relocatable || this.reorderable;
      this.updateTabContent(tab, panel);
    }

    for (const [name, tab] of tabs) {
      if (!panels.some((panel) => panel.name === name)) tab.remove();
    }

    let index = 0;
    for (const panel of panels) {
      const tab = tabs.get(panel.name);
      if (!tab) continue;
      if (track.children[index] !== tab) {
        track.insertBefore(tab, track.children[index] ?? null);
      }
      index += 1;
    }

    const selected = this.tabsController.resolveSelected();
    if (selected !== this.selected) this.selected = selected;
    this.tabsController.sync(selected);

    // Tabs live in the zone shadow root while panels are light-DOM children,
    // so `aria-controls` would be an invalid cross-root IDREF. Panels carry
    // their own `aria-label` from the heading instead.
    for (const tab of this.tabElements) tab.controls = '';
  }

  private updateTabContent(tab: LmTab, panel: LmPanel): void {
    const label = this.labelOf(panel);
    tab.label = label;
    this.adoptPanelHeader(panel, tab);

    let icon = tab.querySelector<HTMLElement>(':scope > lm-icon[data-lm-tab-icon]');
    const hasSlottedIcon = tab.querySelector(':scope > [slot="icon"]') != null;
    if (panel.icon && !hasSlottedIcon) {
      if (!icon) {
        icon = document.createElement('lm-icon');
        icon.setAttribute('data-lm-tab-icon', '');
        icon.setAttribute('slot', 'icon');
        tab.prepend(icon);
      }
      icon.setAttribute('name', panel.icon);
    } else if (icon) {
      icon.remove();
    }

    tab.toggleAttribute('data-has-icon', Boolean(panel.icon) || hasSlottedIcon);
    tab.toggleAttribute('data-has-actions', tab.querySelector(':scope > [slot="actions"]') != null);
  }

  private adoptPanelHeader(panel: LmPanel, tab: LmTab): void {
    if (this.layout !== 'tabs') return;
    for (const node of Array.from(panel.children)) {
      if (!(node instanceof HTMLElement)) continue;
      const slot = node.getAttribute('slot');
      if (slot !== 'header' && slot !== 'icon' && slot !== 'actions') continue;
      node.dataset.lmTabSlot = slot;
      if (slot === 'header') node.removeAttribute('slot');
      else node.setAttribute('slot', slot);
      tab.append(node);
    }
  }

  /** Restores header nodes adopted by the zone tab. @internal */
  releasePanel(name: string): void {
    const panel = this.panels.find((candidate) => candidate.name === name);
    if (!panel) return;
    this.resetStackStyles(panel);

    const tab = this.tabElements.find((candidate) => candidate.name === name);
    if (!tab) return;

    for (const node of Array.from(
      tab.querySelectorAll<HTMLElement>(':scope > [data-lm-tab-slot]'),
    )) {
      const slot = node.dataset.lmTabSlot;
      delete node.dataset.lmTabSlot;
      if (slot) node.setAttribute('slot', slot);
      else node.removeAttribute('slot');
      panel.append(node);
    }

    tab.querySelector(':scope > lm-icon[data-lm-tab-icon]')?.remove();
    tab.removeAttribute('data-has-icon');
    tab.removeAttribute('data-has-actions');
  }

  private releaseAllPanelHeaders(): void {
    for (const panel of this.panels) this.releasePanel(panel.name);
  }

  /** Focuses the tab trigger or stack summary for a panel name. */
  focusPanel(name: string): void {
    const panel = this.panels.find((candidate) => candidate.name === name);
    if (!panel) return;
    if (this.layout === 'stack') panel.focusSummary();
    else this.focusTab(name);
  }

  /** Reorders a panel to an absolute index. @internal */
  reorderTo(name: string, index: number): { from: number; to: number } | null {
    const panel = this.panels.find((candidate) => candidate.name === name);
    if (!panel) return null;
    const from = this.panels.indexOf(panel);
    const remaining = this.panels.filter((candidate) => candidate !== panel);
    const targetIndex = Math.min(Math.max(0, index), remaining.length);
    if (targetIndex === from) return { from, to: from };

    const elements =
      this.layout === 'tabs'
        ? [...(this.shadowRoot?.querySelectorAll<HTMLElement>('[data-lm-panel-tab]') ?? [])]
        : this.panels;
    const track =
      this.layout === 'tabs'
        ? this.shadowRoot?.querySelector<HTMLElement>('[part~="tablist-track"]')
        : null;
    const tabByName = new Map(
      [...(track?.querySelectorAll<HTMLElement>('lm-tab') ?? [])].map((tab) => [
        tab.getAttribute('name') ?? '',
        tab,
      ]),
    );
    let to = from;
    animateFlip(elements, () => {
      this.insertBefore(panel, remaining[targetIndex] ?? null);
      this.sync();
      if (track) {
        let index = 0;
        for (const candidate of this.panels) {
          const tab = tabByName.get(candidate.name);
          if (!tab) continue;
          if (track.children[index] !== tab) {
            track.insertBefore(tab, track.children[index] ?? null);
          }
          index += 1;
        }
      }
      this.requestUpdate();
      to = this.panels.indexOf(panel);
    });
    return { from, to };
  }

  /** Reorders a panel at a pointer position inside the zone. @internal */
  reorderAt(name: string, x: number, y: number): { from: number; to: number } | null {
    const panel = this.panels.find((candidate) => candidate.name === name);
    if (!panel) return null;
    const from = this.panels.indexOf(panel);
    const remaining = this.panels.filter((candidate) => candidate !== panel);
    let index: number;

    if (this.layout === 'tabs') {
      const allTabs = [
        ...(this.shadowRoot?.querySelectorAll<HTMLElement>('[data-lm-panel-tab]') ?? []),
      ];
      const dragged = allTabs.find((tab) => tab.dataset.panelName === name);
      if (dragged) {
        const rect = this.layoutRect(dragged);
        if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
          return { from, to: from };
        }
      }
      const tabs = allTabs.filter((button) => button.dataset.panelName !== name);
      const entries = tabs.map((button) => ({ button, rect: this.layoutRect(button) }));
      const arranged = entries.some(({ rect }) => rect.width > 0 || rect.height > 0);

      if (!arranged) {
        index = entries.filter(({ rect }) => x > rect.left + rect.width / 2).length;
      } else {
        let nearest = entries[0];
        let nearestDistance = Number.POSITIVE_INFINITY;
        for (const entry of entries) {
          const { rect } = entry;
          if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
            nearest = entry;
            break;
          }
          const dx = Math.max(rect.left - x, 0, x - rect.right);
          const dy = Math.max(rect.top - y, 0, y - rect.bottom);
          const distance = Math.hypot(dx, dy);
          if (distance < nearestDistance) {
            nearest = entry;
            nearestDistance = distance;
          }
        }
        if (!nearest) {
          index = 0;
        } else {
          const after = x > nearest.rect.left + nearest.rect.width / 2;
          const target = remaining.findIndex(
            (candidate) => candidate.name === nearest.button.dataset.panelName,
          );
          index = target < 0 ? remaining.length : after ? target + 1 : target;
        }
      }
    } else {
      index = remaining.filter((candidate) => {
        const rect = this.layoutRect(candidate);
        return y > rect.top + rect.height / 2;
      }).length;
    }

    return this.reorderTo(name, index);
  }

  private layoutRect(element: HTMLElement): DOMRect {
    const parent = element.offsetParent as HTMLElement | null;
    const parentRect = parent?.getBoundingClientRect();
    const left = (parentRect?.left ?? 0) + element.offsetLeft;
    const top = (parentRect?.top ?? 0) + element.offsetTop;
    return new DOMRect(left, top, element.offsetWidth, element.offsetHeight);
  }

  private reorderHandle(item: HTMLElement): Element | null {
    if (item.localName === 'lm-tab') return item;
    const panel = item as LmPanel;
    return (
      panel.shadowRoot?.querySelector('[part~="header"]') ??
      panel.shadowRoot?.querySelector('[part~="drag-handle"]') ??
      panel
    );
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

  private insertReordered(item: HTMLElement, target: HTMLElement | null, after: boolean): void {
    if (this.layout !== 'tabs') {
      this.insertBefore(item, target ? (after ? target.nextSibling : target) : null);
      return;
    }
    const track = this.tabTrack;
    if (!track || !target) return;
    track.insertBefore(item, after ? target.nextSibling : target);
  }

  private reorderScrollContainer(): HTMLElement | null {
    if (this.layout !== 'tabs') return null;
    const scrollbar = this.shadowRoot?.querySelector<HTMLElement>('[part~="tablist"]');
    return scrollbar?.shadowRoot?.querySelector<HTMLElement>('[part="viewport"]') ?? null;
  }

  private finishReorder(item: HTMLElement, from: number, to: number): void {
    if (this.layout === 'tabs') {
      const order = this.tabElements.map((tab) => tab.name);
      const byName = new Map(this.panels.map((panel) => [panel.name, panel]));
      for (const name of order) {
        const panel = byName.get(name);
        if (panel) this.append(panel);
      }
      this.sync();
      const name = item.getAttribute('name') ?? '';
      const panelName = this.panels.find((panel) => panel.name === name)?.name ?? name;
      const previous = this.reorderPanelOrder.indexOf(panelName);
      const next = this.panels.findIndex((panel) => panel.name === panelName);
      if (previous >= 0 && next >= 0) {
        this.emit('lm-panel-reorder', {
          name: panelName,
          zone: this.name,
          from: previous,
          to: next,
        });
      }
      this.requestUpdate();
      return;
    }

    const panel = item as LmPanel;
    this.sync();
    this.requestUpdate();
    this.emit('lm-panel-reorder', { name: panel.name, zone: this.name, from, to });
  }

  private scheduleAutoRemove(): void {
    if (!this.autoCreated || !this.isConnected || !this.hasUpdated) return;
    queueMicrotask(() => {
      if (!this.isConnected || !this.autoCreated || this.panels.length > 0) return;
      this.remove();
    });
  }

  private sync(): void {
    const panels = this.panels;
    const tabs = this.layout === 'tabs';
    const names = panels.map((panel) => panel.name);

    if (tabs && !names.includes(this.selected)) {
      this.selected = names[0] ?? '';
    }
    if (!tabs && this.selected !== '') this.selected = '';
    if (!tabs) this.releaseAllPanelHeaders();

    for (const panel of panels) {
      if (!panel.id) panel.id = createId('lm-panel');
      panel.relocatable = this.relocatable;
      panel.reorderable = this.reorderable;
      if (tabs) {
        panel.panelMode = 'tab';
        panel.labelledBy = '';
        panel.selected = panel.name === this.selected;
      } else {
        panel.panelMode = 'stack';
        panel.labelledBy = '';
        panel.selected = true;
      }
    }

    if (!tabs) this.syncStackDisclosure();
    this.syncStackPanels(panels);
  }

  private syncStackPanels(panels: LmPanel[]): void {
    if (this.layout !== 'stack') {
      this.cancelStackAnimation();
      this.panelExpanded.clear();
      this.panelGrow.clear();
      for (const panel of panels) this.resetStackStyles(panel);
      return;
    }

    const previousExpanded = new Map(this.panelExpanded);
    const fromGrow = new Map<LmPanel, number>();
    let changed = false;
    for (const panel of panels) {
      const next = !panel.collapsed;
      const previous = previousExpanded.get(panel);
      const grow = this.panelGrow.get(panel);
      fromGrow.set(
        panel,
        typeof grow === 'number' ? grow : previous === true ? Math.max(0, panel.size) : 0,
      );
      if (previous === undefined) this.panelExpanded.set(panel, next);
      else if (previous !== next) {
        changed = true;
        this.panelExpanded.set(panel, next);
      }
    }
    for (const panel of [...this.panelExpanded.keys()]) {
      if (panels.includes(panel)) continue;
      this.panelExpanded.delete(panel);
      this.panelGrow.delete(panel);
      this.resetStackStyles(panel);
    }

    const expanded = panels.filter((panel) => !panel.collapsed);
    const known = expanded.filter((panel) => Number.isFinite(panel.size));
    const total = known.reduce((sum, panel) => sum + panel.size, 0);

    if (expanded.length > 0) {
      if (known.length !== expanded.length || total <= 0) {
        const each = 100 / expanded.length;
        for (const panel of expanded) panel.size = each;
      } else if (expanded.length === panels.length && Math.abs(total - 100) > 0.01) {
        // Keep the stored ratios while some panels are collapsed so reopening
        // restores the previous distribution instead of compressing it.
        const scale = 100 / total;
        for (const panel of expanded) panel.size = Math.max(0, panel.size) * scale;
      }
    }

    this.cancelStackAnimation();
    if (changed && this.hasUpdated && this.canAnimateStack(panels)) {
      this.animateStackPanels(panels, expanded, previousExpanded, fromGrow);
      return;
    }
    this.applyStackPanels(panels, expanded);
  }

  private canAnimateStack(panels: LmPanel[]): boolean {
    if (prefersReducedMotion()) return false;
    const first = panels[0];
    return Boolean(first && typeof first.animate === 'function');
  }

  private resetStackStyles(panel: LmPanel): void {
    panel.style.removeProperty('flex');
    panel.style.removeProperty('min-block-size');
    panel.style.removeProperty('block-size');
    panel.resizeHandle = '';
    panel.stackAnimating = false;
  }

  private applyStackPanels(panels: LmPanel[], expanded: LmPanel[]): void {
    const expandedSet = new Set(expanded);
    for (const panel of panels) {
      const grow = panel.collapsed ? 0 : Math.max(0, panel.size);
      panel.stackAnimating = false;
      panel.style.removeProperty('min-block-size');
      panel.resizeHandle = '';
      if (panel.collapsed) {
        const header = panel.shadowRoot?.querySelector<HTMLElement>('[part~="header"]');
        panel.style.flex = '0 0 auto';
        panel.style.blockSize = `${header?.offsetHeight ?? 0}px`;
      } else {
        panel.style.removeProperty('block-size');
        panel.style.flex = `${grow} 1 0%`;
      }
      this.panelGrow.set(panel, grow);
    }
    expanded.forEach((panel, index) => {
      panel.resizeHandle = index < expanded.length - 1 ? 'vertical' : '';
    });
    for (const panel of panels) {
      if (!expandedSet.has(panel)) panel.resizeHandle = '';
    }
  }

  private animateStackPanels(
    panels: LmPanel[],
    expanded: LmPanel[],
    previousExpanded: Map<LmPanel, boolean>,
    fromGrow: Map<LmPanel, number>,
  ): void {
    const styles = getComputedStyle(this);
    const duration = parseDuration(styles.getPropertyValue('--lm-panel-stack-duration'), 160);
    const easing = styles.getPropertyValue('--lm-panel-stack-easing').trim() || 'ease';
    if (duration <= 0) {
      this.applyStackPanels(panels, expanded);
      return;
    }

    const token = ++this.stackAnimationToken;
    const targetGrow = new Map<LmPanel, number>();
    for (const panel of panels) {
      targetGrow.set(panel, panel.collapsed ? 0 : Math.max(0, panel.size));
    }

    for (const panel of panels) {
      const from = fromGrow.get(panel) ?? targetGrow.get(panel) ?? 0;
      const target = targetGrow.get(panel) ?? 0;
      const wasExpanded = previousExpanded.get(panel);
      const opening = wasExpanded !== true && !panel.collapsed;
      const closing = wasExpanded === true && panel.collapsed;
      const header = panel.shadowRoot?.querySelector<HTMLElement>('[part~="header"]');
      const minHeight = header?.offsetHeight ?? 0;

      panel.stackAnimating = closing;
      if (!closing && panel.collapsed) {
        panel.style.removeProperty('min-block-size');
        panel.style.flex = '0 0 auto';
        panel.resizeHandle = '';
        this.panelGrow.set(panel, 0);
        continue;
      }
      if (closing || opening) {
        panel.style.minBlockSize = `${minHeight}px`;
      } else {
        panel.style.removeProperty('min-block-size');
      }
      panel.resizeHandle = '';
      panel.style.removeProperty('block-size');
      panel.style.flex = `${from} 1 0%`;

      if (Math.abs(from - target) < 0.01) {
        this.panelGrow.set(panel, target);
        continue;
      }
      const animation = panel.animate([{ flexGrow: from }, { flexGrow: target }], {
        duration,
        easing,
        fill: 'none',
      });
      this.stackAnimations.push(animation);
    }

    expanded.forEach((panel, index) => {
      panel.resizeHandle = index < expanded.length - 1 ? 'vertical' : '';
    });

    const animations = this.stackAnimations;
    Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (token !== this.stackAnimationToken) return;
      this.stackAnimations = [];
      this.applyStackPanels(panels, expanded);
    });
  }

  private cancelStackAnimation(): void {
    if (this.stackAnimations.length === 0) return;
    this.stackAnimationToken += 1;
    for (const animation of this.stackAnimations) animation.cancel();
    this.stackAnimations = [];
    for (const panel of this.panels) {
      panel.stackAnimating = false;
      panel.style.removeProperty('min-block-size');
    }
  }

  private syncStackDisclosure(): void {
    this.stackDisclosure.sync();
  }

  private labelOf(panel: LmPanel): string {
    const header = panel.querySelector('[slot="header"]');
    return (
      header?.textContent?.trim() || panel.heading || panel.getAttribute('aria-label') || panel.name
    );
  }

  private focusTab(name: string): void {
    const buttons = this.shadowRoot?.querySelectorAll<HTMLButtonElement>('[data-lm-panel-tab]');
    for (const button of buttons ?? []) {
      if (button.dataset.panelName === name) {
        button.focus();
        return;
      }
    }
  }

  private removePanel(name: string, wasSelected: boolean): void {
    const panel = this.panels.find((candidate) => candidate.name === name);
    if (!panel) return;
    panel.remove();
    void this.updateComplete.then(() => {
      if (wasSelected) this.focusTab(this.selected);
    });
  }

  private requestClose(panel: LmPanel): void {
    this.emit('lm-panel-close', { name: panel.name });
    const wasSelected = panel.name === this.selected;
    queueMicrotask(() => this.removePanel(panel.name, wasSelected));
  }

  private capturePanelSizes(): void {
    this.panelDragSizes = this.panels
      .filter((panel) => !panel.collapsed)
      .map((panel) => panel.size);
    this.limitedPanels.clear();
  }

  private endPanelResize(): void {
    const expanded = this.panels.filter((panel) => !panel.collapsed);
    this.emit('lm-panel-resize', {
      orientation: 'vertical',
      sizes: expanded.map((panel) => panel.size),
    });
    this.panelDragSizes = [];
    this.limitedPanels.clear();
    this.resizingPanel?.removeAttribute('data-resizing');
    this.resizingPanel = null;
  }

  private resizePanelPair(index: number, delta: number): void {
    const expanded = this.panels.filter((panel) => !panel.collapsed);
    if (index < 0 || index >= expanded.length - 1) return;
    const start =
      this.panelDragSizes.length === expanded.length
        ? this.panelDragSizes
        : expanded.map((panel) => panel.size);
    const pairTotal = (start[index] ?? 0) + (start[index + 1] ?? 0);
    const desired = start.slice();
    desired[index] = (start[index] ?? 0) + delta;
    desired[index + 1] = pairTotal - (desired[index] ?? 0);

    const { sizes, limited } = fitSizes(desired, expanded as ResizablePanelNode[], 100);
    expanded.forEach((panel, panelIndex) => {
      panel.size = sizes[panelIndex] ?? panel.size;
    });
    this.syncStackPanels(this.panels);

    for (const { index: limitedIndex, requested, size } of limited) {
      const panel = expanded[limitedIndex];
      if (!panel || this.limitedPanels.has(panel)) continue;
      this.limitedPanels.add(panel);
      emitResizeLimit(panel, 'panel', 'vertical', requested, limitsOf(panel), size);
    }
  }

  private panelResizeHandle(event: Event): { panel: LmPanel; index: number } | null {
    if (this.layout !== 'stack') return null;
    const path = event.composedPath();
    const handle = path.find(
      (node): node is HTMLElement =>
        node instanceof HTMLElement && node.classList.contains('resize-handle'),
    );
    if (!handle) return null;
    const owner = handle.getRootNode();
    if (!(owner instanceof ShadowRoot)) return null;

    const panel = this.panelFromEvent(event);
    if (!panel || owner.host !== panel) return null;
    const expanded = this.panels.filter((candidate) => !candidate.collapsed);
    const index = expanded.indexOf(panel);
    return index >= 0 && index < expanded.length - 1 ? { panel, index } : null;
  }

  private readonly handlePointerDown = (event: PointerEvent): void => {
    const result = this.panelResizeHandle(event);
    if (!result) return;
    event.preventDefault();
    event.stopPropagation();
    this.resizingPanel = result.panel;
    result.panel.setAttribute('data-resizing', '');
    this.resizable.start(result.index, event);
  };

  private readonly handlePanelCollapse = (event: Event): void => {
    if (this.layout !== 'stack') return;
    if (!this.single) {
      queueMicrotask(() => this.requestUpdate());
      return;
    }
    const detail = (event as CustomEvent<{ collapsed?: boolean }>).detail;
    if (detail?.collapsed) {
      queueMicrotask(() => this.requestUpdate());
      return;
    }
    const panel = this.panelFromEvent(event);
    if (!panel) return;

    queueMicrotask(() => {
      if (event.defaultPrevented) return;
      this.stackDisclosure.request(panel, true);
      this.requestUpdate();
      void panel.updateComplete.then(() => panel.scrollIntoView({ block: 'nearest' }));
    });
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (this.handleReorderKeydown(event)) return;
    if (this.layout !== 'tabs') {
      this.handleStackKeydown(event);
      return;
    }
    const tab = this.tabFromEvent(event);
    if (tab) this.tabsController.handleKeydown(event, tab);
  };

  private handleReorderKeydown(event: KeyboardEvent): boolean {
    if (!this.reorderable || this.relocatable || !event.altKey) return false;
    const keys = this.layout === 'tabs' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
    if (!keys.includes(event.key)) return false;

    const name =
      this.layout === 'tabs' ? this.tabFromEvent(event)?.name : this.panelFromEvent(event)?.name;
    if (!name) return false;
    const index = this.panels.findIndex((panel) => panel.name === name);
    if (index < 0) return false;

    const rtl = this.layout === 'tabs' && getComputedStyle(this).direction === 'rtl';
    const forward =
      event.key === 'ArrowRight'
        ? !rtl
        : event.key === 'ArrowLeft'
          ? rtl
          : event.key === 'ArrowDown';
    const result = this.reorderTo(name, index + (forward ? 1 : -1));
    if (!result) return false;

    event.preventDefault();
    event.stopPropagation();
    if (result.from !== result.to) {
      this.emit('lm-panel-reorder', {
        name,
        zone: this.name,
        from: result.from,
        to: result.to,
      });
    }
    void this.updateComplete.then(() => this.focusPanel(name));
    return true;
  }

  private tabFromEvent(event: Event): LmTab | null {
    const tab = event
      .composedPath()
      .find(
        (node): node is LmTab =>
          node instanceof HTMLElement &&
          node.localName === 'lm-tab' &&
          this.tabElements.includes(node as LmTab),
      );
    return tab ?? null;
  }

  private readonly handleTabClick = (event: Event): void => {
    if (this.layout !== 'tabs') return;
    const tab = this.tabFromEvent(event);
    if (!tab || tab.disabled) return;
    this.select(tab.name);
  };

  private readonly handleStackKeydown = (event: KeyboardEvent): void => {
    if (this.layout !== 'stack') return;

    const resize = this.panelResizeHandle(event);
    if (resize) {
      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
      event.preventDefault();
      event.stopPropagation();
      this.resizingPanel = resize.panel;
      resize.panel.setAttribute('data-resizing', '');
      this.capturePanelSizes();
      this.resizePanelPair(
        resize.index,
        (event.key === 'ArrowDown' ? 1 : -1) * (event.shiftKey ? 10 : 2),
      );
      this.endPanelResize();
      return;
    }

    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;

    const trigger = event
      .composedPath()
      .find(
        (node): node is HTMLElement =>
          node instanceof HTMLElement && node.matches('[part~="disclosure-trigger"]'),
      );
    if (!trigger) return;

    const panel = this.panelFromEvent(event);
    if (!panel) return;

    this.stackDisclosure.handleKeydown(event, panel);
  };

  private panelFromEvent(event: Event): LmPanel | undefined {
    return event
      .composedPath()
      .find(
        (node): node is LmPanel =>
          node instanceof HTMLElement &&
          node.localName === 'lm-panel' &&
          node.parentElement === this,
      );
  }

  private readonly handleSlotChange = (): void => {
    this.sync();
    this.requestUpdate();
    this.scheduleAutoRemove();
  };

  private readonly handleClose = (event: Event): void => {
    if (event.target === this) return;
    const panel = event
      .composedPath()
      .find(
        (node): node is LmPanel =>
          node instanceof HTMLElement &&
          node.localName === 'lm-panel' &&
          node.parentElement === this,
      );
    if (!panel) return;
    const wasSelected = panel.name === this.selected;
    queueMicrotask(() => this.removePanel(panel.name, wasSelected));
  };

  private readonly handleTabClose = (event: Event): void => {
    const detail = (event as CustomEvent<{ name: string }>).detail;
    const panel = this.panels.find((candidate) => candidate.name === detail?.name);
    if (panel) this.requestClose(panel);
  };
}

defineElement('lm-panel-zone', LmPanelZone);

declare global {
  interface HTMLElementTagNameMap {
    'lm-panel-zone': LmPanelZone;
  }
}
