import { html, nothing, type PropertyValues } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { detailsStyles } from './details.styles.js';

/**
 * A native disclosure built on `<details>`/`<summary>`.
 *
 * It is the disclosure primitive used by `lm-accordion`, but can also be used
 * standalone. The `open` property reflects the native state and `disabled`
 * blocks user toggling.
 *
 * @summary Native disclosure with optional disabled state.
 *
 * @customElement lm-details
 *
 * @slot - Panel content.
 * @slot summary - Summary content. Takes precedence over `label`.
 *
 * @part base - The native details element.
 * @part summary - The native summary element.
 * @part indicator - The disclosure indicator.
 * @part panel - The content wrapper.
 *
 * @cssprop --lm-details-padding - Panel and summary padding.
 * @cssprop --lm-details-border - Divider color.
 *
 * @fires lm-toggle - Emitted when the open state changes. `detail.open` is the new state.
 */
export class LmDetails extends LumbreElement {
  static styles = detailsStyles;

  static properties = {
    open: { type: Boolean, reflect: true },
    label: { type: String },
    disabled: { type: Boolean, reflect: true },
  };

  /** Whether the detail is open. */
  declare open: boolean;
  /** Summary text fallback. */
  declare label: string;
  /** Prevents toggling. */
  declare disabled: boolean;

  constructor() {
    super();
    this.open = false;
    this.label = '';
    this.disabled = false;
  }

  /** Focuses the native summary trigger. */
  focusSummary(options?: FocusOptions): void {
    this.summaryElement?.focus(options);
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);

    if (this.disabled) {
      this.setAttribute('aria-disabled', 'true');
    } else {
      this.removeAttribute('aria-disabled');
    }

    const details = this.detailsElement;
    if (!details) return;
    if (changed.has('open') && details.open !== this.open) details.open = this.open;
  }

  protected render() {
    return html`<details
      part="base"
      class="base"
      ?open=${this.open}
      @toggle=${this.handleToggle}
      @click=${this.handleClick}
      @keydown=${this.handleKeydown}
    >
      <summary part="summary" class="summary" tabindex=${this.disabled ? '-1' : nothing}>
        <span part="label" class="label"><slot name="summary">${this.label}</slot></span>
        <span part="indicator" class="indicator" aria-hidden="true"></span>
      </summary>
      <div part="panel" class="panel"><slot></slot></div>
    </details>`;
  }

  private get detailsElement(): HTMLDetailsElement | null {
    return this.renderRoot?.querySelector<HTMLDetailsElement>('details') ?? null;
  }

  private get summaryElement(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('summary') ?? null;
  }

  private readonly handleToggle = (): void => {
    const details = this.detailsElement;
    if (!details) return;
    if (details.open === this.open) return;
    this.open = details.open;
    this.emit('lm-toggle', { open: details.open });
  };

  private readonly handleClick = (event: MouseEvent): void => {
    if (this.disabled) event.preventDefault();
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (!this.disabled) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
  };
}

defineElement('lm-details', LmDetails);

declare global {
  interface HTMLElementTagNameMap {
    'lm-details': LmDetails;
  }
}
