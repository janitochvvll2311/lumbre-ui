import { html, nothing } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { radioStyles } from './radio.styles.js';

export type RadioSize = 'sm' | 'md' | 'lg';

/**
 * A radio option, normally used inside `lm-radio-group`.
 *
 * @summary Radio input with a label.
 *
 * @customElement lm-radio
 *
 * @slot - Label content. Takes precedence over the `label` property.
 *
 * @part control - The radio and label row.
 * @part input - The native radio.
 * @part label - The visible label.
 *
 * @cssprop --lm-radio-size - Radio width and height.
 * @cssprop --lm-radio-border - Unchecked border color.
 * @cssprop --lm-radio-accent - Checked dot color.
 */
export class LmRadio extends LumbreElement {
  static styles = radioStyles;

  static properties = {
    size: { type: String, reflect: true },
    value: { type: String, reflect: true },
    checked: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    label: { type: String },
    ariaLabel: { attribute: 'aria-label', type: String },
  };

  /** Control size. */
  declare size: RadioSize;
  /** Value submitted by the group when selected. */
  declare value: string;
  /** Selected state, managed by the group. */
  declare checked: boolean;
  /** Disables the option. */
  declare disabled: boolean;
  /** Visible label. */
  declare label: string;
  /** Accessible name when no visible label is rendered. */
  declare ariaLabel: string;

  private groupDisabled = false;
  private tabIndexValue = 0;

  constructor() {
    super();
    this.size = 'md';
    this.value = '';
    this.checked = false;
    this.disabled = false;
    this.label = '';
    this.ariaLabel = '';
  }

  private get input(): HTMLInputElement | null {
    return this.renderRoot.querySelector('input');
  }

  private get isDisabled(): boolean {
    return this.disabled || this.groupDisabled;
  }

  override focus(options?: FocusOptions): void {
    this.input?.focus(options);
  }

  override blur(): void {
    this.input?.blur();
  }

  override click(): void {
    this.input?.click();
  }

  /** @internal Managed by `lm-radio-group` for roving tabindex. */
  setTabIndex(index: number): void {
    if (index === this.tabIndexValue) return;
    this.tabIndexValue = index;
    this.requestUpdate();
  }

  /** @internal Managed by `lm-radio-group` when the group is disabled. */
  setGroupDisabled(disabled: boolean): void {
    if (disabled === this.groupDisabled) return;
    this.groupDisabled = disabled;
    this.requestUpdate();
  }

  private readonly handleClick = (event: MouseEvent): void => {
    if (!this.checked) return;

    event.preventDefault();
    this.checked = false;
    const input = this.input;
    if (input) input.checked = false;
    this.emit('lm-radio-deselect', { value: this.value });
  };

  private readonly handleChange = (event: Event): void => {
    const input = event.target as HTMLInputElement;
    if (!input.checked) return;

    this.checked = true;
    this.emit('lm-radio-select', { value: this.value });
  };

  protected render() {
    return html`
      <label part="control" class="control ${this.isDisabled ? 'disabled' : ''}">
        <span part="indicator" class="indicator">
          <span class="box ${this.checked ? 'checked' : ''}" aria-hidden="true">
            <span part="dot" class="dot"></span>
          </span>
          <input
            part="input"
            class="radio"
            type="radio"
            .checked=${this.checked}
            tabindex=${this.tabIndexValue}
            aria-label=${this.ariaLabel || nothing}
            ?disabled=${this.isDisabled}
            @click=${this.handleClick}
            @change=${this.handleChange}
          />
        </span>
        <span part="label" class="label"><slot>${this.label}</slot></span>
      </label>
    `;
  }
}

defineElement('lm-radio', LmRadio);

declare global {
  interface HTMLElementTagNameMap {
    'lm-radio': LmRadio;
  }
}
