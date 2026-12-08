import { html, type PropertyValues } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';

/**
 * A form coordinator that keeps a native `<form>` in its light DOM.
 *
 * Existing children are moved into the form when it is created, so form
 * association keeps working for `LumbreFormControl` elements and native
 * controls. New direct children are adopted into the form automatically.
 *
 * @summary Native form wrapper with form-associated controls.
 *
 * @customElement lm-form
 *
 * @slot - Form controls.
 */
export class LmForm extends LumbreElement {
  static properties = {
    action: { type: String },
    method: { type: String },
    noValidate: { attribute: 'novalidate', type: Boolean, reflect: true },
  };

  /** Submission URL. */
  declare action: string;
  /** HTTP method. */
  declare method: string;
  /** Skips native validation on submit. */
  declare noValidate: boolean;

  private formElement: HTMLFormElement | null = null;
  private observer: MutationObserver | null = null;
  private moving = false;

  constructor() {
    super();
    this.action = '';
    this.method = '';
    this.noValidate = false;
  }

  /** The native form managed by this element. */
  get form(): HTMLFormElement | null {
    return this.formElement;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (typeof document === 'undefined') return;
    queueMicrotask(() => this.ensureForm());
    if (typeof MutationObserver !== 'undefined') {
      this.observer = new MutationObserver(() => this.adoptChildren());
      this.observer.observe(this, { childList: true });
    }
  }

  override disconnectedCallback(): void {
    this.observer?.disconnect();
    this.observer = null;
    super.disconnectedCallback();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.syncForm();
  }

  protected render() {
    return html`<slot></slot>`;
  }

  /** Submits the form through the native validation path. */
  submit(): void {
    this.formElement?.requestSubmit();
  }

  /** Resets all controls to their default values. */
  reset(): void {
    this.formElement?.reset();
  }

  /** Runs native validation without reporting it. */
  checkValidity(): boolean {
    return this.formElement?.checkValidity() ?? true;
  }

  /** Runs native validation and reports the first error. */
  reportValidity(): boolean {
    return this.formElement?.reportValidity() ?? true;
  }

  private ensureForm(): void {
    if (typeof document === 'undefined') return;
    let form = [...this.children].find(
      (child): child is HTMLFormElement => child.localName === 'form',
    );
    if (!form) {
      form = document.createElement('form');
      this.moving = true;
      for (const node of [...this.childNodes]) form.append(node);
      this.append(form);
      this.moving = false;
    }
    this.formElement = form;
    this.syncForm();
  }

  private adoptChildren(): void {
    if (this.moving) return;
    if (!this.formElement) {
      this.ensureForm();
      return;
    }
    const form = this.formElement;
    this.moving = true;
    for (const child of [...this.childNodes]) {
      if (child === form) continue;
      form.append(child);
    }
    this.moving = false;
  }

  private syncForm(): void {
    const form = this.formElement;
    if (!form) return;
    if (this.action) form.action = this.action;
    else form.removeAttribute('action');
    if (this.method) form.method = this.method;
    else form.removeAttribute('method');
    form.noValidate = this.noValidate;
  }
}

defineElement('lm-form', LmForm);

declare global {
  interface HTMLElementTagNameMap {
    'lm-form': LmForm;
  }
}
