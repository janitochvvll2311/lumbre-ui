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
import type { LmPanel } from '../panel/panel.js';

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
 * @part panels - The panel container.
 * @part resize-handle - The divider handle assigned by the group.
 *
 * @cssprop --lm-panel-zone-bg - Zone background.
 * @cssprop --lm-panel-zone-border - Tab strip border.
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
    const strip = this.shadowRoot?.querySelector<HTMLElement>('[part~="tablist"]');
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
    this.addEventListener('keydown', this.handleKeydown);
    this.addEventListener('lm-panel-close', this.handleClose);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('keydown', this.handleKeydown);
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
    this.scheduleAutoRemove();
  }

  protected render() {
    const panels = this.panels;
    const tabs = this.layout === 'tabs';

    return html`<div part="base" class="base">
      ${
        tabs
          ? html`<div
              part="tablist"
              class="tablist"
              role="tablist"
              aria-label=${this.label || msg('Panels', { id: 'panelZone.label' })}
            >
              ${panels.map((panel, index) => this.renderTab(panel, index))}
            </div>`
          : nothing
      }
      <div part="panels" class="panels">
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
    </div>`;
  }

  private renderTab(panel: LmPanel, index: number) {
    const selected = panel.name === this.selected;
    return html`<button
      part="tab"
      class="tab-button"
      type="button"
      role="tab"
      id=${this.tabId(panel)}
      aria-selected=${selected ? 'true' : 'false'}
      tabindex=${selected ? 0 : -1}
      data-lm-panel-tab
      data-panel-name=${panel.name}
      data-index=${index}
      data-selected=${selected ? '' : nothing}
      @click=${() => this.select(panel.name)}
    >
      ${panel.icon ? html`<lm-icon name=${panel.icon}></lm-icon>` : nothing}
      ${
        this.relocatable
          ? html`<span part="drag-handle" class="drag-handle" aria-hidden="true">⠿</span>`
          : nothing
      }
      <span>${this.labelOf(panel)}</span>
      ${
        panel.closable
          ? html`<span
              part="tab-close"
              class="tab-close"
              aria-hidden="true"
              @pointerdown=${(event: Event) => event.stopPropagation()}
              @click=${(event: Event) => {
                event.stopPropagation();
                this.requestClose(panel);
              }}
              >×</span
            >`
          : nothing
      }
    </button>`;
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
    let to = from;
    animateFlip(elements, () => {
      this.insertBefore(panel, remaining[targetIndex] ?? null);
      this.sync();
      this.requestUpdate();
      to = this.panels.indexOf(panel);
    });
    return { from, to };
  }

  /** Reorders a panel at a pointer position inside the zone. @internal */
  reorderAt(name: string, x: number, y: number): { from: number; to: number } | null {
    const panel = this.panels.find((candidate) => candidate.name === name);
    if (!panel) return null;
    const remaining = this.panels.filter((candidate) => candidate !== panel);
    let index: number;

    if (this.layout === 'tabs') {
      const buttons = [
        ...(this.shadowRoot?.querySelectorAll<HTMLElement>('[data-lm-panel-tab]') ?? []),
      ].filter((button) => button.dataset.panelName !== name);
      index = buttons.filter((button) => {
        const rect = button.getBoundingClientRect();
        return x > rect.left + rect.width / 2;
      }).length;
    } else {
      index = remaining.filter((candidate) => {
        const rect = candidate.getBoundingClientRect();
        return y > rect.top + rect.height / 2;
      }).length;
    }

    return this.reorderTo(name, index);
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

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    const button = event
      .composedPath()
      .find(
        (node): node is HTMLButtonElement =>
          node instanceof HTMLButtonElement && node.hasAttribute('data-lm-panel-tab'),
      );
    if (!button) return;

    const targetPanel = this.panels.find((panel) => panel.name === button.dataset.panelName);
    if ((event.key === 'Delete' || event.key === 'Backspace') && targetPanel?.closable) {
      event.preventDefault();
      event.stopPropagation();
      this.requestClose(targetPanel);
      return;
    }

    const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
    if (!keys.includes(event.key)) return;

    const panels = this.panels;
    if (panels.length === 0) return;
    const index = panels.findIndex((panel) => panel.name === button.dataset.panelName);
    if (index < 0) return;

    const rtl = getComputedStyle(this).direction === 'rtl';
    const forward = rtl ? -1 : 1;
    const nextIndex =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? panels.length - 1
          : event.key === 'ArrowRight'
            ? (index + forward + panels.length) % panels.length
            : (index - forward + panels.length) % panels.length;

    const next = panels[nextIndex];
    if (!next) return;

    event.preventDefault();
    this.select(next.name);
    void this.updateComplete.then(() => this.focusTab(next.name));
  };
}

defineElement('lm-panel-zone', LmPanelZone);

declare global {
  interface HTMLElementTagNameMap {
    'lm-panel-zone': LmPanelZone;
  }
}
