import { css } from 'lit';

export const windowStyles = css`
  :host {
    --lm-window-bg: var(--lm-color-surface-raised, #ffffff);
    --lm-window-fg: var(--lm-color-text, #16181d);
    --lm-window-border: var(--lm-color-border, #dfe3ea);
    --lm-window-radius: var(--lm-radius-md, 0.625rem);
    --lm-window-shadow: var(--lm-shadow-lg, 0 18px 48px rgb(16 24 40 / 0.18));
    --lm-window-header-height: 2.5rem;
    --lm-window-header-bg: var(--lm-color-surface-sunken, #eceff4);
    --lm-window-z: 80;
    --lm-window-resize: 0.5rem;
    --lm-window-margin: 0.5rem;
    --lm-window-min-inline: 15rem;
    --lm-window-min-block: 10rem;
  }

  .window {
    position: fixed;
    z-index: var(--lm-window-z);
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    min-inline-size: var(--lm-window-min-inline);
    min-block-size: var(--lm-window-min-block);
    overflow: hidden;
    border: 1px solid var(--lm-window-border);
    border-radius: var(--lm-window-radius);
    background: var(--lm-window-bg);
    box-shadow: var(--lm-window-shadow);
    color: var(--lm-window-fg);
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-text-base-size, 0.875rem);
    line-height: var(--lm-text-base-line, 1.25rem);
  }

  .header {
    display: flex;
    flex: none;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
    min-block-size: var(--lm-window-header-height);
    padding-inline: var(--lm-space-3, 0.75rem);
    border-block-end: 1px solid var(--lm-window-border);
    background: var(--lm-window-header-bg);
    cursor: move;
    user-select: none;
  }

  .header:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: -2px;
  }

  .title {
    flex: 1;
    min-inline-size: 0;
    overflow: hidden;
    font-weight: var(--lm-weight-medium, 500);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .actions {
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: var(--lm-space-1, 0.25rem);
  }

  .control,
  .close {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    inline-size: 1.5rem;
    block-size: 1.5rem;
    padding: 0;
    border: 0;
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: transparent;
    color: inherit;
    font: inherit;
    line-height: 1;
    cursor: pointer;
  }

  .control:hover {
    background: var(--lm-color-surface, #ffffff);
  }

  .close:hover {
    background: color-mix(in srgb, var(--lm-color-danger) 12%, transparent);
    color: var(--lm-color-danger-text);
  }

  .control:focus-visible,
  .close:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 1px;
  }

  .body {
    flex: 1;
    min-block-size: 0;

    --lm-scrollbar-size: 0.5rem;
    --lm-scrollbar-track: transparent;
    --lm-scrollbar-thumb: var(--lm-color-border-strong, #c9cfda);
    --lm-scrollbar-thumb-hover: var(--lm-color-text-muted, #5b6472);
  }

  .body::part(viewport) {
    padding: var(--lm-space-3, 0.75rem);
  }

  .drag-region {
    position: absolute;
    inset-block-start: 0;
    inset-inline: 0;
    block-size: var(--lm-window-resize);
    cursor: move;
    touch-action: none;
  }

  .resize {
    position: absolute;
    z-index: 1;
    touch-action: none;
  }

  .resize-n,
  .resize-s {
    inset-inline: var(--lm-window-resize);
    block-size: var(--lm-window-resize);
    cursor: ns-resize;
  }

  .resize-n {
    inset-block-start: calc(var(--lm-window-resize) * -0.5);
  }

  .resize-s {
    inset-block-end: calc(var(--lm-window-resize) * -0.5);
  }

  .resize-e,
  .resize-w {
    inset-block: var(--lm-window-resize);
    inline-size: var(--lm-window-resize);
    cursor: ew-resize;
  }

  .resize-e {
    inset-inline-end: calc(var(--lm-window-resize) * -0.5);
  }

  .resize-w {
    inset-inline-start: calc(var(--lm-window-resize) * -0.5);
  }

  .resize-ne,
  .resize-nw,
  .resize-se,
  .resize-sw {
    inline-size: calc(var(--lm-window-resize) * 1.5);
    block-size: calc(var(--lm-window-resize) * 1.5);
  }

  .resize-ne {
    inset-block-start: calc(var(--lm-window-resize) * -0.75);
    inset-inline-end: calc(var(--lm-window-resize) * -0.75);
    cursor: nesw-resize;
  }

  .resize-nw {
    inset-block-start: calc(var(--lm-window-resize) * -0.75);
    inset-inline-start: calc(var(--lm-window-resize) * -0.75);
    cursor: nwse-resize;
  }

  .resize-se {
    inset-block-end: calc(var(--lm-window-resize) * -0.75);
    inset-inline-end: calc(var(--lm-window-resize) * -0.75);
    cursor: nwse-resize;
  }

  .resize-sw {
    inset-block-end: calc(var(--lm-window-resize) * -0.75);
    inset-inline-start: calc(var(--lm-window-resize) * -0.75);
    cursor: nesw-resize;
  }

  :host([data-dragging]) .header {
    cursor: grabbing;
  }

  :host([data-maximized]) .window {
    min-inline-size: 0;
    min-block-size: 0;
    border-radius: 0;
    border: 0;
  }

  :host([data-maximized]) .header {
    cursor: default;
  }

  :host([data-maximized]) .resize,
  :host([data-minimized]) .resize {
    display: none;
  }

  :host([data-minimized]) .window {
    min-block-size: 0;
    box-shadow: var(--lm-shadow-md, 0 8px 24px rgb(16 24 40 / 0.16));
  }

  :host([data-minimized]) .header {
    cursor: default;
    border-block-end: 0;
  }

  :host([data-minimized]) .body {
    display: none;
  }

  @media (forced-colors: active) {
    .window {
      border-color: CanvasText;
    }

    .header {
      border-block-end-color: CanvasText;
    }

    .header:focus-visible,
    .control:focus-visible,
    .close:focus-visible {
      outline-color: Highlight;
    }

    .control,
    .close {
      color: CanvasText;
    }
  }
`;
