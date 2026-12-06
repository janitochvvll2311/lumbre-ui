import { html, type CSSResultGroup, type PropertyValues } from 'lit';
import {
  FloatingController,
  floatingStyles,
  renderFloatingSurface,
  type FloatingAnchor,
  type FloatingControllerOptions,
  type FloatingPlacement,
  type FloatingPosition,
} from './floating.js';
import { LumbreElement } from './lumbre-element.js';
import type { Presentation, PresentationRequest } from './presentation.js';

/**
 * Base class for components that render a neutral floating surface.
 *
 * It owns the `FloatingController` and exposes the common reactive properties
 * and methods. Subclasses provide the semantic content through
 * `renderSurface()`; the base adds no role or keyboard behavior.
 */
export abstract class LumbreOverlayElement extends LumbreElement {
  static styles: CSSResultGroup = floatingStyles;

  static properties = {
    open: { type: Boolean, reflect: true },
    presentation: { type: String, reflect: true },
    placement: { type: String, reflect: true },
    modal: { type: Boolean, reflect: true },
    matchAnchorWidth: { type: Boolean, attribute: 'match-anchor-width', reflect: true },
    offset: { type: Number },
  };

  /** Whether the surface is open. */
  declare open: boolean;
  /** Presentation request: `auto`, `popover` or `sheet`. */
  declare presentation: PresentationRequest;
  /** Preferred placement relative to the anchor. */
  declare placement: FloatingPlacement;
  /** Forces modal behavior; `undefined` follows the presentation. */
  declare modal: boolean | undefined;
  /** Match the surface width to the anchor width. */
  declare matchAnchorWidth: boolean;
  /** Gap between the anchor and the surface, in pixels. */
  declare offset: number;

  /** Anchor element or point. Set it before calling `show()` or pass it there. */
  anchor: FloatingAnchor | null = null;

  protected readonly floating: FloatingController;

  constructor(options: FloatingControllerOptions = {}) {
    super();

    this.open = false;
    this.presentation = options.presentation ?? 'auto';
    this.placement = options.placement ?? 'bottom';
    this.modal = options.modal;
    this.matchAnchorWidth = options.matchAnchorWidth ?? false;
    this.offset = options.offset ?? 8;

    this.floating = new FloatingController(this, {
      ...options,
      presentation: this.presentation,
      placement: this.placement,
      modal: this.modal,
      matchAnchorWidth: this.matchAnchorWidth,
      offset: this.offset,
      onOpen: () => {
        if (!this.open) this.open = true;
        this.emit('lm-open', { presentation: this.resolvedPresentation });
        options.onOpen?.();
      },
      onClose: () => {
        if (this.open) this.open = false;
        this.emit('lm-close', { presentation: this.resolvedPresentation });
        options.onClose?.();
      },
    });
  }

  /** Effective presentation for the current viewport. */
  get resolvedPresentation(): Presentation {
    return this.floating.resolvedPresentation;
  }

  /** Last computed position, when open. */
  get position(): FloatingPosition | null {
    return this.floating.position;
  }

  show(anchor: FloatingAnchor | null = this.anchor): void {
    this.anchor = anchor;
    this.floating.show(anchor);
  }

  hide(): void {
    this.floating.hide();
  }

  toggle(anchor: FloatingAnchor | null = this.anchor): void {
    if (this.floating.open) this.hide();
    else this.show(anchor);
  }

  reposition(): void {
    this.floating.reposition();
  }

  /** Semantic content rendered inside the surface. */
  protected renderSurface(): unknown {
    return html`<slot></slot>`;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('presentation')) this.floating.setPresentation(this.presentation);
    if (changed.has('placement')) this.floating.configure({ placement: this.placement });
    if (changed.has('modal')) this.floating.configure({ modal: this.modal });
    if (changed.has('matchAnchorWidth')) {
      this.floating.configure({ matchAnchorWidth: this.matchAnchorWidth });
    }
    if (changed.has('offset')) this.floating.configure({ offset: this.offset });

    if (changed.has('open')) {
      if (this.open && !this.floating.open) this.floating.show(this.anchor);
      else if (!this.open && this.floating.open) this.floating.hide();
    }
  }

  protected render() {
    return renderFloatingSurface(this.floating, { content: this.renderSurface() });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.open = false;
  }
}
