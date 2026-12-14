import { css } from 'lit';

export const imagePreviewStyles = css`
  :host {
    display: block;
    container-type: inline-size;
    color: var(--lm-color-text, #16181d);
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-text-xs-size, 0.75rem);
    line-height: var(--lm-text-xs-line, 1rem);
    --lm-image-preview-bg: var(--lm-color-surface-sunken, #f6f7f9);
    --lm-image-preview-checker-a: #e5e7eb;
    --lm-image-preview-checker-b: #ffffff;
    --lm-image-preview-border: var(--lm-color-border, #dfe3ea);
    --lm-image-preview-radius: var(--lm-radius-md, 0.5rem);
  }

  .base {
    display: grid;
    gap: var(--lm-space-2, 0.5rem);
    margin: 0;
    min-inline-size: 0;
  }

  .frame {
    display: grid;
    place-items: center;
    min-inline-size: 0;
    min-block-size: 8rem;
    padding: var(--lm-space-3, 0.75rem);
    overflow: auto;
    border: 1px solid var(--lm-image-preview-border, #dfe3ea);
    border-radius: var(--lm-image-preview-radius, 0.5rem);
    background: var(--lm-image-preview-bg, #f6f7f9);
  }

  .frame.checkerboard {
    background-color: var(--lm-image-preview-checker-b, #fff);
    background-image:
      linear-gradient(45deg, var(--lm-image-preview-checker-a, #e5e7eb) 25%, transparent 25%),
      linear-gradient(-45deg, var(--lm-image-preview-checker-a, #e5e7eb) 25%, transparent 25%),
      linear-gradient(45deg, transparent 75%, var(--lm-image-preview-checker-a, #e5e7eb) 75%),
      linear-gradient(-45deg, transparent 75%, var(--lm-image-preview-checker-a, #e5e7eb) 75%);
    background-position:
      0 0,
      0 0.5rem,
      0.5rem -0.5rem,
      -0.5rem 0;
    background-size: 1rem 1rem;
  }

  .image {
    display: block;
    max-inline-size: 100%;
    max-block-size: 24rem;
    object-fit: contain;
  }

  .empty {
    margin: 0;
    color: var(--lm-color-text-muted, #5b6472);
    text-align: center;
  }

  .empty[role='alert'] {
    color: var(--lm-color-danger-text, #b42318);
  }

  .metadata {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: var(--lm-space-1, 0.25rem) var(--lm-space-3, 0.75rem);
    margin: 0;
  }

  .metadata-row {
    display: contents;
  }

  .metadata dt {
    color: var(--lm-color-text-muted, #5b6472);
  }

  .metadata dd {
    margin: 0;
    overflow-wrap: anywhere;
    font-variant-numeric: tabular-nums;
  }

  @container (max-width: 20rem) {
    .metadata {
      grid-template-columns: 1fr;
      gap: 0;
    }

    .metadata dd {
      margin-block-end: var(--lm-space-1, 0.25rem);
    }
  }

  @media (forced-colors: active) {
    .frame {
      border-color: CanvasText;
      background: Canvas;
    }
  }
`;
