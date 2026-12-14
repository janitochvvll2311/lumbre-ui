import { css } from 'lit';

export const imageEditorStyles = css`
  :host {
    container-type: inline-size;
    --lm-image-bg: var(--lm-color-surface-sunken, #f6f7f9);
    --lm-image-fg: var(--lm-color-text, #16181d);
  }

  .workspace {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(12rem, 16rem);
    min-block-size: 18rem;
    block-size: 100%;
  }

  .stage-wrap {
    display: flex;
    flex-direction: column;
    min-inline-size: 0;
    background: var(--lm-image-bg, #f6f7f9);
  }

  .tools {
    display: flex;
    flex-wrap: wrap;
    gap: var(--lm-space-1, 0.25rem);
    padding: var(--lm-space-2, 0.5rem);
    border-block-end: 1px solid var(--lm-editor-border, #dfe3ea);
  }

  .tool {
    min-block-size: 2.75rem;
    touch-action: manipulation;
    padding: 0 var(--lm-space-2, 0.5rem);
    border: 1px solid var(--lm-editor-border, #dfe3ea);
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: var(--lm-color-surface-raised, #fff);
    color: var(--lm-image-fg, var(--lm-editor-fg, #16181d));
    font: inherit;
    cursor: pointer;
  }

  .tool:focus-visible,
  .field input:focus-visible,
  .field select:focus-visible,
  .stage:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 1px;
  }

  .stage {
    display: grid;
    place-items: center;
    flex: 1;
    min-block-size: 14rem;
    padding: var(--lm-space-3, 0.75rem);
    overflow: hidden;
  }

  .image {
    display: block;
    max-inline-size: 100%;
    max-block-size: 26rem;
    object-fit: contain;
    transition: transform 120ms var(--lm-easing, ease);
  }

  .empty {
    margin: 0;
    color: var(--lm-color-text-muted, #5b6472);
    font-size: var(--lm-text-xs-size, 0.75rem);
  }

  .panel {
    display: flex;
    overscroll-behavior: contain;
    flex-direction: column;
    gap: var(--lm-space-3, 0.75rem);
    padding: var(--lm-space-3, 0.75rem);
    overflow: auto;
    border-inline-start: 1px solid var(--lm-editor-border, #dfe3ea);
    background: var(--lm-color-surface-raised, #fff);
    color: var(--lm-image-fg, var(--lm-editor-fg, #16181d));
  }

  .field {
    display: grid;
    gap: var(--lm-space-1, 0.25rem);
    color: var(--lm-color-text-muted, #5b6472);
    font-size: var(--lm-text-xs-size, 0.75rem);
  }

  .field select {
    min-block-size: 2.75rem;
    padding: 0 var(--lm-space-2, 0.5rem);
    border: 1px solid var(--lm-editor-border, #dfe3ea);
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: var(--lm-color-surface-raised, #fff);
    color: var(--lm-image-fg, var(--lm-editor-fg, #16181d));
    font: inherit;
  }

  .field-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--lm-space-2, 0.5rem);
  }

  .field output {
    min-inline-size: 2.5rem;
    text-align: end;
    font-variant-numeric: tabular-nums;
  }

  .field input[type='range'] {
    inline-size: 100%;
    min-block-size: 2rem;
    accent-color: var(--lm-color-accent, #4666e0);
  }

  .panel-title {
    margin: 0;
    color: inherit;
    font-size: var(--lm-text-xs-size, 0.75rem);
    font-weight: var(--lm-weight-medium, 500);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  @container (max-width: 36rem) {
    .workspace {
      grid-template-columns: 1fr;
    }

    .stage {
      min-block-size: 10rem;
    }

    .panel {
      border-inline-start: 0;
      border-block-start: 1px solid var(--lm-editor-border, #dfe3ea);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .image {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    .tool,
    .field select,
    .panel {
      border-color: CanvasText;
    }
  }
`;
