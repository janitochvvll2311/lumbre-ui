import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import { resolveEditorShortcut } from './shortcuts.js';

/**
 * Private chrome and state shared by the editor elements.
 *
 * It owns header, toolbar, surface, status, loading, error, read-only and dirty
 * presentation, plus the save shortcut. It deliberately has no value model: the
 * specialized editor owns its own data and overrides the surface.
 */
export abstract class EditorShellElement extends LumbreElement {
  static properties = {
    label: { type: String },
    readonly: { type: Boolean, reflect: true },
    dirty: { type: Boolean, reflect: true },
    loading: { type: Boolean, reflect: true },
    error: { type: String },
    saveShortcut: { attribute: false },
  };

  /** Accessible name for the editor region. */
  declare label: string;
  /** Prevents editing while keeping the content visible. */
  declare readonly: boolean;
  /** Whether the editor has unsaved changes. */
  declare dirty: boolean;
  /** Shows the loading overlay. */
  declare loading: boolean;
  /** Error message shown below the surface. */
  declare error: string;
  /** Whether Ctrl/Cmd+S emits `lm-save`. Defaults to `true`. */
  declare saveShortcut: boolean;

  private readonly slotState = new Map<string, boolean>();

  constructor() {
    super();
    this.label = '';
    this.readonly = false;
    this.dirty = false;
    this.loading = false;
    this.error = '';
    this.saveShortcut = true;
    enableLocaleUpdates(this);
  }

  /** Renders the editing surface. The host forwards a `surface` slot. */
  protected renderSurface(): TemplateResult | typeof nothing {
    return html`<slot name="surface"></slot>`;
  }

  /** Renders the status content. */
  protected renderStatusContent(): TemplateResult | typeof nothing {
    return html`<slot name="status"></slot>`;
  }

  /** Whether the status row has content. Specialized editors may force it. */
  protected shouldRenderStatus(): boolean {
    return this.hasSlot('status');
  }

  /** Emits the save intent. Specialized editors add their value to the detail. */
  protected requestSave(): void {
    this.emit('lm-save', {});
  }

  /** Whether the loading overlay is visible. */
  protected get busy(): boolean {
    return this.loading;
  }

  /** Error message rendered below the surface. */
  protected get message(): string {
    return this.error;
  }

  protected hasSlot(name: string): boolean {
    return this.slotState.get(name) ?? false;
  }

  private readonly handleSlotChange = (event: Event): void => {
    const slot = event.target;
    if (!(slot instanceof HTMLSlotElement)) return;

    const name = slot.name || 'default';
    const hasContent = slot.assignedNodes({ flatten: true }).length > 0;
    if (this.slotState.get(name) === hasContent) return;

    this.slotState.set(name, hasContent);
    this.requestUpdate();
  };

  private refreshSlots(): void {
    for (const name of ['header', 'actions', 'toolbar', 'status']) {
      const slot = this.renderRoot.querySelector<HTMLSlotElement>(`slot[name="${name}"]`);
      if (!slot) continue;

      const hasContent = slot.assignedNodes({ flatten: true }).length > 0;
      if (this.slotState.get(name) === hasContent) continue;

      this.slotState.set(name, hasContent);
      this.requestUpdate();
    }
  }

  protected override firstUpdated(changed: PropertyValues<this>): void {
    super.firstUpdated(changed);
    this.refreshSlots();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.refreshSlots();
  }

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (!this.saveShortcut) return;
    if (resolveEditorShortcut(event, { save: true, tabBehavior: 'focus' }) !== 'save') return;

    event.preventDefault();
    this.requestSave();
  };

  protected render() {
    const headerVisible = this.hasSlot('header') || this.hasSlot('actions');
    const toolbarVisible = this.hasSlot('toolbar');
    const statusVisible = this.shouldRenderStatus();

    return html`
      <div
        part="base"
        class="base"
        role=${this.label ? 'group' : nothing}
        aria-label=${this.label || nothing}
        aria-busy=${this.busy ? 'true' : nothing}
        @keydown=${this.handleKeyDown}
      >
        <div part="header" class="header" ?hidden=${!headerVisible}>
          <div class="header-content">
            <slot name="header" @slotchange=${this.handleSlotChange}></slot>
          </div>
          <div class="actions">
            <slot name="actions" @slotchange=${this.handleSlotChange}></slot>
          </div>
        </div>

        <div part="toolbar" class="toolbar" ?hidden=${!toolbarVisible}>
          <slot name="toolbar" @slotchange=${this.handleSlotChange}></slot>
        </div>

        <div class="surface-wrap">
          <div part="surface" class="surface">${this.renderSurface()}</div>
          ${
            this.busy
              ? html`<div part="loading" class="loading" role="status">
                  <span class="spinner" aria-hidden="true"></span>
                  <span class="sr-only">${msg('Loading', { id: 'editor.loading' })}</span>
                </div>`
              : nothing
          }
        </div>

        ${
          this.message
            ? html`<div part="message" class="message" role="alert">${this.message}</div>`
            : nothing
        }

        <div part="status" class="status" ?hidden=${!statusVisible}>
          ${this.renderStatusContent()}
        </div>
      </div>
    `;
  }
}
