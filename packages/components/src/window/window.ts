import { html, nothing, type PropertyValues } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import { windowStyles } from './window.styles.js';

export type WindowResizeDirection = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

interface WindowDragState {
  mode: 'move' | WindowResizeDirection;
  startX: number;
  startY: number;
  windowX: number;
  windowY: number;
  width: number;
  height: number;
}

/**
 * A non-modal floating window with an optional header, close action, drag and
 * eight-direction resize.
 *
 * The window is positioned in the layout viewport and clamped inside it. Use
 * `no-header` for headerless windows; they keep a thin drag region at the top.
 *
 * @summary Floating, draggable and resizable window.
 *
 * @customElement lm-window
 *
 * @slot - Window body.
 * @slot header - Replaces the default title in the header.
 * @slot actions - Extra header actions before the close button.
 *
 * @part window - The window surface.
 * @part header - The draggable header.
 * @part title - The default title.
 * @part actions - Header actions wrapper.
 * @part close - The close button.
 * @part body - The body content wrapper.
 * @part drag-region - The top drag region used without a header.
 * @part resize-n - North resize handle (and other directions).
 *
 * @cssprop --lm-window-bg - Surface background.
 * @cssprop --lm-window-fg - Text color.
 * @cssprop --lm-window-border - Border color.
 * @cssprop --lm-window-radius - Corner radius.
 * @cssprop --lm-window-shadow - Shadow.
 * @cssprop --lm-window-header-height - Header height.
 * @cssprop --lm-window-header-bg - Header background.
 * @cssprop --lm-window-z - Stacking order.
 * @cssprop --lm-window-min-inline - CSS minimum width.
 * @cssprop --lm-window-min-block - CSS minimum height.
 *
 * @fires lm-close - Emitted when the close button is used.
 * @fires lm-move - Emitted after dragging. `detail` has `x` and `y`.
 * @fires lm-resize - Emitted after resizing. `detail` has `x`, `y`, `width` and `height`.
 */
export class LmWindow extends LumbreElement {
  static styles = windowStyles;

  static properties = {
    open: { type: Boolean, reflect: true },
    heading: { type: String },
    label: { attribute: 'aria-label', type: String },
    closable: { type: Boolean },
    noHeader: { attribute: 'no-header', type: Boolean, reflect: true },
    movable: { type: Boolean },
    resizable: { type: Boolean },
    x: { type: Number },
    y: { type: Number },
    width: { type: Number },
    height: { type: Number },
    minWidth: { attribute: 'min-width', type: Number },
    minHeight: { attribute: 'min-height', type: Number },
  };

  /** Whether the window is visible. */
  declare open: boolean;
  /** Header title. */
  declare heading: string;
  /** Accessible name when the title is not enough. */
  declare label: string;
  /** Shows the close button. */
  declare closable: boolean;
  /** Hides the header and leaves a thin drag region. */
  declare noHeader: boolean;
  /** Enables pointer and Alt+Arrow movement. */
  declare movable: boolean;
  /** Enables the resize handles. */
  declare resizable: boolean;
  /** Horizontal position in pixels. Unset centers the window. */
  declare x: number;
  /** Vertical position in pixels. Unset centers the window. */
  declare y: number;
  /** Width in pixels. */
  declare width: number;
  /** Height in pixels. */
  declare height: number;
  /** Minimum width in pixels. */
  declare minWidth: number;
  /** Minimum height in pixels. */
  declare minHeight: number;

  private drag: WindowDragState | null = null;
  private lastInteraction: 'move' | 'resize' | null = null;

  constructor() {
    super();
    this.open = false;
    this.heading = '';
    this.label = '';
    this.closable = true;
    this.noHeader = false;
    this.movable = true;
    this.resizable = true;
    this.x = Number.NaN;
    this.y = Number.NaN;
    this.width = 30 * 16;
    this.height = 20 * 16;
    this.minWidth = 240;
    this.minHeight = 160;
    enableLocaleUpdates(this);
  }

  protected override firstUpdated(changed: PropertyValues<this>): void {
    super.firstUpdated(changed);
    if (!Number.isFinite(this.x) || !Number.isFinite(this.y)) {
      this.center();
    }
  }

  /** Centers the window in the layout viewport. */
  center(): void {
    const viewport = this.viewport();
    this.x = Math.max(8, Math.round((viewport.width - this.width) / 2));
    this.y = Math.max(8, Math.round((viewport.height - this.height) / 2));
  }

  /** Closes the window and emits `lm-close`. */
  close(): void {
    if (!this.open) return;
    this.open = false;
    this.emit('lm-close');
  }

  private viewport(): { width: number; height: number } {
    if (typeof window === 'undefined') return { width: 0, height: 0 };
    return {
      width: document.documentElement.clientWidth || window.innerWidth,
      height: document.documentElement.clientHeight || window.innerHeight,
    };
  }

  private clampPosition(): void {
    const viewport = this.viewport();
    const margin = 8;
    const maxX = Math.max(margin, viewport.width - this.width - margin);
    const maxY = Math.max(margin, viewport.height - this.height - margin);
    this.x = Math.min(Math.max(margin, this.x), maxX);
    this.y = Math.min(Math.max(margin, this.y), maxY);
  }

  private beginInteraction(event: PointerEvent, mode: 'move' | WindowResizeDirection): void {
    if (event.button !== 0) return;
    event.preventDefault();
    this.drag = {
      mode,
      startX: event.clientX,
      startY: event.clientY,
      windowX: Number.isFinite(this.x) ? this.x : 0,
      windowY: Number.isFinite(this.y) ? this.y : 0,
      width: this.width,
      height: this.height,
    };
    this.lastInteraction = mode === 'move' ? 'move' : 'resize';
    this.setAttribute('data-dragging', '');
    document.addEventListener('pointermove', this.handlePointerMove);
    document.addEventListener('pointerup', this.handlePointerUp);
    document.addEventListener('pointercancel', this.handlePointerUp);
  }

  private readonly handlePointerMove = (event: PointerEvent): void => {
    const drag = this.drag;
    if (!drag) return;

    const viewport = this.viewport();
    const margin = 8;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    const moving = drag.mode === 'move';
    const east = !moving && drag.mode.includes('e');
    const west = !moving && drag.mode.includes('w');
    const south = !moving && drag.mode.includes('s');
    const north = !moving && drag.mode.includes('n');

    let width = drag.width;
    let height = drag.height;
    if (east || west) {
      width = Math.max(this.minWidth, drag.width + (east ? dx : -dx));
      width = Math.min(width, viewport.width - margin * 2);
    }
    if (south || north) {
      height = Math.max(this.minHeight, drag.height + (south ? dy : -dy));
      height = Math.min(height, viewport.height - margin * 2);
    }

    let x = drag.windowX;
    let y = drag.windowY;
    if (drag.mode === 'move') {
      x = drag.windowX + dx;
      y = drag.windowY + dy;
    } else {
      if (west) x = drag.windowX + (drag.width - width);
      if (north) y = drag.windowY + (drag.height - height);
      x = Math.max(margin, x);
      y = Math.max(margin, y);
    }

    this.width = width;
    this.height = height;
    this.x = x;
    this.y = y;
    this.clampPosition();
  };

  private readonly handlePointerUp = (): void => {
    if (!this.drag) return;
    const interaction = this.lastInteraction;
    this.drag = null;
    this.lastInteraction = null;
    this.removeAttribute('data-dragging');
    document.removeEventListener('pointermove', this.handlePointerMove);
    document.removeEventListener('pointerup', this.handlePointerUp);
    document.removeEventListener('pointercancel', this.handlePointerUp);

    if (interaction === 'move') this.emit('lm-move', { x: this.x, y: this.y });
    else if (interaction === 'resize') {
      this.emit('lm-resize', {
        x: this.x,
        y: this.y,
        width: this.width,
        height: this.height,
      });
    }
  };

  private readonly handleHeaderPointerDown = (event: PointerEvent): void => {
    if (!this.movable) return;
    const target = event.target as Element | null;
    if (target?.closest('button, a, input, select, textarea, [data-window-no-drag]')) return;
    this.beginInteraction(event, 'move');
  };

  private readonly handleHeaderKeydown = (event: KeyboardEvent): void => {
    if (!this.movable || !event.altKey) return;
    const step = event.shiftKey ? 32 : 8;
    if (event.key === 'ArrowLeft') this.x -= step;
    else if (event.key === 'ArrowRight') this.x += step;
    else if (event.key === 'ArrowUp') this.y -= step;
    else if (event.key === 'ArrowDown') this.y += step;
    else return;
    event.preventDefault();
    this.clampPosition();
  };

  private readonly handleResizePointerDown = (
    event: PointerEvent,
    direction: WindowResizeDirection,
  ): void => {
    if (!this.resizable) return;
    this.beginInteraction(event, direction);
  };

  private readonly handleClose = (): void => {
    this.close();
  };

  protected override render() {
    if (!this.open) return nothing;

    const name = this.label || this.heading || msg('Window', { id: 'window.label' });

    return html`
      <div
        part="window"
        class="window"
        role="dialog"
        aria-modal="false"
        aria-label=${name}
        style="inset-inline-start: ${Number.isFinite(this.x) ? this.x : 0}px; inset-block-start: ${
          Number.isFinite(this.y) ? this.y : 0
        }px; inline-size: ${this.width}px; block-size: ${this.height}px"
      >
        ${
          this.noHeader
            ? this.movable
              ? html`<div
                  part="drag-region"
                  class="drag-region"
                  @pointerdown=${this.handleHeaderPointerDown}
                ></div>`
              : nothing
            : html`<header
                part="header"
                class="header"
                tabindex="0"
                @pointerdown=${this.handleHeaderPointerDown}
                @keydown=${this.handleHeaderKeydown}
              >
                <slot name="header"><span part="title" class="title">${this.heading}</span></slot>
                <span part="actions" class="actions"><slot name="actions"></slot></span>
                ${
                  this.closable
                    ? html`<button
                        part="close"
                        class="close"
                        type="button"
                        aria-label=${msg('Close', { id: 'window.close' })}
                        @click=${this.handleClose}
                      >
                        ×
                      </button>`
                    : nothing
                }
              </header>`
        }
        <div part="body" class="body"><slot></slot></div>
        ${this.resizable ? this.renderResizeHandles() : nothing}
      </div>
    `;
  }

  private renderResizeHandles() {
    const directions: WindowResizeDirection[] = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];
    return directions.map(
      (direction) =>
        html`<div
          part="resize-${direction}"
          class="resize resize-${direction}"
          aria-hidden="true"
          @pointerdown=${(event: PointerEvent) => this.handleResizePointerDown(event, direction)}
        ></div>`,
    );
  }
}

defineElement('lm-window', LmWindow);

declare global {
  interface HTMLElementTagNameMap {
    'lm-window': LmWindow;
  }
}
