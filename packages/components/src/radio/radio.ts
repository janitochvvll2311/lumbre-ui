import { html, nothing } from 'lit';
import { createId, defineElement, formFieldStyles, LumbreElement } from '@lumbre-ui/core';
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
 * @part field - The field wrapper.
 * @part control - The radio and label row.
 * @part indicator - The visual radio wrapper.
 * @part dot - The selected inner dot.
 * @part input - The native radio overlay.
 * @part label - The visible label.
 * @part help-text - The help or error message.
 *
 * @cssprop --lm-radio-size - Radio width and height.
 * @cssprop --lm-radio-gap - Gap between radio and label.
 * @cssprop --lm-radio-font-family - Label font.
 * @cssprop --lm-radio-font-size - Label size.
 * @cssprop --lm-radio-line-height - Label line height.
 * @cssprop --lm-radio-duration - Transition duration.
 * @cssprop --lm-radio-easing - Transition easing.
 * @cssprop --lm-radio-fg - Label color.
 * @cssprop --lm-radio-bg - Unchecked background.
 * @cssprop --lm-radio-border - Unchecked border color.
 * @cssprop --lm-radio-accent - Selected border and dot color.
 */
export class LmRadio extends LumbreElement {
  static styles = [formFieldStyles, radioStyles];

  static properties = {
    size: { type: String, reflect: true },
    value: { type: String, reflect: true },
    checked: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    label: { type: String },
    errorMessage: { attribute: 'error-message', type: String },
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
  /** Marks the option as invalid, normally set by the group. */
  declare invalid: boolean;
  /** Visible label. */
  declare label: string;
  /** Error message shown when the option is invalid. */
  declare errorMessage: string;
  /** Accessible name when no visible label is rendered. */
  declare ariaLabel: string;

  private readonly generatedId = createId('lm-radio');
  private groupDisabled = false;
  private tabIndexValue = 0;

  constructor() {
    super();
    this.size = 'md';
    this.value = '';
    this.checked = false;
    this.disabled = false;
    this.invalid = false;
    this.label = '';
    this.errorMessage = '';
    this.ariaLabel = '';
  }

  private get errorId(): string {
    return `${this.generatedId}-error`;
  }

  private get input(): HTMLInputElement | null {
    return this.renderRoot?.querySelector('input');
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

  private readonly handleClick = (): void => {
    if (this.isDisabled || !this.checked) return;

    this.checked = false;
    this.emit('lm-radio-deselect', { value: this.value });

    // The browser restores native checkedness after the click default action.
    queueMicrotask(() => {
      const input = this.input;
      if (input && !this.checked) input.checked = false;
    });
  };

  private readonly handleChange = (event: Event): void => {
    const input = event.target as HTMLInputElement;
    if (!input.checked) return;

    this.checked = true;
    this.emit('lm-radio-select', { value: this.value });
  };

  protected render() {
    const errorText = this.invalid && this.errorMessage ? this.errorMessage : '';

    return html`
      <div part="field" class="field">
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
              aria-invalid=${this.invalid ? 'true' : nothing}
              aria-describedby=${errorText ? this.errorId : nothing}
              ?disabled=${this.isDisabled}
              @click=${this.handleClick}
              @change=${this.handleChange}
            />
          </span>
          <span part="label" class="label"><slot>${this.label}</slot></span>
        </label>
        ${
          errorText
            ? html`<div part="help-text" id=${this.errorId} class="help error">${errorText}</div>`
            : nothing
        }
        <div class="live" role="status">${errorText}</div>
      </div>
    `;
  }
}

defineElement('lm-radio', LmRadio);

declare global {
  interface HTMLElementTagNameMap {
    'lm-radio': LmRadio;
  }
}
