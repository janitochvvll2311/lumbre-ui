import { html, nothing } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { gripIcon } from '../shared/grip-icon.js';
import { tabStyles } from './tabs.styles.js';

/**
 * A tab trigger inside `lm-tabs`.
 *
 * The host is the focusable tab element. `lm-tabs` owns the roving tabindex,
 * selection and `aria-controls` wiring; this element only renders the label and
 * reflects its state.
 *
 * @summary Tab trigger with label and selected/disabled states.
 *
 * @customElement lm-tab
 *
 * @slot - Arbitrary tab content: text, media, badges or other inline elements.
 * @slot icon - Icon or media placed before the label.
 * @slot actions - Badges or controls placed after the label.
 *
 * @part base - The tab surface.
 * @part drag-handle - The reorder handle shown by `lm-tabs[reorderable]`.
 * @part icon - The icon wrapper.
 * @part actions - The actions wrapper.
 * @part close - The close affordance when `closable`.
 *
 * @cssprop --lm-tab-gap - Space between the content and the close affordance.
 * @cssprop --lm-tab-padding - Tab padding.
 * @cssprop --lm-tab-color - Tab text color.
 * @cssprop --lm-tab-selected-color - Selected tab color.
 * @cssprop --lm-tab-indicator - Selected indicator color.
 *
 * @fires lm-close - Emitted when a closable tab is closed. `detail.name` is the tab name.
 */
export class LmTab extends LumbreElement {
  static styles = tabStyles;

  static properties = {
    name: { type: String, reflect: true },
    selected: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    closable: { type: Boolean, reflect: true },
    dragHandle: { type: Boolean },
    controls: { type: String },
    label: { type: String },
  };

  /** Identifier matched with an `lm-panel` name. */
  declare name: string;
  /** Whether the tab is selected. */
  declare selected: boolean;
  /** Prevents selection and focus navigation. */
  declare disabled: boolean;
  /** Shows a close affordance and enables Delete/Backspace. */
  declare closable: boolean;
  /** Shows the drag handle used by `lm-tabs[reorderable]`. */
  declare dragHandle: boolean;
  /** ID of the controlled panel, managed by `lm-tabs`. */
  declare controls: string;
  /** Default label used when the default slot is empty. */
  declare label: string;

  constructor() {
    super();
    this.name = '';
    this.label = '';
    this.selected = false;
    this.disabled = false;
    this.closable = false;
    this.dragHandle = false;
    this.controls = '';
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('keydown', this.handleKeydown);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('keydown', this.handleKeydown);
    super.disconnectedCallback();
  }

  protected override updated(): void {
    this.setAttribute('role', 'tab');
    this.setAttribute('aria-selected', this.selected ? 'true' : 'false');
    this.tabIndex = this.selected && !this.disabled ? 0 : -1;
    if (this.controls) this.setAttribute('aria-controls', this.controls);
    else this.removeAttribute('aria-controls');
    if (this.disabled) this.setAttribute('aria-disabled', 'true');
    else this.removeAttribute('aria-disabled');
  }

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (!this.closable || (event.key !== 'Delete' && event.key !== 'Backspace')) return;
    event.preventDefault();
    event.stopPropagation();
    this.emit('lm-close', { name: this.name });
  };

  private readonly handleCloseClick = (event: MouseEvent): void => {
    event.preventDefault();
    event.stopPropagation();
    this.emit('lm-close', { name: this.name });
  };

  protected render() {
    return html`<span part="base" class="base">
      ${
        this.dragHandle
          ? html`<span part="drag-handle" class="drag-handle" aria-hidden="true">${gripIcon}</span>`
          : nothing
      }
      <span part="icon" class="icon"><slot name="icon"></slot></span>
      <slot>${this.label}</slot>
      <span part="actions" class="actions"><slot name="actions"></slot></span>
      ${
        this.closable
          ? html`<span
              part="close"
              class="close"
              aria-hidden="true"
              @pointerdown=${(event: Event) => event.stopPropagation()}
              @click=${this.handleCloseClick}
              >×</span
            >`
          : nothing
      }
    </span>`;
  }
}

defineElement('lm-tab', LmTab);

declare global {
  interface HTMLElementTagNameMap {
    'lm-tab': LmTab;
  }
}
