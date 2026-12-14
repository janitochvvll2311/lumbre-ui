import { css } from 'lit';

export const bitmapEditorStyles = css`
  :host {
    container-type: inline-size;
    --lm-bitmap-bg: var(--lm-color-surface-sunken, #f6f7f9);
    --lm-bitmap-border: var(--lm-color-border, #dfe3ea);
    --lm-bitmap-checker-a: #e5e7eb;
    --lm-bitmap-checker-b: #ffffff;
  }

  .workspace {
    display: flex;
    flex-direction: column;
    min-block-size: 18rem;
    block-size: 100%;
  }

  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
    padding: var(--lm-space-2, 0.5rem);
    border-block-end: 1px solid var(--lm-bitmap-border, #dfe3ea);
    background: var(--lm-color-surface-raised, #fff);
  }

  .group {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--lm-space-1, 0.25rem);
    padding-inline-end: var(--lm-space-2, 0.5rem);
    border-inline-end: 1px solid var(--lm-bitmap-border, #dfe3ea);
  }

  .group:last-child {
    border-inline-end: 0;
    padding-inline-end: 0;
  }

  .tool {
    min-block-size: 2.75rem;
    padding: 0 var(--lm-space-2, 0.5rem);
    border: 1px solid var(--lm-bitmap-border, #dfe3ea);
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: var(--lm-color-surface-raised, #fff);
    color: var(--lm-color-text, #16181d);
    font: inherit;
    cursor: pointer;
    touch-action: manipulation;
  }

  .tool[aria-pressed='true'] {
    border-color: var(--lm-color-accent, #4666e0);
    background: color-mix(in oklab, var(--lm-color-accent, #4666e0) 14%, transparent);
  }

  .tool:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }

  .tool:focus-visible,
  .field input:focus-visible,
  .canvas-wrap:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 1px;
  }

  .field {
    display: inline-flex;
    align-items: center;
    gap: var(--lm-space-1, 0.25rem);
    color: var(--lm-color-text-muted, #5b6472);
    font-size: var(--lm-text-xs-size, 0.75rem);
  }

  .field input[type='color'] {
    inline-size: 2.75rem;
    block-size: 2.75rem;
    padding: 0;
    border: 1px solid var(--lm-bitmap-border, #dfe3ea);
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: transparent;
    cursor: pointer;
  }

  .field input[type='range'] {
    inline-size: 5rem;
    min-block-size: 2rem;
    accent-color: var(--lm-color-accent, #4666e0);
  }

  .file-input {
    display: none;
  }

  .stage {
    display: grid;
    place-items: center;
    flex: 1;
    min-block-size: 12rem;
    padding: var(--lm-space-3, 0.75rem);
    overflow: auto;
    background: var(--lm-bitmap-bg, #f6f7f9);
    overscroll-behavior: contain;
  }

  .canvas-wrap {
    position: relative;
    display: grid;
    place-items: center;
    max-inline-size: 100%;
  }

  .canvas {
    display: block;
    max-inline-size: 100%;
    max-block-size: 28rem;
    border: 1px solid var(--lm-bitmap-border, #dfe3ea);
    border-radius: var(--lm-radius-sm, 0.375rem);
    background-color: var(--lm-bitmap-checker-b, #fff);
    background-image:
      linear-gradient(45deg, var(--lm-bitmap-checker-a, #e5e7eb) 25%, transparent 25%),
      linear-gradient(-45deg, var(--lm-bitmap-checker-a, #e5e7eb) 25%, transparent 25%),
      linear-gradient(45deg, transparent 75%, var(--lm-bitmap-checker-a, #e5e7eb) 75%),
      linear-gradient(-45deg, transparent 75%, var(--lm-bitmap-checker-a, #e5e7eb) 75%);
    background-position:
      0 0,
      0 0.5rem,
      0.5rem -0.5rem,
      -0.5rem 0;
    background-size: 1rem 1rem;
    cursor: crosshair;
    touch-action: none;
  }

  .canvas[hidden] {
    display: none;
  }

  .empty {
    margin: 0;
    color: var(--lm-color-text-muted, #5b6472);
    font-size: var(--lm-text-xs-size, 0.75rem);
    text-align: center;
  }

  .empty[role='alert'] {
    color: var(--lm-color-danger-text, #b42318);
  }

  @container (max-width: 32rem) {
    .toolbar {
      gap: var(--lm-space-1, 0.25rem);
    }

    .group {
      flex: 1 1 100%;
      border-inline-end: 0;
      padding-inline-end: 0;
    }

    .stage {
      min-block-size: 10rem;
    }
  }

  @media (forced-colors: active) {
    .toolbar,
    .tool,
    .canvas,
    .field input[type='color'] {
      border-color: CanvasText;
    }
  }
`;
