import { html, nothing } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { scrollbarStyles } from './scrollbar.styles.js';

/**
 * A themed scroll container for overflowing content.
 *
 * It uses native scrolling and styles the native scrollbar where the platform
 * allows it: `scrollbar-width`/`scrollbar-color` in Firefox and the
 * `::-webkit-scrollbar` pseudo-elements in Chromium and WebKit. The viewport is
 * focusable so keyboard users can scroll the content.
 *
 * @summary Themeable native scroll container.
 *
 * @customElement lm-scrollbar
 *
 * @slot - Scrollable content.
 *
 * @part viewport - The scrolling element.
 *
 * @cssprop --lm-scrollbar-size - Scrollbar thickness in Chromium and WebKit.
 * @cssprop --lm-scrollbar-track - Track color.
 * @cssprop --lm-scrollbar-thumb - Thumb color.
 * @cssprop --lm-scrollbar-thumb-hover - Thumb color on hover.
 * @cssprop --lm-scrollbar-radius - Scrollbar radius.
 * @cssprop --lm-scrollbar-width - `scrollbar-width` for Firefox (`auto`, `thin`, `none`).
 * @cssprop --lm-scrollbar-gutter - `scrollbar-gutter` (`auto`, `stable`, `both-edges`).
 * @cssprop --lm-scrollbar-overscroll - Overscroll behavior.
 */
export class LmScrollbar extends LumbreElement {
  static styles = scrollbarStyles;

  static properties = {
    label: { type: String },
    focusable: { type: Boolean },
  };

  /** Accessible name for the scrollable region. */
  declare label: string;
  /** Whether the viewport participates in the tab order. */
  declare focusable: boolean;

  constructor() {
    super();
    this.label = '';
    this.focusable = true;
  }

  /** Scrolls the viewport to the end of its content. */
  scrollToEnd(): void {
    const viewport = this.viewport;
    if (viewport) viewport.scrollTop = viewport.scrollHeight;
  }

  /** Focuses the scrollable viewport. */
  override focus(options?: FocusOptions): void {
    this.viewport?.focus(options);
  }

  private get viewport(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('[part~="viewport"]');
  }

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (!this.focusable) return;
    const viewport = event.currentTarget as HTMLElement;
    if (event.target !== viewport || event.defaultPrevented || event.altKey) return;
    if (event.ctrlKey || event.metaKey) return;

    switch (event.key) {
      case 'PageDown':
        viewport.scrollBy({ top: viewport.clientHeight * 0.9 });
        break;
      case 'PageUp':
        viewport.scrollBy({ top: -viewport.clientHeight * 0.9 });
        break;
      case 'Home':
        viewport.scrollTo({ top: 0 });
        break;
      case 'End':
        viewport.scrollTo({ top: viewport.scrollHeight });
        break;
      default:
        return;
    }

    event.preventDefault();
  };

  protected render() {
    return html`
      <div
        part="viewport"
        class="viewport"
        tabindex=${this.focusable ? '0' : '-1'}
        role=${this.label ? 'region' : nothing}
        aria-label=${this.label || nothing}
        @keydown=${this.handleKeyDown}
      >
        <slot></slot>
      </div>
    `;
  }
}

defineElement('lm-scrollbar', LmScrollbar);

declare global {
  interface HTMLElementTagNameMap {
    'lm-scrollbar': LmScrollbar;
  }
}
