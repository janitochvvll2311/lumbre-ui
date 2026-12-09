import { css, html, nothing } from 'lit';
import type { ReactiveController, ReactiveControllerHost } from 'lit';
import {
  PresentationController,
  type Presentation,
  type PresentationControllerOptions,
  type PresentationRequest,
} from './presentation.js';
import { lockBodyScroll } from './scroll-lock.js';

export type FloatingPlacement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'left'
  | 'left-start'
  | 'left-end'
  | 'right'
  | 'right-start'
  | 'right-end';

export type FloatingAnchor = HTMLElement | { x: number; y: number };

export interface FloatingPosition {
  x: number;
  y: number;
  placement: FloatingPlacement | 'sheet';
  width: number;
  height: number;
}

export interface FloatingHost extends ReactiveControllerHost, HTMLElement {}

export interface FloatingControllerOptions {
  /** Presentation request: `auto`, `popover` or `sheet`. */
  presentation?: PresentationRequest;
  /** Share an existing presentation controller instead of creating one. */
  presentationController?: PresentationController;
  /** Shared viewport controller for `auto` presentation. */
  viewport?: PresentationControllerOptions['viewport'];
  /** Element measured for the local presentation breakpoint. */
  container?: PresentationControllerOptions['container'];
  /** Container width below which a sheet is used, in pixels. */
  sheetMinWidth?: number;

  /** Preferred placement relative to the anchor. */
  placement?: FloatingPlacement;
  /** Gap between the anchor and the surface, in pixels. */
  offset?: number;
  /** Minimum distance to the viewport edge, in pixels. */
  margin?: number;
  /** Match the surface width to the anchor width. */
  matchAnchorWidth?: boolean;
  /** Return the surface element. Defaults to `[part~="surface"]` in the shadow root. */
  surface?: () => HTMLElement | null;

  /** Forces modal behavior independently of the presentation. */
  modal?: boolean;
  /** Close when a pointer goes down outside the host and the anchor. */
  dismissOnOutsideClick?: boolean;
  /** Close on Escape. */
  dismissOnEscape?: boolean;
  /** Lock body scroll while the surface is modal. */
  lockScroll?: boolean;
  /** Restore focus to the trigger when the surface closes. */
  restoreFocus?: boolean;
  /** Move focus into the surface when it opens. Defaults to modal. */
  focusOnOpen?: boolean;
  /** Trap Tab focus inside the surface while it is modal. Defaults to modal. */
  trapFocus?: boolean;

  onOpen?: () => void;
  onClose?: () => void;
  onReposition?: (position: FloatingPosition) => void;
  /** Called when the resolved presentation changes. */
  onPresentationChange?: (presentation: Presentation) => void;
}

const PLACEMENTS: readonly FloatingPlacement[] = [
  'top',
  'top-start',
  'top-end',
  'bottom',
  'bottom-start',
  'bottom-end',
  'left',
  'left-start',
  'left-end',
  'right',
  'right-start',
  'right-end',
];

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Layout viewport size in CSS pixels.
 *
 * `innerWidth`/`innerHeight` include classic scrollbars, while floating
 * surfaces must fit inside the space that is actually available. The root
 * element's client size excludes those scrollbars; `innerWidth` remains the
 * fallback when no layout viewport is available.
 */
export function viewportSize(): { width: number; height: number } {
  if (typeof window === 'undefined') return { width: 0, height: 0 };
  const root = typeof document !== 'undefined' ? document.documentElement : null;
  return {
    width: root?.clientWidth || window.innerWidth,
    height: root?.clientHeight || window.innerHeight,
  };
}

const openControllers: FloatingController[] = [];

function isTopmost(controller: FloatingController): boolean {
  return openControllers[openControllers.length - 1] === controller;
}

function pushController(controller: FloatingController): void {
  const index = openControllers.indexOf(controller);
  if (index >= 0) openControllers.splice(index, 1);
  openControllers.push(controller);
}

function removeController(controller: FloatingController): void {
  const index = openControllers.indexOf(controller);
  if (index >= 0) openControllers.splice(index, 1);
}

function deepActiveElement(): Element | null {
  let active = typeof document === 'undefined' ? null : document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
}

function composedContains(root: Node, target: Node | null): boolean {
  let node: Node | null = target;
  while (node) {
    if (node === root) return true;

    const slot = (node as Element).assignedSlot;
    if (slot) {
      node = slot;
      continue;
    }

    node = node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
  }
  return false;
}

function isFocusable(element: HTMLElement): boolean {
  if (!element.matches(FOCUSABLE)) return false;
  if (element.hasAttribute('disabled') || element.getAttribute('aria-hidden') === 'true')
    return false;
  if (element.getClientRects().length === 0) return false;
  const style = getComputedStyle(element);
  return style.visibility !== 'hidden' && style.display !== 'none';
}

/**
 * Collects focusable elements across slots and shadow roots in composed order.
 */
function collectFocusable(root: Node): HTMLElement[] {
  const result: HTMLElement[] = [];

  const visit = (node: Node): void => {
    if (node instanceof HTMLSlotElement) {
      const assigned = node.assignedElements({ flatten: true });
      if (assigned.length > 0) {
        for (const element of assigned) visit(element);
      } else {
        for (const child of node.children) visit(child);
      }
      return;
    }

    if (node instanceof HTMLElement) {
      if (isFocusable(node)) result.push(node);

      const shadow = node.shadowRoot;
      if (shadow) {
        for (const child of shadow.children) visit(child);
        return;
      }
    }

    for (const child of node.childNodes) visit(child);
  };

  visit(root);
  return result;
}

interface Rect {
  top: number;
  left: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

function splitPlacement(placement: FloatingPlacement): {
  side: 'top' | 'bottom' | 'left' | 'right';
  align: 'start' | 'end' | 'center';
} {
  const [side, align] = placement.split('-') as [
    'top' | 'bottom' | 'left' | 'right',
    ('start' | 'end') | undefined,
  ];
  return { side, align: align ?? 'center' };
}

function place(
  side: 'top' | 'bottom' | 'left' | 'right',
  align: 'start' | 'end' | 'center',
  anchor: Rect,
  width: number,
  height: number,
  offset: number,
): { x: number; y: number } {
  if (side === 'top' || side === 'bottom') {
    const y = side === 'bottom' ? anchor.bottom + offset : anchor.top - height - offset;
    const x =
      align === 'start'
        ? anchor.left
        : align === 'end'
          ? anchor.right - width
          : anchor.left + (anchor.width - width) / 2;
    return { x, y };
  }

  const x = side === 'right' ? anchor.right + offset : anchor.left - width - offset;
  const y =
    align === 'start'
      ? anchor.top
      : align === 'end'
        ? anchor.bottom - height
        : anchor.top + (anchor.height - height) / 2;
  return { x, y };
}

function isPlacement(value: string): value is FloatingPlacement {
  return (PLACEMENTS as readonly string[]).includes(value);
}

/**
 * Owns the state and behavior of a floating, anchored surface.
 *
 * It does not render and it does not impose ARIA semantics. Pair it with
 * `renderFloatingSurface` and `floatingStyles`; the consumer decides whether
 * the surface is a listbox, menu, tooltip, dialog or drawer.
 */
export class FloatingController implements ReactiveController {
  private readonly host: FloatingHost;
  private readonly options: FloatingControllerOptions;
  private readonly presentation: PresentationController;

  private isOpen = false;
  private anchorValue: FloatingAnchor | null = null;
  private trigger: HTMLElement | null = null;
  private positionValue: FloatingPosition | null = null;
  private lastPresentation: Presentation | null = null;
  private releaseScrollLock?: () => void;
  private resizeObserver?: ResizeObserver;
  private attached = false;

  constructor(host: FloatingHost, options: FloatingControllerOptions = {}) {
    this.host = host;
    this.options = options;

    this.presentation =
      options.presentationController ??
      new PresentationController(host, {
        presentation: options.presentation,
        viewport: options.viewport,
        container: options.container,
        sheetMinWidth: options.sheetMinWidth,
        onPresentationChange: (presentation) => {
          this.lastPresentation = presentation;
          if (!this.isOpen) return;
          this.syncScrollLock();
          this.reposition();
          this.options.onPresentationChange?.(presentation);
        },
      });

    host.addController(this);
  }

  get open(): boolean {
    return this.isOpen;
  }

  get anchor(): FloatingAnchor | null {
    return this.anchorValue;
  }

  get triggerElement(): HTMLElement | null {
    return this.trigger;
  }

  get requestedPresentation(): PresentationRequest {
    return this.presentation.requested;
  }

  get resolvedPresentation(): Presentation {
    return this.presentation.current;
  }

  get modal(): boolean {
    return this.options.modal ?? this.presentation.current === 'sheet';
  }

  get position(): FloatingPosition | null {
    return this.positionValue;
  }

  get placement(): FloatingPlacement | 'sheet' {
    return this.positionValue?.placement ?? this.options.placement ?? 'bottom';
  }

  show(anchor?: FloatingAnchor | null): void {
    if (anchor !== undefined) this.anchorValue = anchor;

    if (this.isOpen) {
      if (anchor !== undefined) {
        if (anchor instanceof HTMLElement) this.trigger = anchor;
        this.observe();
      }
      this.reposition();
      return;
    }

    this.trigger =
      (this.anchorValue instanceof HTMLElement ? this.anchorValue : null) ??
      (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null);

    this.isOpen = true;
    pushController(this);
    this.host.requestUpdate();
    this.attach();
    this.syncScrollLock();

    this.options.onOpen?.();

    void this.host.updateComplete.then(() => {
      if (!this.isOpen) return;
      this.observe();
      this.reposition();
      if (this.options.focusOnOpen ?? this.modal) this.focus();
    });
  }

  hide(options: { restoreFocus?: boolean } = {}): void {
    if (!this.isOpen) return;

    this.isOpen = false;
    removeController(this);
    this.detach();
    this.releaseScrollLock?.();
    this.releaseScrollLock = undefined;
    this.options.onClose?.();
    this.host.requestUpdate();

    const restoreFocus = options.restoreFocus ?? this.options.restoreFocus ?? true;
    if (restoreFocus) {
      const trigger = this.trigger;
      if (trigger?.isConnected) trigger.focus();
    }
    this.trigger = null;
  }

  toggle(anchor?: FloatingAnchor | null): void {
    if (this.isOpen) this.hide();
    else this.show(anchor);
  }

  setAnchor(anchor: FloatingAnchor | null): void {
    this.anchorValue = anchor;
    if (this.isOpen) this.reposition();
  }

  setPresentation(presentation: PresentationRequest): void {
    this.presentation.setPresentation(presentation);
    this.host.requestUpdate();
    if (this.isOpen) {
      this.syncScrollLock();
      void this.host.updateComplete.then(() => this.reposition());
    }
  }

  /** Merges new options into the controller. Presentation is re-applied. */
  configure(options: Partial<FloatingControllerOptions>): void {
    Object.assign(this.options, options);
    if (options.presentation !== undefined) {
      this.presentation.setPresentation(options.presentation);
    }
    this.host.requestUpdate();
    if (this.isOpen) {
      this.syncScrollLock();
      this.reposition();
    }
  }

  /** Recomputes the surface position against the current anchor and viewport. */
  reposition(): void {
    if (!this.isOpen || typeof window === 'undefined') return;

    const surface = this.getSurface();
    if (!surface) return;

    this.lastPresentation = this.presentation.current;

    const rect = surface.getBoundingClientRect();
    let width = rect.width;
    let height = rect.height;
    const { width: viewportWidth, height: viewportHeight } = viewportSize();
    const margin = this.options.margin ?? 8;
    const offset = this.options.offset ?? 8;
    const anchor = this.anchorRect();

    this.host.style.setProperty('--lm-floating-margin', `${margin}px`);
    this.host.style.setProperty('--lm-floating-viewport-inline', `${viewportWidth}px`);
    this.host.style.setProperty('--lm-floating-viewport-block', `${viewportHeight}px`);

    if (this.presentation.current === 'sheet') {
      this.host.style.removeProperty('--lm-floating-inline-size');
      this.applyStyles({ x: 0, y: 0, placement: 'sheet', width, height });
      this.host.dataset.placement = 'sheet';
      return;
    }

    if (this.options.matchAnchorWidth && anchor && anchor.width > 0) {
      width = anchor.width;
      this.host.style.setProperty('--lm-floating-inline-size', `${width}px`);
      height = surface.getBoundingClientRect().height;
    } else {
      this.host.style.removeProperty('--lm-floating-inline-size');
    }

    let x: number;
    let y: number;
    let placement = isPlacement(this.options.placement ?? '')
      ? (this.options.placement as FloatingPlacement)
      : 'bottom';

    if (!anchor) {
      x = (viewportWidth - width) / 2;
      y = (viewportHeight - height) / 2;
    } else {
      const parts = splitPlacement(placement);
      let side = parts.side;
      const align = parts.align;
      let next = place(side, align, anchor, width, height, offset);

      if (side === 'bottom' && next.y + height > viewportHeight - margin) {
        if (anchor.top - height - offset >= margin) side = 'top';
      } else if (side === 'top' && next.y < margin) {
        if (anchor.bottom + height + offset <= viewportHeight - margin) side = 'bottom';
      } else if (side === 'right' && next.x + width > viewportWidth - margin) {
        if (anchor.left - width - offset >= margin) side = 'left';
      } else if (side === 'left' && next.x < margin) {
        if (anchor.right + width + offset <= viewportWidth - margin) side = 'right';
      }

      next = place(side, align, anchor, width, height, offset);
      placement = `${side}${align === 'center' ? '' : `-${align}`}` as FloatingPlacement;
      x = next.x;
      y = next.y;
    }

    x = Math.min(Math.max(margin, x), Math.max(margin, viewportWidth - width - margin));
    y = Math.min(Math.max(margin, y), Math.max(margin, viewportHeight - height - margin));

    this.applyStyles({ x, y, placement, width, height });
    this.host.dataset.placement = placement;
  }

  /** Moves focus to the surface or its first focusable descendant. */
  focus(): void {
    const surface = this.getSurface();
    if (!surface) return;

    const target =
      collectFocusable(surface)[0] ?? (surface.hasAttribute('tabindex') ? surface : null);
    target?.focus({ preventScroll: true });
  }

  hostDisconnected(): void {
    this.isOpen = false;
    removeController(this);
    this.detach();
    this.releaseScrollLock?.();
    this.releaseScrollLock = undefined;
    this.trigger = null;
    this.positionValue = null;
  }

  hostUpdated(): void {
    if (!this.isOpen || this.presentation.current === this.lastPresentation) return;
    this.lastPresentation = this.presentation.current;
    this.syncScrollLock();
    this.reposition();
    this.options.onPresentationChange?.(this.presentation.current);
  }

  private get shouldLockScroll(): boolean {
    return this.options.lockScroll ?? this.modal;
  }

  private syncScrollLock(): void {
    if (!this.isOpen) return;

    if (this.shouldLockScroll && !this.releaseScrollLock) {
      this.releaseScrollLock = lockBodyScroll();
    } else if (!this.shouldLockScroll && this.releaseScrollLock) {
      this.releaseScrollLock();
      this.releaseScrollLock = undefined;
    }
  }

  private getSurface(): HTMLElement | null {
    if (this.options.surface) return this.options.surface();
    return this.host.shadowRoot?.querySelector<HTMLElement>('[part~="surface"]') ?? null;
  }

  private anchorRect(): Rect | null {
    const anchor = this.anchorValue;
    if (!anchor) return null;

    if (typeof HTMLElement !== 'undefined' && anchor instanceof HTMLElement) {
      const rect = anchor.getBoundingClientRect();
      return {
        top: rect.top,
        left: rect.left,
        right: rect.right,
        bottom: rect.bottom,
        width: rect.width,
        height: rect.height,
      };
    }

    const point = anchor as { x: number; y: number };
    return {
      top: point.y,
      left: point.x,
      right: point.x,
      bottom: point.y,
      width: 0,
      height: 0,
    };
  }

  private applyStyles(position: FloatingPosition): void {
    this.positionValue = position;
    this.host.style.setProperty('--lm-floating-left', `${position.x}px`);
    this.host.style.setProperty('--lm-floating-top', `${position.y}px`);
    this.options.onReposition?.(position);
  }

  private attach(): void {
    if (this.attached || typeof document === 'undefined') return;
    this.attached = true;
    document.addEventListener('pointerdown', this.handlePointerDown, true);
    document.addEventListener('click', this.handleClick, true);
    document.addEventListener('keydown', this.handleKeydown, true);
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', this.handleViewportChange, { passive: true });
      window.addEventListener('scroll', this.handleViewportChange, true);
    }
  }

  private detach(): void {
    if (!this.attached) return;
    this.attached = false;
    document.removeEventListener('pointerdown', this.handlePointerDown, true);
    document.removeEventListener('click', this.handleClick, true);
    document.removeEventListener('keydown', this.handleKeydown, true);
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', this.handleViewportChange);
      window.removeEventListener('scroll', this.handleViewportChange, true);
    }
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
  }

  private observe(): void {
    if (typeof ResizeObserver === 'undefined') return;

    this.resizeObserver?.disconnect();
    this.resizeObserver = new ResizeObserver(() => this.reposition());
    const surface = this.getSurface();
    if (surface) this.resizeObserver.observe(surface);
    if (this.anchorValue instanceof HTMLElement) this.resizeObserver.observe(this.anchorValue);
  }

  private readonly handleViewportChange = (): void => {
    this.reposition();
  };

  private readonly handlePointerDown = (event: PointerEvent): void => {
    if (!this.isOpen || !isTopmost(this)) return;
    if (this.options.dismissOnOutsideClick === false) return;

    const path = event.composedPath();
    if (path.includes(this.host)) return;
    if (this.anchorValue instanceof HTMLElement && path.includes(this.anchorValue)) return;
    this.hide({ restoreFocus: false });
  };

  private readonly handleClick = (event: MouseEvent): void => {
    if (!this.isOpen || !isTopmost(this)) return;
    if (this.options.dismissOnOutsideClick === false) return;

    const path = event.composedPath();
    if (path.includes(this.host)) return;
    if (this.anchorValue instanceof HTMLElement && path.includes(this.anchorValue)) return;
    this.hide({ restoreFocus: false });
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (!this.isOpen || !isTopmost(this)) return;

    if (event.key === 'Escape' && (this.options.dismissOnEscape ?? true)) {
      event.preventDefault();
      this.hide();
      return;
    }

    if (event.key !== 'Tab' || !(this.options.trapFocus ?? this.modal)) return;

    const surface = this.getSurface();
    if (!surface) return;

    const focusable = collectFocusable(surface);

    if (focusable.length === 0) {
      event.preventDefault();
      surface.focus({ preventScroll: true });
      return;
    }

    const first = focusable[0] as HTMLElement;
    const last = focusable[focusable.length - 1] as HTMLElement;
    const active = deepActiveElement();
    const inside = composedContains(surface, active);

    if (!inside) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    } else if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };
}

export interface FloatingSurfaceRenderOptions {
  /** Rendered inside the surface. Defaults to the default slot. */
  content?: unknown;
  /** Forces or hides the backdrop. Defaults to the controller's modal state. */
  backdrop?: boolean;
}

/**
 * Renders the neutral backdrop and surface for a floating controller.
 *
 * It intentionally adds no role or keyboard semantics; the consumer wraps or
 * fills the content with the structure its component needs.
 */
export function renderFloatingSurface(
  controller: FloatingController,
  options: FloatingSurfaceRenderOptions = {},
) {
  if (!controller.open) return nothing;

  const showBackdrop = options.backdrop ?? controller.modal;

  return html`
    ${
      showBackdrop
        ? html`<div
            part="backdrop"
            class="backdrop"
            aria-hidden="true"
            @click=${() => controller.hide()}
          ></div>`
        : nothing
    }
    <div part="surface" class="surface" tabindex="-1">
      ${options.content ?? html`<slot></slot>`}
    </div>
  `;
}

/** Neutral backdrop and surface styles for floating components. */
export const floatingStyles = css`
  :host {
    --lm-floating-margin: 0.5rem;
    --lm-floating-z: 40;
    --lm-floating-backdrop: rgb(0 0 0 / 0.45);
    --lm-floating-surface-bg: var(--lm-color-surface, #ffffff);
    --lm-floating-surface-color: var(--lm-color-text, #16181d);
    --lm-floating-surface-radius: var(--lm-radius-md, 0.5rem);
    --lm-floating-surface-shadow: 0 10px 30px rgb(0 0 0 / 0.16), 0 2px 8px rgb(0 0 0 / 0.08);
    --lm-floating-scroll-size: 0.5rem;
    --lm-floating-scroll-track: transparent;
    --lm-floating-scroll-thumb: var(--lm-color-border-strong, #c9cfda);
    --lm-floating-scroll-thumb-hover: var(--lm-color-text-muted, #5b6472);
  }

  .backdrop {
    position: fixed;
    z-index: var(--lm-floating-z);
    inset: 0;
    background: var(--lm-floating-backdrop);
  }

  .surface {
    position: fixed;
    z-index: calc(var(--lm-floating-z) + 1);
    box-sizing: border-box;
    inset-block-start: var(--lm-floating-top, 0);
    inset-inline-start: var(--lm-floating-left, 0);
    inline-size: var(--lm-floating-inline-size, auto);
    max-inline-size: calc(
      var(--lm-floating-viewport-inline, 100vw) - (2 * var(--lm-floating-margin))
    );
    max-block-size: var(
      --lm-floating-max-block,
      calc(var(--lm-floating-viewport-block, 100dvh) - (2 * var(--lm-floating-margin)))
    );
    overflow: auto;
    border-radius: var(--lm-floating-surface-radius);
    background: var(--lm-floating-surface-bg);
    box-shadow: var(--lm-floating-surface-shadow);
    color: var(--lm-floating-surface-color);
    outline: none;
    scrollbar-gutter: stable;
  }

  @supports (-moz-appearance: none) {
    .surface {
      scrollbar-width: thin;
      scrollbar-color: var(--lm-floating-scroll-thumb) var(--lm-floating-scroll-track);
    }
  }

  .surface::-webkit-scrollbar {
    width: var(--lm-floating-scroll-size);
    height: var(--lm-floating-scroll-size);
  }

  .surface::-webkit-scrollbar-track {
    background: var(--lm-floating-scroll-track);
  }

  .surface::-webkit-scrollbar-thumb {
    border: 2px solid transparent;
    border-radius: var(--lm-radius-full, 999px);
    background: var(--lm-floating-scroll-thumb);
    background-clip: content-box;
  }

  .surface::-webkit-scrollbar-thumb:hover {
    background: var(--lm-floating-scroll-thumb-hover);
    background-clip: content-box;
  }

  .surface::-webkit-scrollbar-corner {
    background: transparent;
  }

  :host([data-presentation='sheet']) .surface {
    inset-block-start: auto;
    inset-block-end: 0;
    inset-inline: 0;
    inline-size: auto;
    max-inline-size: none;
    max-block-size: min(
      var(--lm-floating-sheet-max-block, 80dvh),
      calc(var(--lm-floating-viewport-block, 100dvh) - var(--lm-floating-margin))
    );
    border-end-start-radius: 0;
    border-end-end-radius: 0;
  }

  @media (forced-colors: active) {
    .surface {
      border: 1px solid CanvasText;
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .surface {
      transition:
        opacity 120ms ease-out,
        transform 120ms ease-out;
    }
  }
`;
