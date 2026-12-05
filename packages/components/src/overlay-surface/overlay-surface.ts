import { defineElement, LumbreOverlayElement } from '@lumbre-ui/core';

/**
 * Internal neutral floating surface.
 *
 * It adds no ARIA semantics and is not published as a package entry. Semantic
 * components (tooltip, menu, dialog, drawer) build their public elements on
 * `LumbreOverlayElement` or compose the controller directly.
 */
export class LmOverlaySurface extends LumbreOverlayElement {}

defineElement('lm-overlay-surface', LmOverlaySurface);

declare global {
  interface HTMLElementTagNameMap {
    'lm-overlay-surface': LmOverlaySurface;
  }
}
