import { html, nothing } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { buttonStyles } from './button.styles.js';

export type ButtonVariant = 'solid' | 'outline' | 'ghost' | 'plain';
export type ButtonTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';
export type ButtonType = 'button' | 'submit' | 'reset';

/**
 * A button for actions, navigation and form submission.
 *
 * @summary Action button with variants, tones, sizes and a loading state.
 *
 * @customElement lm-button
 *
 * @slot - The button label.
 * @slot icon-start - Optional icon before the label.
 * @slot icon-end - Optional icon after the label.
 *
 * @part base - The native button element.
 * @part label - The wrapper around the default slot.
 * @part spinner - The loading indicator.
 * @part icon-start - The start icon slot.
 * @part icon-end - The end icon slot.
 *
 * @cssprop --lm-button-bg - Background color.
 * @cssprop --lm-button-fg - Foreground color.
 * @cssprop --lm-button-border - Border color.
 *
 * @fires click - Native click event. It bubbles and is composed.
 */
export class LmButton extends LumbreElement {
  static formAssociated = true;

  static styles = buttonStyles;

  static properties = {
    variant: { type: String, reflect: true },
    tone: { type: String, reflect: true },
    size: { type: String, reflect: true },
    disabled: { type: Boolean, reflect: true },
    loading: { type: Boolean, reflect: true },
    type: { type: String },
    name: { type: String },
    value: { type: String },
    ariaLabel: { attribute: 'aria-label', type: String },
  };

  /** Visual structure of the button. */
  declare variant: ButtonVariant;
  /** Semantic intent of the button. */
  declare tone: ButtonTone;
  /** Control size. */
  declare size: ButtonSize;
  /** Disables interaction and form submission. */
  declare disabled: boolean;
  /** Shows a spinner and blocks interaction. */
  declare loading: boolean;
  /** Native form behavior. */
  declare type: ButtonType;
  /** Form field name used when submitting. */
  declare name: string;
  /** Form field value used when submitting. */
  declare value: string;
  /** Accessible name for icon-only buttons. */
  declare ariaLabel: string;

  private readonly internals: ElementInternals | undefined =
    typeof this.attachInternals === 'function' ? this.attachInternals() : undefined;

  private formDisabled = false;
  private submitter: HTMLButtonElement | null = null;

  constructor() {
    super();
    this.variant = 'solid';
    this.tone = 'primary';
    this.size = 'md';
    this.disabled = false;
    this.loading = false;
    this.type = 'button';
    this.name = '';
    this.value = '';
    this.ariaLabel = '';
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.syncSubmitter();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeSubmitter();
  }

  protected override updated(): void {
    this.syncSubmitter();
  }

  get isDisabled(): boolean {
    return this.disabled || this.formDisabled;
  }

  formAssociatedCallback(): void {
    this.syncSubmitter();
  }

  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
    this.requestUpdate();
  }

  override focus(options?: FocusOptions): void {
    this.button?.focus(options);
  }

  override click(): void {
    this.button?.click();
  }

  private get button(): HTMLButtonElement | null {
    return this.renderRoot?.querySelector('button');
  }

  private get form(): HTMLFormElement | null {
    return this.internals?.form ?? this.closest('form');
  }

  private readonly handleClick = (event: MouseEvent): void => {
    if (this.isDisabled || this.loading) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }

    if (this.type === 'submit') {
      queueMicrotask(() => {
        if (!event.defaultPrevented) this.submit();
      });
    } else if (this.type === 'reset') {
      queueMicrotask(() => {
        if (!event.defaultPrevented) this.form?.reset();
      });
    }
  };

  private submit(): void {
    const form = this.form;
    if (!form) return;

    this.syncSubmitter();
    if (this.submitter) {
      form.requestSubmit(this.submitter);
    } else {
      form.requestSubmit();
    }
  }

  private syncSubmitter(): void {
    const form = this.form;

    if (!form || this.type !== 'submit') {
      this.removeSubmitter();
      return;
    }

    if (this.submitter && this.submitter.form !== form) {
      this.removeSubmitter();
    }

    if (!this.submitter) {
      const submitter = document.createElement('button');
      submitter.type = 'submit';
      submitter.hidden = true;
      submitter.tabIndex = -1;
      // Author `button { display: ... }` rules beat the `hidden` attribute.
      submitter.style.display = 'none';
      submitter.setAttribute('aria-hidden', 'true');
      submitter.dataset.lmSubmitter = 'true';
      form.append(submitter);
      this.submitter = submitter;
    }

    this.submitter.name = this.name;
    this.submitter.value = this.value;
    this.submitter.disabled = this.isDisabled || this.loading;
  }

  private removeSubmitter(): void {
    this.submitter?.remove();
    this.submitter = null;
  }

  protected render() {
    const disabled = this.isDisabled;

    return html`
      <button
        part="base"
        class="base ${this.loading ? 'loading' : ''}"
        type="button"
        ?disabled=${disabled}
        aria-busy=${this.loading ? 'true' : 'false'}
        aria-disabled=${disabled ? 'true' : 'false'}
        aria-label=${this.ariaLabel || nothing}
        @click=${this.handleClick}
      >
        ${
          this.loading
            ? html`<span part="spinner" class="spinner" aria-hidden="true"></span>`
            : nothing
        }
        <slot name="icon-start" part="icon-start"></slot>
        <span part="label" class="label"><slot></slot></span>
        <slot name="icon-end" part="icon-end"></slot>
      </button>
    `;
  }
}

defineElement('lm-button', LmButton);

declare global {
  interface HTMLElementTagNameMap {
    'lm-button': LmButton;
  }
}
