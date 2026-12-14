import { css } from 'lit';

export const mapStyles = css`
  :host {
    display: block;
    container-type: inline-size;
    color: var(--lm-map-fg, var(--lm-color-text, #16181d));
    font-family: var(--lm-map-font, var(--lm-font-sans, system-ui, sans-serif));
    font-size: var(--lm-text-xs-size, 0.75rem);
    line-height: var(--lm-text-xs-line, 1rem);
    --lm-map-height: clamp(14rem, 55vh, 26rem);
    --lm-map-bg: var(--lm-color-surface-sunken, #eceff4);
    --lm-map-border: var(--lm-color-border, #dfe3ea);
    --lm-map-accent: var(--lm-color-accent, #4666e0);
  }

  .base {
    position: relative;
    overflow: hidden;
    inline-size: 100%;
    min-block-size: var(--lm-map-height, clamp(14rem, 55vh, 26rem));
    overscroll-behavior: contain;
    border: 1px solid var(--lm-map-border, #dfe3ea);
    border-radius: var(--lm-map-radius, var(--lm-radius-md, 0.5rem));
    background: var(--lm-map-bg, #eceff4);
  }

  .canvas {
    position: absolute;
    inset: 0;
    touch-action: none;
  }

  .canvas .maplibregl-map {
    position: absolute;
    inset: 0;
  }

  .controls {
    position: absolute;
    z-index: 1;
    inset-block-start: var(--lm-space-2, 0.5rem);
    inset-inline-end: var(--lm-space-2, 0.5rem);
    display: grid;
    gap: var(--lm-space-1, 0.25rem);
  }

  .control {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 2.75rem;
    block-size: 2.75rem;
    touch-action: manipulation;
    padding: 0;
    border: 1px solid var(--lm-map-border, #dfe3ea);
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: var(--lm-color-surface-raised, #fff);
    color: var(--lm-color-text, #16181d);
    font: inherit;
    font-size: 1.25rem;
    line-height: 1;
    cursor: pointer;
  }

  .control:hover {
    background: var(--lm-color-surface-sunken, #eceff4);
  }

  .control:focus-visible {
    outline: 2px solid var(--lm-map-accent, #4666e0);
    outline-offset: 1px;
  }

  .attribution {
    position: absolute;
    z-index: 1;
    inset-block-end: var(--lm-space-1, 0.25rem);
    inset-inline-start: var(--lm-space-2, 0.5rem);
    margin: 0;
    padding: 0 var(--lm-space-1, 0.25rem);
    border-radius: var(--lm-radius-xs, 0.25rem);
    background: color-mix(in srgb, var(--lm-color-surface-raised, #fff) 85%, transparent);
    color: var(--lm-color-text-muted, #5b6472);
    font-size: var(--lm-text-xs-size, 0.75rem);
  }

  .message {
    position: absolute;
    z-index: 1;
    inset-block-start: 50%;
    inset-inline: var(--lm-space-4, 1rem);
    margin: 0;
    padding: var(--lm-space-3, 0.75rem);
    border: 1px solid var(--lm-map-border, #dfe3ea);
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: var(--lm-color-surface-raised, #fff);
    color: var(--lm-color-text-muted, #5b6472);
    text-align: center;
    transform: translateY(-50%);
  }

  .message[role='alert'] {
    color: var(--lm-color-danger-text, #b42318);
  }

  .marker-list {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }

  :host([loading]) .base {
    opacity: 0.75;
  }

  @container (max-width: 28rem) {
    .attribution {
      max-inline-size: calc(100% - 5rem);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  @media (forced-colors: active) {
    .base,
    .control,
    .message {
      border-color: CanvasText;
    }

    .control:focus-visible {
      outline-color: Highlight;
    }
  }
`;
