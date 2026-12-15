import { css, html, nothing } from 'lit';
import type { ReactiveController, ReactiveControllerHost } from 'lit';
import { createId } from './id.js';
import { msg } from './i18n.js';
import { visuallyHiddenStyles } from './styles.js';

export interface FormFieldHost extends ReactiveControllerHost, HTMLElement {
  label: string;
  helpText: string;
  errorMessage: string;
  required: boolean;
  invalid: boolean;
}

export interface FormFieldControllerOptions {
  /** Prefix for the generated ids. */
  idPrefix?: string;
  /** Control-specific invalid state, combined with `host.invalid` and `touched`. */
  isInvalid?: () => boolean;
  /** Current validation message from the native control or form internals. */
  validationMessage?: () => string;
  /** Fallback message when the field is invalid without a specific message. */
  invalidMessage?: string;
}

/**
 * Manages the label, help, error and ARIA wiring of a form field.
 *
 * It does not render by itself; pair it with `renderFormField` or build a
 * custom template with `invalid`, `errorText`, `helpVisible` and `describedBy`.
 */
export class FormFieldController implements ReactiveController {
  /** Id used by the control and the label's `for`. */
  readonly id: string;
  readonly labelId: string;
  readonly helpId: string;
  readonly errorId: string;

  private readonly host: FormFieldHost;
  private readonly options: FormFieldControllerOptions;
  private touchedState = false;
  private hasHelpSlotState = false;

  constructor(host: FormFieldHost, options: FormFieldControllerOptions = {}) {
    this.host = host;
    this.options = options;

    const base = createId(options.idPrefix ?? 'lm-field');
    this.id = base;
    this.labelId = `${base}-label`;
    this.helpId = `${base}-help`;
    this.errorId = `${base}-error`;

    host.addController(this);
  }

  /** The controller has no lifecycle work; ids are generated in the constructor. */
  hostConnected(): void {}

  get label(): string {
    return this.host.label ?? '';
  }

  get helpText(): string {
    return this.host.helpText ?? '';
  }

  get required(): boolean {
    return this.host.required;
  }

  get touched(): boolean {
    return this.touchedState;
  }

  get hasHelpSlot(): boolean {
    return this.hasHelpSlotState;
  }

  get invalid(): boolean {
    const controlInvalid = this.options.isInvalid?.() ?? false;
    return this.host.invalid || (this.touchedState && controlInvalid);
  }

  get errorText(): string {
    if (!this.invalid) return '';
    return (
      this.host.errorMessage ||
      this.options.validationMessage?.() ||
      this.options.invalidMessage ||
      msg('Invalid value', { id: 'form.invalid' })
    );
  }

  get helpVisible(): boolean {
    return this.helpText.length > 0 || this.hasHelpSlotState;
  }

  get describedBy(): string {
    if (this.errorText) return this.errorId;
    return this.helpVisible ? this.helpId : '';
  }

  markTouched(): void {
    if (this.touchedState) return;
    this.touchedState = true;
    this.host.requestUpdate();
  }

  reset(): void {
    this.touchedState = false;
    this.hasHelpSlotState = false;
    this.host.requestUpdate();
  }

  readonly handleHelpSlot = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    const hasContent = slot
      .assignedNodes({ flatten: true })
      .some(
        (node) =>
          node.nodeType === Node.ELEMENT_NODE ||
          (node.nodeType === Node.TEXT_NODE && Boolean(node.textContent?.trim())),
      );

    if (hasContent === this.hasHelpSlotState) return;
    this.hasHelpSlotState = hasContent;
    this.host.requestUpdate();
  };
}

export interface FormFieldRenderOptions {
  field: FormFieldController;
  /** The control markup. For inline fields, it is placed next to the label. */
  control: unknown;
  /** Id used by the label's `for`. Defaults to `field.id`. */
  controlId?: string;
  /** Renders the label beside the control instead of above it. */
  inline?: boolean;
  /** Adds the disabled class to the inline control wrapper. */
  disabled?: boolean;
}

/**
 * Renders the standard label, control, help/error and live-region structure.
 *
 * The control is responsible for `aria-invalid`, `aria-describedby` and the
 * programmatic `required` state; the asterisk is only the visual cue.
 *
 * ```ts
 * html`<input
 *   id=${this.field.id}
 *   aria-invalid=${this.field.invalid ? 'true' : nothing}
 *   aria-describedby=${this.field.describedBy || nothing}
 *   ?required=${this.field.required}
 * />`;
 * ```
 */
export function renderFormField({
  field,
  control,
  controlId = field.id,
  inline = false,
  disabled = false,
}: FormFieldRenderOptions) {
  const errorText = field.errorText;

  const label = html`
    <label part="label" class="label" for=${controlId} id=${field.labelId}>
      <slot name="label">${field.label}</slot>
      ${
        field.required
          ? html`<span part="required" class="required" aria-hidden="true">*</span>`
          : nothing
      }
    </label>
  `;

  const messages = errorText
    ? html`<div part="help-text" id=${field.errorId} class="help error">${errorText}</div>`
    : field.helpVisible
      ? html`<div part="help-text" id=${field.helpId} class="help">
          <slot name="help-text" @slotchange=${field.handleHelpSlot}>${field.helpText}</slot>
        </div>`
      : html`<slot
          name="help-text"
          style="display: none"
          @slotchange=${field.handleHelpSlot}
        ></slot>`;

  return html`
    <div part="field" class="field ${inline ? 'inline' : ''}">
      ${
        inline
          ? html`<div part="control" class="control ${disabled ? 'disabled' : ''}">
              ${control}${label}
            </div>`
          : html`${label}${control}`
      }
      ${messages}
      <div class="live lm-visually-hidden" role="status">${errorText}</div>
    </div>
  `;
}

/** Shared field chrome for label, help, error and the live region. */
export const formFieldStyles = css`
  ${visuallyHiddenStyles}

  :host {
    --lm-field-gap: var(--lm-space-1, 0.25rem);
    --lm-field-font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    --lm-field-label-color: var(--lm-color-text, #16181d);
    --lm-field-label-size: var(--lm-text-sm-size, 0.8125rem);
    --lm-field-label-line: var(--lm-text-sm-line, 1.125rem);
    --lm-field-label-weight: var(--lm-weight-medium, 500);
    --lm-field-inline-gap: var(--lm-space-2, 0.5rem);
    --lm-field-help-color: var(--lm-color-text-muted, #5b6472);
    --lm-field-help-size: var(--lm-text-sm-size, 0.8125rem);
    --lm-field-help-line: var(--lm-text-sm-line, 1.125rem);
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: var(--lm-field-gap);
    min-inline-size: 0;
  }

  .field.inline > .control {
    display: flex;
    align-items: center;
    gap: var(--lm-field-inline-gap);
    min-block-size: var(--lm-touch-target, 0);
  }

  .label {
    color: var(--lm-field-label-color);
    font-family: var(--lm-field-font-family);
    font-size: var(--lm-field-label-size);
    font-weight: var(--lm-field-label-weight);
    line-height: var(--lm-field-label-line);
  }

  .required {
    margin-inline-start: 0.125rem;
    color: var(--lm-color-danger-text, #b42333);
  }

  .help {
    margin: 0;
    color: var(--lm-field-help-color);
    font-family: var(--lm-field-font-family);
    font-size: var(--lm-field-help-size);
    line-height: var(--lm-field-help-line);
  }

  .help.error {
    color: var(--lm-color-danger-text, #b42333);
  }

  @media (forced-colors: active) {
    .required,
    .help.error {
      color: Mark;
    }
  }
`;
