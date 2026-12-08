import { html, nothing } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { skeletonStyles } from './skeleton.styles.js';

export type SkeletonVariant = 'text' | 'rect' | 'circle';
export type SkeletonAnimation = 'none' | 'shimmer' | 'pulse';
export type SkeletonDirection = 'row' | 'column';

/**
 * A loading placeholder for arbitrary shapes and shape groups.
 *
 * `text`, `rect` and `circle` are shortcuts. Use `width`, `height`, `radius`
 * and `aspect-ratio` to describe custom shapes, and `count` plus `direction` to
 * repeat them.
 *
 * @summary Loading skeleton.
 *
 * @customElement lm-skeleton
 *
 * @cssprop --lm-skeleton-width - Skeleton width.
 * @cssprop --lm-skeleton-height - Skeleton height.
 * @cssprop --lm-skeleton-radius - Border radius.
 * @cssprop --lm-skeleton-gap - Gap between shapes.
 * @cssprop --lm-skeleton-duration - Animation duration.
 */
export class LmSkeleton extends LumbreElement {
  static styles = skeletonStyles;

  static properties = {
    variant: { type: String, reflect: true },
    animation: { type: String, reflect: true },
    direction: { type: String, reflect: true },
    width: { type: String },
    height: { type: String },
    radius: { type: String },
    aspectRatio: { attribute: 'aspect-ratio', type: String },
    count: { type: Number },
    lastWidth: { attribute: 'last-width', type: String },
    lines: { type: Number },
    animated: { type: Boolean, reflect: true },
    label: { type: String },
  };

  /** Shape shortcut. */
  declare variant: SkeletonVariant;
  /** Animation mode. */
  declare animation: SkeletonAnimation;
  /** Repeat direction for multiple shapes. */
  declare direction: SkeletonDirection;
  /** CSS width. */
  declare width: string;
  /** CSS height. */
  declare height: string;
  /** CSS border radius. */
  declare radius: string;
  /** CSS aspect ratio, for example `16 / 9`. */
  declare aspectRatio: string;
  /** Number of shapes. */
  declare count: number;
  /** Optional different width for the last text line. */
  declare lastWidth: string;
  /** Backwards-compatible alias for `count` in text mode. */
  declare lines: number;
  /** Backwards-compatible shorthand for `animation="shimmer"`. */
  declare animated: boolean;
  /** Accessible loading label. Omit to keep the skeleton decorative. */
  declare label: string;

  constructor() {
    super();
    this.variant = 'text';
    this.animation = 'none';
    this.direction = 'column';
    this.width = '';
    this.height = '';
    this.radius = '';
    this.aspectRatio = '';
    this.count = 0;
    this.lastWidth = '';
    this.lines = 1;
    this.animated = false;
    this.label = '';
  }

  protected render() {
    const count = Math.max(1, Math.trunc(this.count || this.lines));
    const animation = this.animated && this.animation === 'none' ? 'shimmer' : this.animation;
    const style = [
      this.width ? `--lm-skeleton-width:${this.width}` : '',
      this.height ? `--lm-skeleton-height:${this.height}` : '',
      this.radius ? `--lm-skeleton-radius:${this.radius}` : '',
      this.aspectRatio ? `--lm-skeleton-aspect:${this.aspectRatio}` : '',
    ]
      .filter(Boolean)
      .join(';');

    return html`<div
      class="lines"
      style=${style}
      role=${this.label ? 'status' : nothing}
      aria-label=${this.label || nothing}
      aria-hidden=${this.label ? nothing : 'true'}
    >
      ${Array.from({ length: count }, (_, index) => {
        const last = index === count - 1;
        const lastStyle =
          last && count > 1
            ? `--lm-skeleton-width:${this.lastWidth || (this.variant === 'text' ? '60%' : '100%')}`
            : '';
        return html`<span class="skeleton" data-animation=${animation} style=${lastStyle}></span>`;
      })}
    </div>`;
  }
}

defineElement('lm-skeleton', LmSkeleton);

declare global {
  interface HTMLElementTagNameMap {
    'lm-skeleton': LmSkeleton;
  }
}
