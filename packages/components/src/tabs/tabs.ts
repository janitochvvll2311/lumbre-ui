import { html, type PropertyValues } from 'lit';
import { createId, defineElement, LumbreElement, ReorderController } from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import '../scrollbar/scrollbar.js';
import { tabsStyles } from './tabs.styles.js';
import type { LmTab } from './tab.js';
import type { LmPanel } from '../panel/panel.js';

export interface TabsChangeDetail {
  /** Selected tab name. */
  name: string;
  /** Previously selected tab name. */
  previous: string;
}

/**
 * A horizontal tab set with roving tabindex and associated panels.
 *
 * Tabs are the default children. Panels use `slot="panel"` and match tabs by
 * `name`. Arrow Left/Right, Home and End move focus and select automatically;
 * the tab list scrolls horizontally when it overflows. With `reorderable`,
 * pointer drag and Alt+Left/Right reorder tabs and their panels.
 *
 * @summary Accessible tabs with roving tabindex, keyboard navigation and panels.
 *
 * @customElement lm-tabs
 *
 * @slot - `lm-tab` elements.
 * @slot panel - `lm-panel` elements.
 *
 * @part tablist - The themed horizontal scroller.
 * @part tablist-track - The focusable tab row.
 * @part panels - The panel wrapper.
 *
 * @cssprop --lm-tabs-gap - Space between tabs.
 * @cssprop --lm-tabs-border - Bottom border color.
 *
 * @fires lm-change - Emitted when the selected tab changes. `detail` has `name` and `previous`.
 * @fires lm-reorder - Emitted after a reorder. `detail` has `name`, `from` and `to`.
 */
export class LmTabs extends LumbreElement {
  static styles = tabsStyles;

  static properties = {
    selected: { type: String, reflect: true },
    label: { type: String },
    reorderable: { type: Boolean, reflect: true },
  };

  /** Name of the selected tab. */
  declare selected: string;
  /** Accessible name for the tab list. */
  declare label: string;
  /** Enables pointer and Alt+Arrow reordering. */
  declare reorderable: boolean;

  private readonly reorder = new ReorderController<LmTab>(this, {
    items: () => this.tabs,
    enabled: () => this.reorderable,
    canDrag: (tab) => !tab.disabled,
    handle: (tab) => tab.shadowRoot?.querySelector('[part~="drag-handle"]') ?? null,
    companions: (tab) => {
      const panel = this.panels.find((candidate) => candidate.name === tab.name);
      return panel ? [panel] : [];
    },
    targetAtPoint: (x, y) => this.tabAtPoint(x, y),
    rectOf: (tab) => this.layoutRect(tab),
    animateDragged: true,
    onReorder: ({ item, from, to }) => this.emit('lm-reorder', { name: item.name, from, to }),
  });

  constructor() {
    super();
    this.selected = '';
    this.label = '';
    this.reorderable = false;
    enableLocaleUpdates(this);
  }

  /** Direct tab children, in DOM order. */
  get tabs(): LmTab[] {
    return Array.from(this.children).filter(
      (child): child is LmTab => child.localName === 'lm-tab',
    );
  }

  /** Direct panel children, in DOM order. */
  get panels(): LmPanel[] {
    return Array.from(this.children).filter(
      (child): child is LmPanel =>
        child.localName === 'lm-panel' && child.getAttribute('slot') === 'panel',
    );
  }

  /** Selects a tab by name and emits `lm-change` when it changes. */
  select(name: string, emit = true): void {
    const tab = this.tabs.find((candidate) => candidate.name === name && !candidate.disabled);
    if (!tab) return;
    const previous = this.selected;
    if (previous === name) {
      tab.focus();
      return;
    }
    this.selected = name;
    if (emit) this.emit('lm-change', { name, previous });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('click', this.handleClick);
    this.addEventListener('keydown', this.handleKeydown);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('click', this.handleClick);
    this.removeEventListener('keydown', this.handleKeydown);
    this.reorder.destroy();
    super.disconnectedCallback();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.sync();
  }

  protected render() {
    return html`
      <lm-scrollbar part="tablist" class="tablist" .focusable=${false}>
        <div
          part="tablist-track"
          class="tablist-track"
          role="tablist"
          aria-orientation="horizontal"
          aria-label=${this.label || msg('Tabs', { id: 'tabs.label' })}
        >
          <slot @slotchange=${this.sync}></slot>
        </div>
      </lm-scrollbar>
      <div part="panels" class="panels"><slot name="panel" @slotchange=${this.sync}></slot></div>
    `;
  }

  private sync(): void {
    const tabs = this.tabs;
    const panels = this.panels;
    const selected = this.selected;

    if (tabs.length > 0 && !tabs.some((tab) => tab.name === selected && !tab.disabled)) {
      const fallback = tabs.find((tab) => !tab.disabled)?.name ?? '';
      if (fallback !== selected) {
        this.selected = fallback;
        return;
      }
    }

    for (const tab of tabs) {
      const panel = panels.find((candidate) => candidate.name === tab.name);
      if (!tab.id) tab.id = createId('lm-tab');
      if (panel && !panel.id) panel.id = createId('lm-panel');
      tab.controls = panel?.id ?? '';
      tab.selected = tab.name === selected;
      if (tab.dragHandle !== this.reorderable) tab.dragHandle = this.reorderable;
      if (panel) {
        panel.panelMode = 'tab';
        panel.labelledBy = tab.id;
        panel.selected = tab.name === selected;
      }
    }

    for (const panel of panels) {
      if (!tabs.some((tab) => tab.name === panel.name)) panel.selected = false;
    }
  }

  private layoutRect(tab: LmTab): DOMRect {
    const parent = tab.offsetParent as HTMLElement | null;
    const parentRect = parent?.getBoundingClientRect();
    const left = (parentRect?.left ?? 0) + tab.offsetLeft;
    const top = (parentRect?.top ?? 0) + tab.offsetTop;
    return new DOMRect(left, top, tab.offsetWidth, tab.offsetHeight);
  }

  private tabAtPoint(x: number, y: number): LmTab | null {
    let nearest: LmTab | null = null;
    let nearestDistance = Number.POSITIVE_INFINITY;

    for (const tab of this.tabs) {
      const rect = this.layoutRect(tab);
      if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) return tab;

      const dx = Math.max(rect.left - x, 0, x - rect.right);
      const dy = Math.max(rect.top - y, 0, y - rect.bottom);
      const distance = Math.hypot(dx, dy);
      if (distance < nearestDistance) {
        nearest = tab;
        nearestDistance = distance;
      }
    }

    return nearest;
  }

  private tabFromEvent(event: Event): LmTab | undefined {
    return event
      .composedPath()
      .find(
        (node): node is LmTab =>
          node instanceof HTMLElement && node.localName === 'lm-tab' && node.parentElement === this,
      );
  }

  private readonly handleClick = (event: Event): void => {
    const tab = this.tabFromEvent(event);
    if (!tab || tab.disabled) return;
    this.select(tab.name);
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    const tab = this.tabFromEvent(event);
    if (!tab) return;

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.select(tab.name);
      return;
    }

    const rtl = getComputedStyle(this).direction === 'rtl';

    if (
      this.reorderable &&
      event.altKey &&
      (event.key === 'ArrowLeft' || event.key === 'ArrowRight')
    ) {
      const forward = event.key === 'ArrowRight' ? !rtl : rtl;
      const tabs = this.tabs;
      const index = tabs.indexOf(tab);
      const target = tabs[index + (forward ? 1 : -1)];
      if (index < 0 || !target) return;

      event.preventDefault();
      this.reorder.move(tab, target, forward);
      const to = this.tabs.indexOf(tab);
      if (to !== index) this.emit('lm-reorder', { name: tab.name, from: index, to });
      tab.focus();
      tab.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
      return;
    }

    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;

    const enabled = this.tabs.filter((candidate) => !candidate.disabled);
    if (enabled.length === 0) return;
    const index = enabled.indexOf(tab);
    if (index < 0) return;

    const forward = event.key === 'ArrowRight' ? !rtl : event.key === 'ArrowLeft' ? rtl : false;
    const next =
      event.key === 'Home'
        ? enabled[0]
        : event.key === 'End'
          ? enabled[enabled.length - 1]
          : forward
            ? enabled[(index + 1) % enabled.length]
            : enabled[(index - 1 + enabled.length) % enabled.length];

    event.preventDefault();
    if (!next) return;
    this.select(next.name);
    next.focus();
    next.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  };
}

defineElement('lm-tabs', LmTabs);

declare global {
  interface HTMLElementTagNameMap {
    'lm-tabs': LmTabs;
  }
}
