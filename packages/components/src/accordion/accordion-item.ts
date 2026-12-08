import { html, type PropertyValues } from 'lit';
import { createId, defineElement, LazyContentController, LumbreElement } from '@lumbre-ui/core';
import { accordionItemStyles } from './accordion.styles.js';

/**
 * One collapsible panel inside an `lm-accordion`.
 *
 * The header slot holds the trigger content. The default slot is the panel
 * body. Headers are native buttons inside a configurable heading level.
 *
 * @summary Collapsible accordion item with a heading trigger and panel.
 *
 * @customElement lm-accordion-item
 *
 * @slot - Panel body.
 * @slot header - Header content. Takes precedence over `label`.
 *
 * @part item - The item surface.
 * @part heading - The heading wrapper.
 * @part header - The trigger button.
 * @part panel - The panel region.
 *
 * @cssprop --lm-accordion-header-padding - Header padding.
 * @cssprop --lm-accordion-panel-padding - Panel padding.
 * @cssprop --lm-accordion-duration - Expand and collapse duration.
 * @cssprop --lm-accordion-easing - Expand and collapse easing.
 * @cssprop --lm-accordion-border - Divider color.
 *
 * @fires lm-open - Emitted when the item opens.
 * @fires lm-close - Emitted when the item closes.
 */
export class LmAccordionItem extends LumbreElement {
  static styles = accordionItemStyles;

  static properties = {
    open: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    label: { type: String },
    headingLevel: { type: Number, attribute: 'heading-level' },
    lazy: { type: Boolean, reflect: true },
  };

  /** Whether the panel is expanded. */
  declare open: boolean;
  /** Prevents toggling. */
  declare disabled: boolean;
  /** Header text fallback when no `header` content is slotted. */
  declare label: string;
  /** Heading level for the trigger, 1–6. */
  declare headingLevel: number;
  /** Defers light DOM content until the panel opens for the first time. */
  declare lazy: boolean;

  private readonly lazyContent = new LazyContentController(this, {
    active: () => this.lazy && this.open,
  });

  private readonly headerId = createId('lm-accordion-header');
  private readonly panelId = createId('lm-accordion-panel');

  constructor() {
    super();
    this.open = false;
    this.disabled = false;
    this.label = '';
    this.headingLevel = 3;
    this.lazy = false;
  }

  /** Focuses the header trigger. */
  focusHeader(): void {
    this.renderRoot?.querySelector<HTMLButtonElement>('button')?.focus();
  }

  /** Toggles the panel unless disabled. */
  toggle(): void {
    if (this.disabled) return;
    this.open = !this.open;
  }

  private get level(): number {
    const value = Math.floor(Number(this.headingLevel) || 3);
    return Math.min(6, Math.max(1, value));
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (this.lazy && this.open) this.lazyContent.hydrate();
    const first = !this.hasUpdated;
    super.updated(changed);
    if (first || !changed.has('open')) return;
    this.emit(this.open ? 'lm-open' : 'lm-close', { open: this.open });
  }

  protected render() {
    return html`
      <div part="item" class="item">
        <div part="heading" class="heading" role="heading" aria-level=${this.level}>
          <button
            part="header"
            class="header"
            id=${this.headerId}
            type="button"
            aria-expanded=${this.open ? 'true' : 'false'}
            aria-controls=${this.panelId}
            ?disabled=${this.disabled}
            @click=${this.toggle}
          >
            <span class="header-content"><slot name="header">${this.label}</slot></span>
            <span class="indicator" aria-hidden="true">›</span>
          </button>
        </div>
        <div
          part="panel"
          class="panel"
          id=${this.panelId}
          role="region"
          aria-labelledby=${this.headerId}
          ?inert=${!this.open}
        >
          <div class="panel-clip">
            <div class="panel-content"><slot></slot></div>
          </div>
        </div>
      </div>
    `;
  }
}

defineElement('lm-accordion-item', LmAccordionItem);

declare global {
  interface HTMLElementTagNameMap {
    'lm-accordion-item': LmAccordionItem;
  }
}
