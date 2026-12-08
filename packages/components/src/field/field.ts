import { html, type PropertyValues } from 'lit';
import {
  defineElement,
  FormFieldController,
  formFieldStyles,
  LumbreElement,
  renderFormField,
} from '@lumbre-ui/core';

const LABELABLE = 'input, select, textarea, button, meter, progress, output';

/**
 * A field wrapper that adds a label, help text and validation message to an
 * arbitrary slotted control.
 *
 * Unlike the form controls built on `LumbreFormControl`, `lm-field` does not own
 * a value or form association. It wires the label and ARIA attributes to the
 * first slotted control.
 *
 * @summary Label, help and validation wrapper for native or custom controls.
 *
 * @customElement lm-field
 *
 * @slot - The control.
 * @slot label - Replaces the label text.
 * @slot help-text - Replaces the help text.
 *
 * @part field - The field wrapper.
 * @part label - The label.
 * @part required - The required marker.
 * @part control - The inline control row.
 * @part help-text - The help or error message.
 *
 * @cssprop --lm-field-gap - Space between label, control and message.
 * @cssprop --lm-field-label-color - Label color.
 * @cssprop --lm-field-help-color - Help text color.
 */
export class LmField extends LumbreElement {
  static styles = formFieldStyles;

  static properties = {
    label: { type: String },
    helpText: { attribute: 'help-text', type: String },
    errorMessage: { attribute: 'error-message', type: String },
    required: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    inline: { type: Boolean, reflect: true },
    htmlFor: { attribute: 'for', type: String },
  };

  /** Visible label. */
  declare label: string;
  /** Help text shown below the control. */
  declare helpText: string;
  /** Error message shown when invalid. */
  declare errorMessage: string;
  /** Marks the field as required. */
  declare required: boolean;
  /** Forces the invalid state. */
  declare invalid: boolean;
  /** Places the label beside the control. */
  declare inline: boolean;
  /** Explicit id of the slotted control, used by the label's `for`. */
  declare htmlFor: string;

  private readonly field = new FormFieldController(this, {
    idPrefix: 'lm-field',
    isInvalid: () => false,
  });

  private control: HTMLElement | null = null;
  private controlId = '';
  private describedId = '';
  private readonly controlListeners = new WeakSet<HTMLElement>();

  constructor() {
    super();
    this.label = '';
    this.helpText = '';
    this.errorMessage = '';
    this.required = false;
    this.invalid = false;
    this.inline = false;
    this.htmlFor = '';
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.syncControlFromSlot();
    this.wireControl();
  }

  protected render() {
    return renderFormField({
      field: this.field,
      control: html`<slot @slotchange=${this.handleSlotChange}></slot>`,
      controlId: this.controlId || this.htmlFor || this.field.id,
      inline: this.inline,
    });
  }

  private readonly handleSlotChange = (): void => {
    this.syncControlFromSlot();
  };

  private syncControlFromSlot(): void {
    const slot = this.shadowRoot?.querySelector<HTMLSlotElement>('slot:not([name])');
    const control = slot
      ?.assignedElements({ flatten: true })
      .find((element): element is HTMLElement => element instanceof HTMLElement);
    this.attachControl(control ?? null);
  }

  private attachControl(control: HTMLElement | null): void {
    if (control === this.control) {
      this.wireControl();
      return;
    }
    this.control = control;
    this.controlId = this.htmlFor || (control ? control.id || this.field.id : this.field.id);
    if (control && !control.id) control.id = this.controlId;
    if (control && !this.controlListeners.has(control)) {
      this.controlListeners.add(control);
      control.addEventListener('blur', () => this.field.markTouched(), { passive: true });
      control.addEventListener('invalid', () => this.field.markTouched());
    }
    this.wireControl();
    this.requestUpdate();
  }

  private wireControl(): void {
    const control = this.control;
    if (!control) return;

    const controlId = this.htmlFor || control.id || this.field.id;
    if (!control.id) control.id = controlId;
    this.controlId = controlId;

    if (!control.matches(LABELABLE)) {
      control.setAttribute('aria-labelledby', this.field.labelId);
    }

    if (this.describedId) {
      this.describedId
        .split(/\s+/)
        .filter(Boolean)
        .forEach((id) => this.removeDescribedBy(control, id));
    }
    const describedBy = this.field.describedBy;
    if (describedBy) {
      control.setAttribute(
        'aria-describedby',
        [control.getAttribute('aria-describedby'), describedBy].filter(Boolean).join(' ').trim(),
      );
      this.describedId = describedBy;
    } else {
      this.describedId = '';
    }

    if (this.field.invalid) control.setAttribute('aria-invalid', 'true');
    else control.removeAttribute('aria-invalid');
    if (this.field.required) control.setAttribute('aria-required', 'true');
    else control.removeAttribute('aria-required');
  }

  private removeDescribedBy(control: HTMLElement, id: string): void {
    const ids = (control.getAttribute('aria-describedby') ?? '')
      .split(/\s+/)
      .filter((value) => value && value !== id);
    if (ids.length > 0) control.setAttribute('aria-describedby', ids.join(' '));
    else control.removeAttribute('aria-describedby');
  }
}

defineElement('lm-field', LmField);

declare global {
  interface HTMLElementTagNameMap {
    'lm-field': LmField;
  }
}
