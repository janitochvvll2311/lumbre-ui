import { html, nothing, type PropertyValues } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { FLAG_CODES } from './flag-codes.generated.js';
import { flagStyles } from './flag.styles.js';

export type FlagShape = 'rect' | 'circle';
export type FlagSize = 'sm' | 'md' | 'lg';

const FLAG_URLS = import.meta.glob('./flags/*.svg', {
  eager: true,
  query: '?url&no-inline',
  import: 'default',
}) as Record<string, string>;

function normalizeCountry(country: string): string {
  const code = country.trim().toLowerCase();
  return /^[a-z]{2}$/.test(code) ? code : '';
}

/**
 * Renders a country flag from an offline SVG set.
 *
 * The flag is decorative by default. Pass `label` with the country name when
 * the flag is the only content. Unknown or missing countries render a neutral
 * placeholder with the country code instead of a broken image.
 *
 * @summary Offline country flag by ISO 3166-1 alpha-2 code.
 *
 * @customElement lm-flag
 *
 * @part base - The flag wrapper.
 * @part flag - The flag image.
 * @part fallback - The placeholder for unknown or unavailable flags.
 *
 * @cssprop --lm-flag-size - Flag height.
 * @cssprop --lm-flag-radius - Radius for the rectangular shape.
 */
export class LmFlag extends LumbreElement {
  static styles = flagStyles;

  static properties = {
    country: { type: String },
    label: { type: String },
    size: { type: String, reflect: true },
    shape: { type: String, reflect: true },
  };

  /** ISO 3166-1 alpha-2 country code. Case-insensitive. */
  declare country: string;
  /** Accessible country name. When empty the flag is decorative. */
  declare label: string;
  /** Flag size. */
  declare size: FlagSize;
  /** Rectangular (4:3) or circular flag. */
  declare shape: FlagShape;

  private failed = false;

  constructor() {
    super();
    this.country = '';
    this.label = '';
    this.size = 'md';
    this.shape = 'rect';
  }

  /** Normalized lowercase country code, or an empty string. */
  get countryCode(): string {
    return normalizeCountry(this.country);
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('country')) this.failed = false;
  }

  private readonly handleError = (): void => {
    if (this.failed) return;
    this.failed = true;
    this.requestUpdate();
  };

  protected render() {
    const code = this.countryCode;
    const known = Boolean(code && FLAG_CODES.has(code));
    const src = !this.failed && known ? FLAG_URLS[`./flags/${code}.svg`] : undefined;

    return html`
      <span
        part="base"
        class="base"
        role=${this.label ? 'img' : nothing}
        aria-label=${this.label || nothing}
        aria-hidden=${this.label ? nothing : 'true'}
      >
        ${
          src
            ? html`<img
                part="flag"
                class="flag"
                src=${src}
                alt=""
                aria-hidden="true"
                decoding="async"
                loading="lazy"
                @error=${this.handleError}
              />`
            : html`<span part="fallback" class="fallback" aria-hidden="true">${code || '?'}</span>`
        }
      </span>
    `;
  }
}

defineElement('lm-flag', LmFlag);

declare global {
  interface HTMLElementTagNameMap {
    'lm-flag': LmFlag;
  }
}
