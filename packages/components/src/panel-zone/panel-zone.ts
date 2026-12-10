import { html, nothing, type PropertyValues } from 'lit';
import {
  animateFlip,
  createId,
  defineElement,
  LumbreElement,
  type ResizeOrientation,
} from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import { panelZoneStyles } from './panel-zone.styles.js';
import '../scrollbar/scrollbar.js';
import type { LmPanel } from '../panel/panel.js';
import '../tabs/tab.js';
import '../tabs/tabs.js';
import type { LmTabs } from '../tabs/tabs.js';
import type { LmTab } from '../tabs/tab.js';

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
 * @part tablist - The tab strip.
 * @part tab - The tab trigger.
 * @part tab-close - The tab close control.
 * @part panels - The themed panel scroller.
 * @part resize-handle - The divider handle assigned by the group.
 * @part resize-grip - The grip shown on hover, focus or while resizing.
 *
 * @cssprop --lm-panel-zone-bg - Zone background.
 * @cssprop --lm-panel-zone-border - Tab strip and divider border.
 * @cssprop --lm-panel-divider-size - Divider hit area.
 * @cssprop --lm-panel-divider-width - Visible divider thickness.
 * @cssprop --lm-panel-divider-color - Divider and grip border color.
 * @cssprop --lm-panel-zone-tab-gap - Space between tabs.
 * @cssprop --lm-panel-zone-tab-height - Tab strip minimum height.
 * @cssprop --lm-panel-zone-stack-gap - Space between stacked panels.
 * @cssprop --lm-panel-zone-stack-padding - Stack padding.
 *
 * @fires lm-zone-select - Emitted when the selected panel changes. `detail` has `name` and `previous`.
 * @fires lm-panel-close - Emitted when a tab close control removes a panel.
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
    autoCreated: { attribute: 'auto-created', type: Boolean, reflect: true },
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
  /** Removes the zone automatically when it becomes empty. */
  declare autoCreated: boolean;

  constructor() {
    super();
    this.name = '';
    this.layout = 'tabs';
    this.selected = '';
    this.label = '';
    this.size = Number.NaN;
    this.resizeHandle = '';
    this.relocatable = false;
    this.autoCreated = false;
    enableLocaleUpdates(this);
  }

  /** Direct panel children, in DOM order. */
  get panels(): LmPanel[] {
    return Array.from(this.children ?? []).filter(
      (child): child is LmPanel => child.localName === 'lm-panel',
    );
  }

  /** Bounding rectangle of the tab strip, or null when stacked. */
  get tabStripRect(): DOMRect | null {
    const tabs = this.shadowRoot?.querySelector<LmTabs>('lm-tabs');
    const strip = tabs?.shadowRoot?.querySelector<HTMLElement>('[part~="tablist"]');
    return strip ? strip.getBoundingClientRect() : null;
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
  }

  override disconnectedCallback(): void {
    this.removeEventListener('lm-panel-close', this.handleClose);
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
    this.syncTabs();
    this.scheduleAutoRemove();
  }

  protected render() {
    const tabs = this.layout === 'tabs';

    return html`<div part="base" class="base">
      ${
        tabs
          ? html`<lm-tabs
              part="tablist"
              class="tablist"
              .selected=${this.selected}
              .label=${this.label || msg('Panels', { id: 'panelZone.label' })}
              @lm-change=${this.handleTabsChange}
              @lm-close=${this.handleTabClose}
            ></lm-tabs>`
          : nothing
      }
      <lm-scrollbar part="panels" class="panels" .focusable=${false}>
        <slot @slotchange=${this.handleSlotChange}></slot>
      </lm-scrollbar>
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
    </div>`;
  }

  private syncTabs(): void {
    const tabsElement = this.shadowRoot?.querySelector<LmTabs>('lm-tabs');
    if (!tabsElement) return;

    const panels = this.panels;
    const tabs = new Map<string, LmTab>();
    for (const tab of tabsElement.querySelectorAll<LmTab>('lm-tab')) {
      tabs.set(tab.name, tab);
    }

    for (const panel of panels) {
      let tab = tabs.get(panel.name);
      if (!tab) {
        tab = document.createElement('lm-tab') as LmTab;
        tab.name = panel.name;
        tab.setAttribute('exportparts', 'base: tab, close: tab-close');
        tab.setAttribute('data-lm-panel-tab', '');
        tabsElement.append(tab);
        tabs.set(panel.name, tab);
      }
      tab.dataset.panelName = panel.name;
      tab.id = this.tabId(panel);
      tab.closable = panel.closable;
      tab.selected = panel.name === this.selected;
      this.updateTabContent(tab, panel);
    }

    for (const [name, tab] of tabs) {
      if (!panels.some((panel) => panel.name === name)) tab.remove();
    }

    let index = 0;
    for (const panel of panels) {
      const tab = tabs.get(panel.name);
      if (!tab) continue;
      if (tabsElement.children[index] !== tab) {
        tabsElement.insertBefore(tab, tabsElement.children[index] ?? null);
      }
      index += 1;
    }
  }

  private updateTabContent(tab: LmTab, panel: LmPanel): void {
    const label = this.labelOf(panel);
    const signature = `${panel.icon}\u0000${label}\u0000${this.relocatable}`;
    if (tab.dataset.content === signature) return;
    tab.dataset.content = signature;

    const children: Node[] = [];
    if (panel.icon) {
      const icon = document.createElement('lm-icon');
      icon.setAttribute('name', panel.icon);
      children.push(icon);
    }
    if (this.relocatable) {
      const handle = document.createElement('span');
      handle.className = 'drag-handle';
      handle.setAttribute('part', 'drag-handle');
      handle.setAttribute('aria-hidden', 'true');
      handle.textContent = '⠿';
      children.push(handle);
    }
    const text = document.createElement('span');
    text.textContent = label;
    children.push(text);
    tab.replaceChildren(...children);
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

    const elements =
      this.layout === 'tabs'
        ? [...(this.shadowRoot?.querySelectorAll<HTMLElement>('[data-lm-panel-tab]') ?? [])]
        : this.panels;
    const tabsElement =
      this.layout === 'tabs' ? this.shadowRoot?.querySelector<LmTabs>('lm-tabs') : null;
    const tabByName = new Map(
      [...(tabsElement?.querySelectorAll<HTMLElement>('lm-tab') ?? [])].map((tab) => [
        tab.getAttribute('name') ?? '',
        tab,
      ]),
    );
    let to = from;
    animateFlip(elements, () => {
      this.insertBefore(panel, remaining[targetIndex] ?? null);
      this.sync();
      if (tabsElement) {
        let index = 0;
        for (const candidate of this.panels) {
          const tab = tabByName.get(candidate.name);
          if (!tab) continue;
          if (tabsElement.children[index] !== tab) {
            tabsElement.insertBefore(tab, tabsElement.children[index] ?? null);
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

    for (const panel of panels) {
      if (!panel.id) panel.id = createId('lm-panel');
      panel.relocatable = this.relocatable;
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
  }

  private tabId(panel: LmPanel): string {
    return panel.id ? `${panel.id}-tab` : '';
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

  private readonly handleTabsChange = (event: CustomEvent<{ name: string }>): void => {
    this.select(event.detail.name);
  };

  private readonly handleTabClose = (event: CustomEvent<{ name: string }>): void => {
    const panel = this.panels.find((candidate) => candidate.name === event.detail.name);
    if (panel) this.requestClose(panel);
  };
}

defineElement('lm-panel-zone', LmPanelZone);

declare global {
  interface HTMLElementTagNameMap {
    'lm-panel-zone': LmPanelZone;
  }
}
