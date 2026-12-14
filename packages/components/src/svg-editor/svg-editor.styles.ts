import { css } from 'lit';

export const svgEditorStyles = css`
  :host {
    container-type: inline-size;
  }

  .workspace {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    min-block-size: 16rem;
    block-size: 100%;
  }

  .source-wrap {
    display: flex;
    min-inline-size: 0;
    border-inline-end: 1px solid var(--lm-editor-border, #dfe3ea);
  }

  .source {
    flex: 1;
    inline-size: 100%;
    min-block-size: 14rem;
    padding: var(--lm-editor-padding, 1rem);
    border: 0;
    outline: none;
    resize: none;
    background: var(--lm-editor-bg, #fff);
    color: var(--lm-editor-fg, #16181d);
    font-family: var(--lm-code-font, ui-monospace, SFMono-Regular, Menlo, monospace);
    font-size: var(--lm-code-font-size, 0.8125rem);
    line-height: var(--lm-code-line-height, 1.5);
    tab-size: 2;
  }

  .source:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: -2px;
  }

  .preview {
    display: grid;
    place-items: center;
    min-inline-size: 0;
    padding: var(--lm-space-3, 0.75rem);
    overflow: auto;
    background: var(--lm-color-surface-sunken, #f6f7f9);
  }

  .preview-image {
    display: block;
    max-inline-size: 100%;
    max-block-size: 20rem;
    object-fit: contain;
  }

  .preview-empty {
    margin: 0;
    color: var(--lm-color-text-muted, #5b6472);
    font-size: var(--lm-text-xs-size, 0.75rem);
  }

  @container (max-width: 36rem) {
    .workspace {
      grid-template-columns: 1fr;
    }

    .source-wrap {
      border-inline-end: 0;
      border-block-end: 1px solid var(--lm-editor-border, #dfe3ea);
    }
  }

  @media (forced-colors: active) {
    .source,
    .preview {
      border-color: CanvasText;
    }
  }
`;
