import { html, nothing } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { buttonStyles } from './button.styles.js';

export type ButtonVariant = 'solid' | 'outline' | 'ghost' | 'plain';
export type ButtonTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';
export type ButtonType = 'button' | 'submit' | 'reset';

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

  declare variant: ButtonVariant;
  declare tone: ButtonTone;
  declare size: ButtonSize;
  declare disabled: boolean;
  declare loading: boolean;
  declare type: ButtonType;
  declare name: string;
  declare value: string;
  declare ariaLabel: string;

  private readonly internals: ElementInternals | undefined =
    typeof this.attachInternals === 'function' ? this.attachInternals() : undefined;

  private formDisabled = false;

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

  get isDisabled(): boolean {
    return this.disabled || this.formDisabled;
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
    return this.renderRoot.querySelector('button');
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
      this.submit();
    } else if (this.type === 'reset') {
      this.form?.reset();
    }
  };

  private submit(): void {
    const form = this.form;
    if (!form) return;

    if (!this.name) {
      form.requestSubmit();
      return;
    }

    const submitter = document.createElement('button');
    submitter.type = 'submit';
    submitter.name = this.name;
    submitter.value = this.value;
    submitter.hidden = true;
    form.append(submitter);

    try {
      form.requestSubmit(submitter);
    } finally {
      submitter.remove();
    }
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
        ${this.loading
          ? html`<span part="spinner" class="spinner" aria-hidden="true"></span>`
          : nothing}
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
