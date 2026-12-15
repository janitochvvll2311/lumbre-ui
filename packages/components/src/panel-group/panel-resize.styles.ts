import { css, unsafeCSS } from 'lit';

/**
 * The gap and color are inherited from the layout parent, so a consumer can set
 * `--lm-panel-divider-size` or `--lm-panel-divider-color` on `lm-panel-group`
 * and reach every zone. Declaring them on `:host` here would reset the
 * inherited value on each zone.
 */
const dividerSize = unsafeCSS('var(--lm-panel-divider-size, 0.375rem)');
const dividerColor = unsafeCSS(
  'var(--lm-panel-divider-color, var(--lm-panel-zone-border, var(--lm-color-border, #dfe3ea)))',
);

/**
 * Divider styles shared by panel groups and panel zones.
 *
 * The parent group reserves a real gap between children. The handle fills that
 * gap, so the divider never covers panel content or its scrollbar. The grip
 * appears on hover, keyboard focus or while a resize gesture is active.
 */
export const panelResizeStyles = css`
  :host([resize-handle]) {
    z-index: 2;
  }

  .resize-handle {
    display: none;
    position: absolute;
    z-index: 3;
    border-radius: 0;
    background: color-mix(in srgb, ${dividerColor} 35%, transparent);
    touch-action: none;
    transition:
      background-color var(--lm-duration-fast, 120ms) var(--lm-easing, ease),
      box-shadow var(--lm-duration-fast, 120ms) var(--lm-easing, ease);
  }

  :host([resize-handle='horizontal']) .resize-handle {
    display: block;
    inset-block: 0;
    inset-inline-end: 0;
    inline-size: ${dividerSize};
    cursor: col-resize;
  }

  :host([resize-handle='vertical']) .resize-handle {
    display: block;
    inset-inline: 0;
    inset-block-end: 0;
    block-size: ${dividerSize};
    cursor: row-resize;
  }

  .resize-grip {
    display: none;
    position: absolute;
    z-index: 1;
    inset-block-start: 50%;
    inset-inline-start: 50%;
    inline-size: ${dividerSize};
    block-size: 1.25rem;
    transform: translate(-50%, -50%);
    border: 1px solid ${dividerColor};
    border-radius: 0;
    background: var(--lm-color-surface-raised, #ffffff);
    box-shadow: 0 1px 3px rgb(16 24 40 / 0.16);
    color: var(--lm-color-text-muted, #5b6472);
    pointer-events: none;
  }

  :host([resize-handle='vertical']) .resize-grip {
    inline-size: 1.25rem;
    block-size: ${dividerSize};
  }

  .resize-grip::before {
    position: absolute;
    inset-block-start: 50%;
    inset-inline-start: 50%;
    inline-size: 2px;
    block-size: 2px;
    transform: translate(-50%, -50%);
    border-radius: var(--lm-radius-full, 999px);
    background: currentColor;
    box-shadow:
      0 -4px 0 currentColor,
      0 4px 0 currentColor;
    content: '';
  }

  :host([resize-handle='vertical']) .resize-grip::before {
    box-shadow:
      -4px 0 0 currentColor,
      4px 0 0 currentColor;
  }

  .resize-handle:hover .resize-grip,
  .resize-handle:focus-visible .resize-grip,
  :host([data-resizing]) .resize-handle .resize-grip {
    display: block;
  }

  .resize-handle:hover {
    transition-delay: 50ms;
    background: color-mix(in srgb, var(--lm-color-focus, #4666e0) 22%, transparent);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--lm-color-focus, #4666e0) 55%, transparent);
  }

  .resize-handle:focus-visible {
    transition-delay: 0ms;
    background: color-mix(in srgb, var(--lm-color-focus, #4666e0) 22%, transparent);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--lm-color-focus, #4666e0) 55%, transparent);
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: -2px;
  }

  .resize-handle:hover .resize-grip,
  .resize-handle:focus-visible .resize-grip {
    border-color: var(--lm-color-focus, #4666e0);
    color: var(--lm-color-focus, #4666e0);
  }

  @media (prefers-reduced-motion: reduce) {
    .resize-handle {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    :host([data-resizing]) .resize-handle .resize-grip,
    .resize-handle:hover .resize-grip,
    .resize-handle:focus-visible .resize-grip {
      border-color: CanvasText;
      background: Canvas;
    }

    .resize-handle:focus-visible {
      outline-color: Highlight;
    }

    .resize-grip::before {
      background: CanvasText;
    }
  }
`;
