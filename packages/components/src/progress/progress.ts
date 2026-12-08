import { html, nothing } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { msg } from '@lumbre-ui/core/i18n';
import { progressStyles } from './progress.styles.js';

export type ProgressType = 'linear' | 'circular';
export type ProgressTone = 'primary' | 'success' | 'warning' | 'danger';

/**
 * A linear or circular progress indicator.
 *
 * @summary Determinate and indeterminate progress.
 *
 * @customElement lm-progress
 *
 * @cssprop --lm-progress-height - Linear bar height.
 * @cssprop --lm-progress-size - Circular indicator size.
 * @cssprop --lm-progress-track - Track color.
 * @cssprop --lm-progress-accent - Indicator color.
 */
export class LmProgress extends LumbreElement {
  static styles = progressStyles;

  static properties = {
    type: { type: String, reflect: true },
    tone: { type: String, reflect: true },
    value: { type: Number },
    max: { type: Number },
    indeterminate: { type: Boolean, reflect: true },
    showValue: { attribute: 'show-value', type: Boolean, reflect: true },
    label: { type: String },
  };

  /** Linear or circular. */
  declare type: ProgressType;
  /** Semantic tone. */
  declare tone: ProgressTone;
  /** Current value. */
  declare value: number;
  /** Maximum value. */
  declare max: number;
  /** Hides the specific value and animates continuously. */
  declare indeterminate: boolean;
  /** Shows the percentage next to a linear bar. */
  declare showValue: boolean;
  /** Accessible name. */
  declare label: string;

  constructor() {
    super();
    this.type = 'linear';
    this.tone = 'primary';
    this.value = 0;
    this.max = 100;
    this.indeterminate = false;
    this.showValue = false;
    this.label = '';
  }

  /** Clamped percentage from 0 to 100. */
  get percent(): number {
    if (this.max <= 0) return 0;
    return Math.min(100, Math.max(0, (this.value / this.max) * 100));
  }

  protected render() {
    const name = this.label || msg('Loading', { id: 'progress.label' });
    return this.type === 'circular' ? this.renderCircular(name) : this.renderLinear(name);
  }

  private get current(): number {
    return Math.min(Math.max(0, this.max), Math.max(0, this.value));
  }

  private renderLinear(name: string) {
    return html`<div class="row">
      <div
        part="base"
        class="base"
        role="progressbar"
        aria-label=${name}
        aria-valuemin="0"
        aria-valuemax=${this.max}
        aria-valuenow=${this.indeterminate ? nothing : this.current}
      >
        <div part="bar" class="bar" style=${`inline-size:${this.percent}%`}></div>
      </div>
      ${
        this.showValue && !this.indeterminate
          ? html`<span part="value" class="value">${Math.round(this.percent)}%</span>`
          : nothing
      }
    </div>`;
  }

  private renderCircular(name: string) {
    return html`<svg
      part="base"
      role="progressbar"
      aria-label=${name}
      aria-valuemin="0"
      aria-valuemax=${this.max}
      aria-valuenow=${this.indeterminate ? nothing : this.current}
      viewBox="0 0 36 36"
    >
      <circle class="track" cx="18" cy="18" r="15.9155"></circle>
      <circle
        part="bar"
        class="indicator"
        cx="18"
        cy="18"
        r="15.9155"
        style=${this.indeterminate ? '' : `stroke-dasharray:${this.percent} 100`}
      ></circle>
    </svg>`;
  }
}

defineElement('lm-progress', LmProgress);

declare global {
  interface HTMLElementTagNameMap {
    'lm-progress': LmProgress;
  }
}
