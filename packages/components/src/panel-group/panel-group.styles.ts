import { css } from 'lit';

export const panelGroupStyles = css`
  :host {
    display: flex;
    position: relative;
    min-inline-size: 0;
    min-block-size: 0;
    overflow: hidden;
    color: var(--lm-color-text, #16181d);
  }

  .base {
    display: flex;
    flex: 1;
    min-inline-size: 0;
    min-block-size: 0;
    overflow: hidden;
  }

  :host([orientation='vertical']) .base {
    flex-direction: column;
  }

  ::slotted(lm-panel-zone),
  ::slotted(lm-panel-group) {
    min-inline-size: 0;
    min-block-size: 0;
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
    inline-size: 0.5rem;
    cursor: col-resize;
  }

  :host([resize-handle='vertical']) .resize-handle {
    display: block;
    inset-inline: 0;
    inset-block-end: 0;
    block-size: 0.5rem;
    cursor: row-resize;
  }

  .resize-handle::after {
    position: absolute;
    background: var(--lm-panel-zone-border, var(--lm-color-border, #dfe3ea));
    content: '';
  }

  :host([resize-handle='horizontal']) .resize-handle::after {
    inset-block: 0;
    inset-inline-start: calc(50% - 0.5px);
    inline-size: 1px;
  }

  :host([resize-handle='vertical']) .resize-handle::after {
    inset-inline: 0;
    inset-block-start: calc(50% - 0.5px);
    block-size: 1px;
  }

  .resize-handle:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: -2px;
  }

  .drag-ghost {
    position: fixed;
    z-index: 1000;
    inset-block-start: 0;
    inset-inline-start: 0;
    max-inline-size: 18rem;
    padding: var(--lm-space-2, 0.5rem) var(--lm-space-3, 0.75rem);
    border: 1px solid var(--lm-color-border-strong, #c9cfda);
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: var(--lm-color-surface-raised, #ffffff);
    box-shadow: var(--lm-shadow-md, 0 8px 24px rgb(16 24 40 / 0.16));
    color: var(--lm-color-text, #16181d);
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-text-base-size, 0.875rem);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    pointer-events: none;
    transform: translate3d(
      calc(var(--lm-drag-x, 0px) + 0.75rem),
      calc(var(--lm-drag-y, 0px) + 0.75rem),
      0
    );
  }

  .drag-ghost[hidden] {
    display: none;
  }

  @media (prefers-reduced-motion: no-preference) {
    .drag-ghost {
      animation: lm-panel-ghost-in var(--lm-duration-fast, 120ms) var(--lm-easing, ease);
    }
  }

  @keyframes lm-panel-ghost-in {
    from {
      opacity: 0;
      transform: translate3d(
          calc(var(--lm-drag-x, 0px) + 0.75rem),
          calc(var(--lm-drag-y, 0px) + 0.75rem),
          0
        )
        scale(0.96);
    }
  }

  @media (forced-colors: active) {
    .resize-handle::after {
      background: CanvasText;
    }
  }
`;
