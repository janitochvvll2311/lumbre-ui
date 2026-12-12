import { html, nothing, type PropertyValues } from 'lit';
import {
  animateFlip,
  createId,
  defineElement,
  LumbreElement,
  ReorderGesture,
  TabsController,
  type ResizeOrientation,
} from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import { panelZoneStyles } from './panel-zone.styles.js';
import '../scrollbar/scrollbar.js';
import type { LmPanel } from '../panel/panel.js';
import '../tabs/tab.js';
import type { LmTab } from '../tabs/tab.js';

/**
 * A leaf tab group for `lm-panel` children.
 *
 * The zone owns selection, tab roving focus and close handling for its direct
 * panels. It does not move panels between zones; that is the parent
 * `lm-panel-group`'s responsibility. A zone can also be a collapsible section
 * inside an `lm-panel-group[layout="stack"]`.
 *
 * @summary Leaf tab group and stack section.
 *
 * @customElement lm-panel-zone
 *
 * @slot - `lm-panel` elements.
 * @slot heading - Optional title content above the tab strip. Defaults to `label`.
 *
 * @part base - The zone container.
 * @part chrome - The tab strip row that holds the collapse control.
 * @part heading - Optional visible zone title.
 * @part collapse - The section collapse control.
 * @part tablist - The tab strip.
 * @part tab - The tab trigger.
 * @part tab-close - The tab close control.
 * @part panels - The themed panel scroller.
 * @part empty - Empty-state indicator shown when the zone has no panels.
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
 *
 * @fires lm-zone-select - Emitted when the selected panel changes. `detail` has `name` and `previous`.
 * @fires lm-zone-collapse-request - Cancelable section collapse request. `detail` has `name` and `collapsed`.
 * @fires lm-zone-collapse - Emitted after the section collapse state changes. `detail` has `name` and `collapsed`.
 * @fires lm-zone-panels-change - Emitted when the panel count changes. `detail` has `name`, `count` and `previous`.
 * @fires lm-panel-close - Emitted when a tab close control removes a panel.
 * @fires lm-panel-reorder - Emitted after reordering a panel inside the zone.
 */
export class LmPanelZone extends LumbreElement {
  static styles = panelZoneStyles;

  static properties = {
    name: { type: String, reflect: true },
    selected: { type: String, reflect: true },
    label: { type: String },
    size: { type: Number },
    resizeHandle: { attribute: 'resize-handle', type: String, reflect: true },
    relocatable: { type: Boolean, reflect: true },
    reorderable: { type: Boolean, reflect: true },
    collapsible: { type: Boolean, reflect: true },
    collapsed: { type: Boolean, reflect: true },
    stackAnimating: { state: true },
    autoCreated: { attribute: 'auto-created', type: Boolean, reflect: true },
    minSize: { attribute: 'min-size', type: Number },
    maxSize: { attribute: 'max-size', type: Number },
  };

  /** Identifier used by the parent group. */
  declare name: string;
  /** Selected panel name. */
  declare selected: string;
  /** Accessible name for the tab list; also the default visible heading. */
  declare label: string;
  /** Percentage size assigned by the parent group. */
  declare size: number;
  /** Divider orientation assigned by the parent group. */
  declare resizeHandle: ResizeOrientation | '';
  /** Enables relocation handles on panels and tabs. */
  declare relocatable: boolean;
  /** Enables pointer and keyboard reordering inside the zone. */
  declare reorderable: boolean;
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
  private previousPanelCount: number | null = null;
  private headingSlotHasContent = false;
  private headingObserver?: ResizeObserver;
  private lastHeadingHeight = 0;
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
    items: () => this.tabElements,
    enabled: () => this.reorderable && !(this.relocatable && this.closest('lm-panel-group')),
    handle: (item) => item,
    canStart: (event) => !this.interactiveEvent(event),
    axis: () => 'x',
    insert: (item, target, after) => this.insertReordered(item, target, after),
    scrollContainer: () => this.reorderScrollContainer(),
    onDragStart: () => {
      this.reorderPanelOrder = this.panels.map((panel) => panel.name);
      this.setAttribute('data-reordering', '');
    },
    onDragEnd: () => this.removeAttribute('data-reordering'),
    onReorder: ({ item }) => this.finishReorder(item),
  });

  constructor() {
    super();
    this.name = '';
    this.selected = '';
    this.label = '';
    this.size = Number.NaN;
    this.resizeHandle = '';
    this.relocatable = false;
    this.reorderable = false;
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

  /** Bounding rectangle of the heading row, or null when it is hidden. @internal */
  get headingRect(): DOMRect | null {
    const heading = this.shadowRoot?.querySelector<HTMLElement>('[part~="heading"]');
    if (!heading || heading.hasAttribute('hidden')) return null;
    return heading.getBoundingClientRect();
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
    if (this.previousPanelCount === null) this.previousPanelCount = this.panels.length;
    this.addEventListener('lm-panel-close', this.handleClose);
    this.addEventListener('lm-close', this.handleTabClose);
    this.addEventListener('click', this.handleTabClick);
    this.addEventListener('keydown', this.handleKeydown);
  }

  override disconnectedCallback(): void {
    this.headingObserver?.disconnect();
    this.headingObserver = undefined;
    this.removeEventListener('lm-panel-close', this.handleClose);
    this.removeEventListener('lm-close', this.handleTabClose);
    this.removeEventListener('click', this.handleTabClick);
    this.removeEventListener('keydown', this.handleKeydown);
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
    this.syncHeadingSlot();
    this.observeHeadingRow();
    this.scheduleAutoRemove();
  }

  protected render() {
    return html`<div part="base" class="base">
        <div part="heading" class="heading" ?hidden=${!this.label && !this.headingSlotHasContent}>
          <slot name="heading" @slotchange=${this.handleHeadingSlotChange}>${this.label}</slot>
        </div>
        <div part="chrome" class="chrome">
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
        </div>
        <lm-scrollbar
          part="panels"
          class="panels"
          id=${this.panelsId}
          .focusable=${false}
          ?hidden=${this.collapsed && !this.stackAnimating}
          ?inert=${this.collapsed && !this.stackAnimating}
        >
          <slot @slotchange=${this.handleSlotChange}></slot>
          ${
            this.panels.length === 0
              ? html`<svg
                  part="empty"
                  class="empty"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="4" width="18" height="16" rx="2"></rect>
                  <path d="M3 9h18"></path>
                </svg>`
              : nothing
          }
        </lm-scrollbar>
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
    const hasSlottedIcon =
      tab.querySelector(':scope > [slot="icon"]:not([data-lm-tab-icon])') != null;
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

  /** Focuses the tab trigger for a panel name. */
  focusPanel(name: string): void {
    this.focusTab(name);
  }

  /** Reorders a panel to an absolute index. @internal */
  reorderTo(name: string, index: number): { from: number; to: number } | null {
    const panel = this.panels.find((candidate) => candidate.name === name);
    if (!panel) return null;
    const from = this.panels.indexOf(panel);
    const remaining = this.panels.filter((candidate) => candidate !== panel);
    const targetIndex = Math.min(Math.max(0, index), remaining.length);
    if (targetIndex === from) return { from, to: from };

    const elements = [
      ...(this.shadowRoot?.querySelectorAll<HTMLElement>('[data-lm-panel-tab]') ?? []),
    ];
    const track = this.shadowRoot?.querySelector<HTMLElement>('[part~="tablist-track"]');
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

    let index: number;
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

    return this.reorderTo(name, index);
  }

  private layoutRect(element: HTMLElement): DOMRect {
    const parent = element.offsetParent as HTMLElement | null;
    const parentRect = parent?.getBoundingClientRect();
    const left = (parentRect?.left ?? 0) + element.offsetLeft;
    const top = (parentRect?.top ?? 0) + element.offsetTop;
    return new DOMRect(left, top, element.offsetWidth, element.offsetHeight);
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
    const track = this.tabTrack;
    if (!track || !target) return;
    track.insertBefore(item, after ? target.nextSibling : target);
  }

  private reorderScrollContainer(): HTMLElement | null {
    const scrollbar = this.shadowRoot?.querySelector<HTMLElement>('[part~="tablist"]');
    return scrollbar?.shadowRoot?.querySelector<HTMLElement>('[part="viewport"]') ?? null;
  }

  private finishReorder(item: HTMLElement): void {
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
    const names = panels.map((panel) => panel.name);

    if (!names.includes(this.selected)) this.selected = names[0] ?? '';

    for (const panel of panels) {
      if (!panel.id) panel.id = createId('lm-panel');
      panel.relocatable = this.relocatable;
      panel.reorderable = this.reorderable;
      panel.panelMode = 'tab';
      panel.labelledBy = '';
      panel.selected = panel.name === this.selected;
    }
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

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (this.handleReorderKeydown(event)) return;
    const tab = this.tabFromEvent(event);
    if (tab) this.tabsController.handleKeydown(event, tab);
  };

  private handleReorderKeydown(event: KeyboardEvent): boolean {
    if (!this.reorderable || this.relocatable || !event.altKey) return false;
    const keys = ['ArrowLeft', 'ArrowRight'];
    if (!keys.includes(event.key)) return false;

    const name = this.tabFromEvent(event)?.name;
    if (!name) return false;
    const index = this.panels.findIndex((panel) => panel.name === name);
    if (index < 0) return false;

    const rtl = getComputedStyle(this).direction === 'rtl';
    const forward = event.key === 'ArrowRight' ? !rtl : rtl;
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
    const tab = this.tabFromEvent(event);
    if (!tab || tab.disabled) return;
    this.select(tab.name);
  };

  private reportPanelCount(): void {
    const count = this.panels.length;
    const previous = this.previousPanelCount;
    this.previousPanelCount = count;
    if (previous === null || previous === count) return;
    this.emit('lm-zone-panels-change', { name: this.name, count, previous });
  }

  private readonly handleSlotChange = (): void => {
    this.sync();
    this.requestUpdate();
    this.reportPanelCount();
    this.scheduleAutoRemove();
  };

  private readonly handleHeadingSlotChange = (): void => {
    this.syncHeadingSlot();
  };

  private syncHeadingSlot(): void {
    const slot = this.renderRoot?.querySelector<HTMLSlotElement>('slot[name="heading"]');
    const hasContent = slot ? slot.assignedNodes({ flatten: true }).length > 0 : false;
    if (hasContent === this.headingSlotHasContent) return;
    this.headingSlotHasContent = hasContent;
    this.requestUpdate();
  }

  /**
   * The heading row is dynamic: it appears with the label, accepts arbitrary
   * content and its height can change after paint. A collapsed stack section
   * uses the chrome height as its fixed size, so tell the parent group to
   * re-apply the stack sizes when the row changes.
   */
  private observeHeadingRow(): void {
    if (this.headingObserver || typeof ResizeObserver === 'undefined') return;
    const heading = this.renderRoot?.querySelector<HTMLElement>('[part~="heading"]');
    if (!heading) return;

    this.lastHeadingHeight = heading.getBoundingClientRect().height;
    this.headingObserver = new ResizeObserver((entries) => {
      const height = entries[0]?.contentRect.height ?? 0;
      if (Math.abs(height - this.lastHeadingHeight) < 0.5) return;
      this.lastHeadingHeight = height;
      const group = this.closest('lm-panel-group') as
        (Element & { refreshStack?: () => void }) | null;
      group?.refreshStack?.();
    });
    this.headingObserver.observe(heading);
  }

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
