import { html, type PropertyValues } from 'lit';
import { createId, defineElement, LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import { tabsStyles } from './tabs.styles.js';
import type { LmTab } from './tab.js';
import type { LmTabPanel } from './tab-panel.js';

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
 * @slot panel - `lm-tab-panel` elements.
 *
 * @part tablist - The tab list and horizontal scroller.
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

  private drag: {
    tab: LmTab;
    from: number;
    startX: number;
    startY: number;
    moved: boolean;
  } | null = null;
  private suppressClick = false;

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
  get panels(): LmTabPanel[] {
    return Array.from(this.children).filter(
      (child): child is LmTabPanel => child.localName === 'lm-tab-panel',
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
    this.addEventListener('pointerdown', this.handlePointerDown);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('click', this.handleClick);
    this.removeEventListener('keydown', this.handleKeydown);
    this.removeEventListener('pointerdown', this.handlePointerDown);
    this.stopDragging();
    super.disconnectedCallback();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.sync();
  }

  protected render() {
    return html`
      <div
        part="tablist"
        class="tablist"
        role="tablist"
        aria-orientation="horizontal"
        aria-label=${this.label || msg('Tabs', { id: 'tabs.label' })}
      >
        <slot @slotchange=${this.sync}></slot>
      </div>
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
      if (panel && !panel.id) panel.id = createId('lm-tab-panel');
      tab.controls = panel?.id ?? '';
      tab.selected = tab.name === selected;
      if (panel) {
        panel.labelledBy = tab.id;
        panel.selected = tab.name === selected;
      }
    }

    for (const panel of panels) {
      if (!tabs.some((tab) => tab.name === panel.name)) panel.selected = false;
    }
  }

  private tabFromEvent(event: Event): LmTab | undefined {
    return event
      .composedPath()
      .find(
        (node): node is LmTab =>
          node instanceof HTMLElement && node.localName === 'lm-tab' && node.parentElement === this,
      );
  }

  private moveTabElement(tab: LmTab, target: LmTab, after: boolean): void {
    const panel = this.panels.find((candidate) => candidate.name === tab.name);
    const targetPanel = this.panels.find((candidate) => candidate.name === target.name);

    if (after) this.insertBefore(tab, target.nextSibling);
    else this.insertBefore(tab, target);

    if (panel && targetPanel && panel !== targetPanel) {
      if (after) this.insertBefore(panel, targetPanel.nextSibling);
      else this.insertBefore(panel, targetPanel);
    }
  }

  private readonly handlePointerDown = (event: PointerEvent): void => {
    if (!this.reorderable || event.button !== 0) return;
    const onClose = event
      .composedPath()
      .some((node) => node instanceof Element && node.matches('[part~="close"]'));
    if (onClose) return;

    const tab = this.tabFromEvent(event);
    if (!tab || tab.disabled) return;

    this.drag = {
      tab,
      from: this.tabs.indexOf(tab),
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
    };
    this.suppressClick = false;
    document.addEventListener('pointermove', this.handlePointerMove);
    document.addEventListener('pointerup', this.handlePointerUp);
    document.addEventListener('pointercancel', this.handlePointerCancel);
  };

  private readonly handlePointerMove = (event: PointerEvent): void => {
    const drag = this.drag;
    if (!drag) return;

    if (!drag.moved) {
      if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 4) return;
      drag.moved = true;
      this.setAttribute('data-reordering', '');
    }

    event.preventDefault();
    const target = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<LmTab>('lm-tab');
    if (!target || target === drag.tab || target.parentElement !== this) return;

    const rect = target.getBoundingClientRect();
    this.moveTabElement(drag.tab, target, event.clientX > rect.left + rect.width / 2);
  };

  private readonly handlePointerUp = (): void => {
    const drag = this.drag;
    if (!drag) return;

    if (drag.moved) {
      const to = this.tabs.indexOf(drag.tab);
      if (to !== drag.from) {
        this.emit('lm-reorder', { name: drag.tab.name, from: drag.from, to });
      }
      this.suppressClick = true;
      window.setTimeout(() => {
        this.suppressClick = false;
      }, 0);
    }

    this.stopDragging();
  };

  private readonly handlePointerCancel = (): void => {
    this.stopDragging();
  };

  private stopDragging(): void {
    this.drag = null;
    this.removeAttribute('data-reordering');
    document.removeEventListener('pointermove', this.handlePointerMove);
    document.removeEventListener('pointerup', this.handlePointerUp);
    document.removeEventListener('pointercancel', this.handlePointerCancel);
  }

  private readonly handleClick = (event: Event): void => {
    if (this.suppressClick) {
      event.preventDefault();
      event.stopPropagation();
      this.suppressClick = false;
      return;
    }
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
      this.moveTabElement(tab, target, forward);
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
