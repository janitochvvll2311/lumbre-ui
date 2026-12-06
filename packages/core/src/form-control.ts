import type { ReactiveController, ReactiveControllerHost } from 'lit';
import { msg } from './i18n.js';

export interface FormControlHost extends ReactiveControllerHost, HTMLElement {
  name: string;
  value: string;
  disabled: boolean;
  required: boolean;
}

export interface FormControlControllerOptions {
  /** Value restored by reset when the host has no `value` attribute. */
  defaultValue?: string;
  /** Message used when a required field is empty. */
  valueMissingMessage?: string;
}

type CustomStateSet = {
  add(state: string): void;
  delete(state: string): void;
};

/**
 * Keeps a form-associated custom element in sync with `ElementInternals`.
 *
 * The host must:
 * - set `static formAssociated = true`;
 * - expose `name`, `value`, `disabled` and `required`;
 * - delegate `formResetCallback`, `formStateRestoreCallback` and
 *   `formDisabledCallback` to this controller;
 * - call `sync()` when the value changes and `validate()` when validation runs.
 */
export class FormControlController implements ReactiveController {
  private readonly host: FormControlHost;
  private readonly options: FormControlControllerOptions;
  private readonly internals: ElementInternals | undefined;

  private formDisabled = false;

  constructor(host: FormControlHost, options: FormControlControllerOptions = {}) {
    this.host = host;
    this.options = options;
    this.internals =
      typeof host.attachInternals === 'function' ? host.attachInternals() : undefined;
    host.addController(this);
  }

  get elementInternals(): ElementInternals | undefined {
    return this.internals;
  }

  get form(): HTMLFormElement | null {
    return this.internals?.form ?? this.host.closest('form');
  }

  get validity(): ValidityState | null {
    return this.internals?.validity ?? null;
  }

  get validationMessage(): string {
    return this.internals?.validationMessage ?? '';
  }

  get willValidate(): boolean {
    return this.internals?.willValidate ?? false;
  }

  get disabled(): boolean {
    return this.host.disabled || this.formDisabled;
  }

  get defaultValue(): string {
    return this.options.defaultValue ?? this.host.getAttribute('value') ?? '';
  }

  hostConnected(): void {
    this.sync();
  }

  /** Pushes the current value into the form. */
  sync(): void {
    this.internals?.setFormValue(this.host.value);
  }

  /** Applies the required/value-missing rule and refreshes custom states. */
  validate(): void {
    if (!this.internals) return;

    const missing = this.host.required && !this.host.value;
    this.internals.setValidity(
      missing ? { valueMissing: true } : {},
      missing ? (this.options.valueMissingMessage ?? msg('Please fill out this field.', { id: 'form.valueMissing' })) : '',
    );
    this.reflectValidity();
  }

  /** Sets custom validity. Components should call this after `sync()`. */
  setValidity(flags: ValidityStateFlags, message = '', anchor?: HTMLElement): void {
    if (!this.internals) return;
    this.internals.setValidity(flags, message, anchor);
    this.reflectValidity();
  }

  setFormValue(value: string | File | FormData | null): void {
    this.internals?.setFormValue(value);
  }

  checkValidity(): boolean {
    return this.internals?.checkValidity() ?? true;
  }

  reportValidity(): boolean {
    return this.internals?.reportValidity() ?? true;
  }

  reset(): void {
    this.host.value = this.defaultValue;
    this.sync();
    this.validate();
    this.host.requestUpdate();
  }

  restore(state: string | File | FormData | null): void {
    this.host.value = typeof state === 'string' ? state : '';
    this.sync();
    this.validate();
    this.host.requestUpdate();
  }

  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
    this.host.requestUpdate();
  }

  private reflectValidity(): void {
    if (!this.internals) return;

    const states = (this.internals as ElementInternals & { states?: CustomStateSet }).states;
    if (!states) return;

    if (this.internals.validity.valid) {
      states.delete('invalid');
      states.add('valid');
    } else {
      states.add('invalid');
      states.delete('valid');
    }
  }
}
