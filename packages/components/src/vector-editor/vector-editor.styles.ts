import { css } from 'lit';

export const vectorEditorStyles = css`
  :host {
    container-type: inline-size;
    --lm-vector-bg: var(--lm-color-surface-sunken, #f6f7f9);
    --lm-vector-grid: var(--lm-color-border, #dfe3ea);
    --lm-vector-fill: var(--lm-color-accent, #4666e0);
    --lm-vector-stroke: var(--lm-color-text, #16181d);
    --lm-vector-selection: var(--lm-color-accent, #4666e0);
  }

  .workspace {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(13rem, 17rem);
    min-block-size: 16rem;
    block-size: 100%;
  }

  .stage-wrap {
    display: flex;
    flex-direction: column;
    min-inline-size: 0;
    background: var(--lm-vector-bg, #f6f7f9);
  }

  .tools {
    display: flex;
    flex-wrap: wrap;
    gap: var(--lm-space-1, 0.25rem);
    padding: var(--lm-space-1, 0.25rem);
    border-block-end: 1px solid var(--lm-color-border, #dfe3ea);
  }

  .tool {
    min-block-size: 2rem;
    padding: 0 var(--lm-space-2, 0.5rem);
    border: 1px solid var(--lm-color-border, #dfe3ea);
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: var(--lm-color-surface-raised, #fff);
    color: var(--lm-color-text, #16181d);
    font: inherit;
    cursor: pointer;
  }

  .tool:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }

  .tool:focus-visible,
  .canvas:focus-visible,
  .object:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 1px;
  }

  .canvas {
    display: block;
    flex: 1;
    min-block-size: 0;
    padding: var(--lm-space-2, 0.5rem);
    touch-action: none;
    cursor: default;
  }

  .canvas svg {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    min-block-size: 11rem;
    max-block-size: 24rem;
    border: 1px solid var(--lm-color-border, #dfe3ea);
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: var(--lm-color-surface-raised, #fff);
  }

  .grid {
    fill: none;
    stroke: var(--lm-vector-grid, #dfe3ea);
    stroke-width: 1;
    vector-effect: non-scaling-stroke;
  }

  .shape {
    vector-effect: non-scaling-stroke;
    cursor: move;
  }

  .shape-default {
    fill: var(--lm-vector-fill, #4666e0);
    fill-opacity: 0.35;
    stroke: var(--lm-vector-stroke, #16181d);
    stroke-width: 1.5;
  }

  .selection {
    fill: none;
    stroke: var(--lm-vector-selection, #4666e0);
    stroke-width: 1.5;
    stroke-dasharray: 4 3;
    vector-effect: non-scaling-stroke;
    pointer-events: none;
  }

  .handle {
    fill: var(--lm-color-surface-raised, #fff);
    stroke: var(--lm-vector-selection, #4666e0);
    stroke-width: 1.5;
    vector-effect: non-scaling-stroke;
  }

  .handle-resize {
    cursor: nwse-resize;
  }

  .handle-rotate {
    cursor: grab;
  }

  .objects-panel {
    display: flex;
    flex-direction: column;
    gap: var(--lm-space-2, 0.5rem);
    min-inline-size: 0;
    padding: var(--lm-space-2, 0.5rem);
    overflow: auto;
    border-inline-start: 1px solid var(--lm-color-border, #dfe3ea);
    background: var(--lm-color-surface-raised, #fff);
  }

  .panel-title {
    margin: 0;
    color: var(--lm-color-text-muted, #5b6472);
    font-size: var(--lm-text-xs-size, 0.75rem);
    font-weight: var(--lm-weight-medium, 500);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  .objects {
    display: flex;
    flex-direction: column;
    gap: var(--lm-space-1, 0.25rem);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .object {
    display: flex;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
    min-block-size: 2rem;
    padding: 0 var(--lm-space-2, 0.5rem);
    border: 1px solid transparent;
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: start;
    cursor: pointer;
  }

  .object[aria-pressed='true'] {
    border-color: var(--lm-vector-selection, #4666e0);
    background: color-mix(in oklab, var(--lm-vector-selection, #4666e0) 12%, transparent);
  }

  .inspector {
    display: grid;
    gap: var(--lm-space-2, 0.5rem);
    padding-block-start: var(--lm-space-2, 0.5rem);
    border-block-start: 1px solid var(--lm-color-border, #dfe3ea);
  }

  .fields {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--lm-space-2, 0.5rem);
  }

  .field {
    display: grid;
    gap: var(--lm-space-1, 0.25rem);
    min-inline-size: 0;
    color: var(--lm-color-text-muted, #5b6472);
    font-size: var(--lm-text-xs-size, 0.75rem);
  }

  .field input,
  .field textarea {
    inline-size: 100%;
    min-inline-size: 0;
    min-block-size: 2rem;
    padding: 0 var(--lm-space-2, 0.5rem);
    border: 1px solid var(--lm-color-border, #dfe3ea);
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: var(--lm-color-surface-raised, #fff);
    color: var(--lm-color-text, #16181d);
    font: inherit;
  }

  .field textarea {
    padding: var(--lm-space-1, 0.25rem) var(--lm-space-2, 0.5rem);
    resize: vertical;
  }

  .field input:focus-visible,
  .field textarea:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 1px;
  }

  .file-input {
    display: none;
  }

  .draft-path {
    fill: none;
    stroke: var(--lm-vector-selection, #4666e0);
    stroke-width: 2;
    stroke-dasharray: 4 3;
    vector-effect: non-scaling-stroke;
    pointer-events: none;
  }

  .draft-point {
    fill: var(--lm-vector-selection, #4666e0);
    pointer-events: none;
  }

  .empty {
    padding: var(--lm-space-2, 0.5rem) 0;
    margin: 0;
    color: var(--lm-color-text-muted, #5b6472);
    font-size: var(--lm-text-xs-size, 0.75rem);
  }

  @container (max-width: 36rem) {
    .workspace {
      grid-template-columns: 1fr;
    }

    .objects-panel {
      border-inline-start: 0;
      border-block-start: 1px solid var(--lm-color-border, #dfe3ea);
    }
  }

  @media (forced-colors: active) {
    .shape,
    .selection,
    .handle,
    .tool {
      forced-color-adjust: none;
      stroke: CanvasText;
    }

    .selection,
    .tool,
    .field input,
    .field textarea,
    .objects-panel {
      border-color: CanvasText;
    }
  }
`;
