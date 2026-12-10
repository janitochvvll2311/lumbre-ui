import { css } from 'lit';

/**
 * Divider styles shared by panel groups and panel zones.
 *
 * The handle is the hit area assigned by the parent group. Its line is the
 * visible divider and the grip appears on hover, keyboard focus or while a
 * resize gesture is active.
 */
export const panelResizeStyles = css`
  :host {
    --lm-panel-divider-size: 0.75rem;
    --lm-panel-divider-width: 3px;
  }

  .resize-handle {
    display: none;
    position: absolute;
    z-index: 3;
    touch-action: none;
  }

  :host([resize-handle='horizontal']) .resize-handle {
    display: block;
    inset-block: 0;
    inset-inline-end: 0;
    inline-size: var(--lm-panel-divider-size);
    cursor: col-resize;
  }

  :host([resize-handle='vertical']) .resize-handle {
    display: block;
    inset-inline: 0;
    inset-block-end: 0;
    block-size: var(--lm-panel-divider-size);
    cursor: row-resize;
  }

  .resize-handle::after {
    position: absolute;
    background: var(--lm-panel-zone-border, var(--lm-color-border, #dfe3ea));
    content: '';
  }

  :host([resize-handle='horizontal']) .resize-handle::after {
    inset-block: 0;
    inset-inline-start: calc(50% - var(--lm-panel-divider-width) / 2);
    inline-size: var(--lm-panel-divider-width);
  }

  :host([resize-handle='vertical']) .resize-handle::after {
    inset-inline: 0;
    inset-block-start: calc(50% - var(--lm-panel-divider-width) / 2);
    block-size: var(--lm-panel-divider-width);
  }

  .resize-grip {
    display: none;
    position: absolute;
    z-index: 1;
    inset-block-start: 50%;
    inset-inline-start: 50%;
    inline-size: 0.625rem;
    block-size: 1.75rem;
    transform: translate(-50%, -50%);
    border: 1px solid var(--lm-color-border-strong, #c9cfda);
    border-radius: var(--lm-radius-full, 999px);
    background: var(--lm-color-surface-raised, #ffffff);
    box-shadow: 0 1px 3px rgb(16 24 40 / 0.18);
    pointer-events: none;
  }

  :host([resize-handle='vertical']) .resize-grip {
    inline-size: 1.75rem;
    block-size: 0.625rem;
  }

  .resize-grip::before,
  .resize-grip::after {
    position: absolute;
    border-radius: var(--lm-radius-full, 999px);
    background: var(--lm-color-text-muted, #5b6472);
    content: '';
  }

  :host([resize-handle='horizontal']) .resize-grip::before,
  :host([resize-handle='horizontal']) .resize-grip::after {
    inset-inline: 1px;
    block-size: 1px;
  }

  :host([resize-handle='horizontal']) .resize-grip::before {
    inset-block-start: 35%;
  }

  :host([resize-handle='horizontal']) .resize-grip::after {
    inset-block-end: 35%;
  }

  :host([resize-handle='vertical']) .resize-grip::before,
  :host([resize-handle='vertical']) .resize-grip::after {
    inset-block: 1px;
    inline-size: 1px;
  }

  :host([resize-handle='vertical']) .resize-grip::before {
    inset-inline-start: 35%;
  }

  :host([resize-handle='vertical']) .resize-grip::after {
    inset-inline-end: 35%;
  }

  .resize-handle:hover .resize-grip,
  .resize-handle:focus-visible .resize-grip,
  :host([data-resizing]) .resize-handle .resize-grip {
    display: block;
  }

  .resize-handle:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: -2px;
  }

  @media (forced-colors: active) {
    :host([data-resizing]) .resize-handle .resize-grip,
    .resize-handle:hover .resize-grip {
      border-color: CanvasText;
      background: Canvas;
    }

    .resize-grip::before,
    .resize-grip::after {
      background: CanvasText;
    }

    .resize-handle::after {
      background: CanvasText;
    }
  }
`;
