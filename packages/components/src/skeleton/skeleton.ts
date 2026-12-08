import { html } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { skeletonStyles } from './skeleton.styles.js';

export type SkeletonVariant = 'text' | 'rect' | 'circle';

/**
 * A loading placeholder for text, rectangles and circles.
 *
 * @summary Loading skeleton.
 *
 * @customElement lm-skeleton
 *
 * @cssprop --lm-skeleton-width - Skeleton width.
 * @cssprop --lm-skeleton-height - Skeleton height.
 * @cssprop --lm-skeleton-gap - Gap between text lines.
 */
export class LmSkeleton extends LumbreElement {
  static styles = skeletonStyles;

  static properties = {
    variant: { type: String, reflect: true },
    width: { type: String },
    height: { type: String },
    lines: { type: Number },
    animated: { type: Boolean, reflect: true },
  };

  /** Shape variant. */
  declare variant: SkeletonVariant;
  /** CSS width. */
  declare width: string;
  /** CSS height. */
  declare height: string;
  /** Number of text lines. */
  declare lines: number;
  /** Enables the shimmer animation. */
  declare animated: boolean;

  constructor() {
    super();
    this.variant = 'text';
    this.width = '';
    this.height = '';
    this.lines = 1;
    this.animated = false;
  }

  protected render() {
    const count = this.variant === 'text' ? Math.max(1, Math.trunc(this.lines)) : 1;
    const style = [
      this.width ? `--lm-skeleton-width:${this.width}` : '',
      this.height ? `--lm-skeleton-height:${this.height}` : '',
    ]
      .filter(Boolean)
      .join(';');

    return html`<div class="lines" aria-hidden="true" style=${style}>
      ${Array.from(
        { length: count },
        (_, index) =>
          html`<span
            class="skeleton"
            style=${index === count - 1 && count > 1 ? '--lm-skeleton-width:60%' : ''}
          ></span>`,
      )}
    </div>`;
  }
}

defineElement('lm-skeleton', LmSkeleton);

declare global {
  interface HTMLElementTagNameMap {
    'lm-skeleton': LmSkeleton;
  }
}
