import { html, nothing, type PropertyValues } from 'lit';
import { createId, defineElement, LazyContentController, LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import { gripIcon } from '../shared/grip-icon.js';
import { panelStyles } from './panel.styles.js';

export type PanelMode = 'standalone' | 'tab' | 'stack' | 'window';

/**
 * A neutral content panel with an optional header and composable actions.
 *
 * The panel works standalone. Parent coordinators such as `lm-tabs` or a
 * future panel zone decide its mode, selection and layout. Close, detach and
 * collapse are requests: the panel emits cancelable events and never removes,
 * moves or detaches itself.
 *
 * @summary Standalone content panel for tabs, docks and windows.
 *
 * @customElement lm-panel
 *
 * @slot - Panel content.
 * @slot header - Replaces the default title.
 * @slot icon - Replaces the default icon.
 * @slot actions - Extra header actions.
 *
 * @part base - The panel surface.
 * @part header - The panel header.
 * @part disclosure-trigger - The stack disclosure trigger button.
 * @part drag-handle - The relocation or reorder grip handle.
 * @part icon - The icon wrapper.
 * @part title - The default title.
 * @part actions - Header actions wrapper.
 * @part collapse - Collapse control.
 * @part detach - Detach control.
 * @part close - Close control.
 * @part content - The content wrapper.
 * @part resize-handle - Divider segment in stack mode.
 * @part resize-grip - Grip shown while resizing.
 *
 * @cssprop --lm-panel-bg - Panel background.
 * @cssprop --lm-panel-fg - Text color.
 * @cssprop --lm-panel-border - Border color.
 * @cssprop --lm-panel-header-bg - Header background.
 * @cssprop --lm-panel-header-height - Header box height.
 * @cssprop --lm-panel-header-padding - Header padding.
 * @cssprop --lm-panel-padding - Content padding.
 * @cssprop --lm-panel-tab-padding-inline - Content inline inset in tab layout.
 *
 * @fires lm-panel-close - Pure close notification. `detail` has `name`.
 * @fires lm-panel-detach - Pure detach notification. `detail` has `name`.
 * @fires lm-panel-collapse-request - Cancelable local collapse request. `detail` has `name` and `collapsed`.
 * @fires lm-panel-resize-limit - A stack resize crossed the panel limits.
 */
export class LmPanel extends LumbreElement {
  static styles = panelStyles;

  static properties = {
    name: { type: String, reflect: true },
    heading: { type: String },
    icon: { type: String },
    panelMode: { attribute: 'panel-mode', type: String, reflect: true },
    selected: { type: Boolean, reflect: true },
    labelledBy: { attribute: 'labelled-by', type: String },
    lazy: { type: Boolean, reflect: true },
    closable: { type: Boolean, reflect: true },
    detachable: { type: Boolean, reflect: true },
    relocatable: { type: Boolean, reflect: true },
    reorderable: { type: Boolean, reflect: true },
    collapsible: { type: Boolean, reflect: true },
    collapsed: { type: Boolean, reflect: true },
    noHeader: { attribute: 'no-header', type: Boolean, reflect: true },
    size: { type: Number },
    minSize: { attribute: 'min-size', type: Number },
    maxSize: { attribute: 'max-size', type: Number },
    resizeHandle: { attribute: 'resize-handle', type: String, reflect: true },
    stackAnimating: { type: Boolean, state: true },
  };

  /** Identifier used by tabs, zones and persistence. */
  declare name: string;
  /** Default header title. */
  declare heading: string;
  /** Icon name rendered through `lm-icon`. */
  declare icon: string;
  /** Layout mode controlled by the parent coordinator. */
  declare panelMode: PanelMode;
  /** Whether the panel is selected in tab mode. */
  declare selected: boolean;
  /** ID of the controlling tab or trigger. */
  declare labelledBy: string;
  /** Defers content until the panel is first selected. */
  declare lazy: boolean;
  /** Shows the close request control. */
  declare closable: boolean;
  /** Shows the detach request control. */
  declare detachable: boolean;
  /** Shows the relocation drag handle. */
  declare relocatable: boolean;
  /** Shows the reorder drag handle inside a panel zone. */
  declare reorderable: boolean;
  /** Shows the collapse control. */
  declare collapsible: boolean;
  /** Collapses the content locally. */
  declare collapsed: boolean;
  /** Hides the header entirely. */
  declare noHeader: boolean;
  /** Percentage size assigned by a stack zone. */
  declare size: number;
  /** Minimum percentage size when resized inside a stack zone. */
  declare minSize: number;
  /** Maximum percentage size when resized inside a stack zone. */
  declare maxSize: number;
  /** Divider orientation assigned by a stack zone. @internal */
  declare resizeHandle: 'vertical' | '';
  /** Keeps collapsed content mounted while the zone animates the panel box. @internal */
  declare stackAnimating: boolean;

  private hydrated = false;
  private readonly contentId = createId('lm-panel-content');

  private readonly lazyContent = new LazyContentController(this, {
    active: () => this.lazy && this.selected,
  });

  constructor() {
    super();
    this.name = '';
    this.heading = '';
    this.icon = '';
    this.panelMode = 'standalone';
    this.selected = false;
    this.labelledBy = '';
    this.lazy = false;
    this.closable = false;
    this.detachable = false;
    this.relocatable = false;
    this.reorderable = false;
    this.collapsible = false;
    this.collapsed = false;
    this.noHeader = false;
    this.size = Number.NaN;
    this.minSize = 10;
    this.maxSize = 100;
    this.resizeHandle = '';
    this.stackAnimating = false;
    enableLocaleUpdates(this);
  }

  protected override firstUpdated(): void {
    this.hydrated = true;
    this.requestUpdate();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);

    if (this.panelMode === 'tab') {
      this.setAttribute('role', 'tabpanel');
      this.tabIndex = 0;
      if (this.labelledBy) {
        this.setAttribute('aria-labelledby', this.labelledBy);
        this.removeAttribute('aria-label');
      } else if (this.heading) {
        this.setAttribute('aria-label', this.heading);
        this.removeAttribute('aria-labelledby');
      } else {
        this.removeAttribute('aria-label');
        this.removeAttribute('aria-labelledby');
      }
      this.toggleAttribute('hidden', !this.selected);
    } else {
      if (this.heading && !this.noHeader) {
        this.setAttribute('role', 'region');
        this.setAttribute('aria-label', this.heading);
      } else {
        this.removeAttribute('role');
        this.removeAttribute('aria-label');
      }
      this.removeAttribute('aria-labelledby');
      this.removeAttribute('hidden');
      this.removeAttribute('tabindex');
    }

    if (this.lazy && this.selected) this.lazyContent.hydrate();
  }

  /** Focuses the disclosure trigger when the panel is rendered in stack mode. */
  focusSummary(options?: FocusOptions): void {
    this.triggerElement?.focus(options);
  }

  protected render() {
    const disclosure = this.hasDisclosure;
    // Keep the template shape stable for hydration: `panelMode` is coordinated
    // by the parent after upgrade, so it must not switch branches. Tab mode
    // hides the header in CSS instead.
    const showHeader =
      disclosure ||
      (!this.noHeader &&
        (this.heading !== '' ||
          this.icon !== '' ||
          this.closable ||
          this.detachable ||
          this.relocatable ||
          this.reorderable ||
          this.collapsible ||
          this.hasSlottedHeader()));

    return html`<div part="base" class="base">
        ${
          disclosure
            ? html`${this.renderDisclosureHeader()}
              ${this.renderContent(
                !this.collapsed || this.stackAnimating,
                this.collapsed && !this.stackAnimating,
              )}`
            : html`${showHeader ? this.renderHeader() : nothing}
              ${this.renderContent(!this.collapsed)}`
        }
      </div>
      ${this.renderResizeHandle()}`;
  }

  private renderResizeHandle() {
    return html`<div
      part="resize-handle"
      class="resize-handle"
      role="separator"
      tabindex=${this.resizeHandle ? 0 : -1}
      aria-orientation="vertical"
      aria-valuemin=${Math.round(this.minSize)}
      aria-valuemax=${Math.round(this.maxSize)}
      aria-valuenow=${Math.round(Number.isFinite(this.size) ? this.size : 0)}
      aria-label=${msg('Resize panel', { id: 'panel.resize' })}
    >
      <span part="resize-grip" class="resize-grip" aria-hidden="true"></span>
    </div>`;
  }

  private renderHeader() {
    return html`<header part="header" class="header" ?hidden=${this.panelMode === 'tab'}>
      ${this.renderDragHandle()}
      ${
        this.collapsible
          ? html`<button
              part="collapse"
              class="control"
              type="button"
              aria-expanded=${this.collapsed ? 'false' : 'true'}
              aria-label=${
                this.collapsed
                  ? msg('Expand', { id: 'panel.expand' })
                  : msg('Collapse', { id: 'panel.collapse' })
              }
              @click=${this.requestCollapse}
            >
              <span class="chevron" aria-hidden="true"></span>
            </button>`
          : nothing
      }
      <span part="icon" class="icon">
        <slot name="icon"
          >${this.icon ? html`<lm-icon name=${this.icon}></lm-icon>` : nothing}</slot
        >
      </span>
      <slot name="header"><span part="title" class="title">${this.heading}</span></slot>
      ${this.renderActions()}
    </header>`;
  }

  private renderDisclosureHeader() {
    return html`<header part="header" class="header disclosure-header">
      ${this.renderDragHandle()}
      <button
        part="disclosure-trigger"
        class="disclosure-trigger"
        type="button"
        aria-expanded=${this.collapsed ? 'false' : 'true'}
        aria-controls=${this.contentId}
        @click=${this.requestCollapse}
      >
        <span class="chevron" aria-hidden="true"></span>
        <span part="icon" class="icon">
          <slot name="icon"
            >${this.icon ? html`<lm-icon name=${this.icon}></lm-icon>` : nothing}</slot
          >
        </span>
        <slot name="header"><span part="title" class="title">${this.heading}</span></slot>
      </button>
      ${this.renderActions()}
    </header>`;
  }

  private renderDragHandle() {
    if (!this.relocatable && !this.reorderable) return nothing;
    return html`<span part="drag-handle" class="drag-handle" aria-hidden="true">${gripIcon}</span>`;
  }

  private renderActions() {
    return html`<span part="actions" class="actions"><slot name="actions"></slot></span> ${
        this.detachable
          ? html`<button
              part="detach"
              class="control"
              type="button"
              aria-label=${msg('Detach', { id: 'panel.detach' })}
              @click=${this.requestDetach}
            >
              ⧉
            </button>`
          : nothing
      }
      ${
        this.closable
          ? html`<button
              part="close"
              class="control"
              type="button"
              aria-label=${msg('Close', { id: 'panel.close' })}
              @click=${this.requestClose}
            >
              ×
            </button>`
          : nothing
      }`;
  }

  private renderContent(open: boolean, inert = false) {
    return html`<div
      part="content"
      class="content"
      id=${this.contentId}
      ?hidden=${!open}
      ?inert=${inert}
    >
      <slot></slot>
    </div>`;
  }

  private get hasDisclosure(): boolean {
    return this.hydrated && this.panelMode === 'stack' && this.collapsible && !this.noHeader;
  }

  private get triggerElement(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('[part~="disclosure-trigger"]') ?? null;
  }

  private hasSlottedHeader(): boolean {
    return this.querySelector?.('[slot="header"], [slot="icon"], [slot="actions"]') != null;
  }

  private readonly requestClose = (): void => {
    this.emit('lm-panel-close', { name: this.name });
  };

  private readonly requestDetach = (): void => {
    this.emit('lm-panel-detach', { name: this.name });
  };

  private readonly requestCollapse = (): void => {
    const collapsed = !this.collapsed;
    const event = this.emit(
      'lm-panel-collapse-request',
      { name: this.name, collapsed },
      { cancelable: true },
    );
    if (!event.defaultPrevented) this.collapsed = collapsed;
  };
}

defineElement('lm-panel', LmPanel);

declare global {
  interface HTMLElementTagNameMap {
    'lm-panel': LmPanel;
  }
}
