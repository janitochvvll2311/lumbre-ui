import { css } from 'lit';

export const svgEditorStyles = css`
  :host {
    container-type: inline-size;
  }

  .workspace {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(12rem, 0.85fr);
    min-block-size: 18rem;
    block-size: 100%;
  }

  .editor-pane {
    display: flex;
    min-inline-size: 0;
    min-block-size: 0;
    border-inline-end: 1px solid var(--lm-editor-border, #dfe3ea);
  }

  .editor-pane lm-code-editor {
    display: block;
    flex: 1;
    min-inline-size: 0;
    min-block-size: 0;
    block-size: 100%;
  }

  .editor-pane lm-code-editor::part(base) {
    border: 0;
    border-radius: 0;
  }

  .preview-pane {
    display: flex;
    min-inline-size: 0;
    min-block-size: 0;
    padding: var(--lm-space-3, 0.75rem);
    overflow: auto;
    background: var(--lm-color-surface-sunken, #f6f7f9);
  }

  .preview-pane lm-image-preview {
    inline-size: 100%;
  }

  .preview-pane lm-image-preview::part(frame) {
    min-block-size: 10rem;
  }

  @container (max-width: 36rem) {
    .workspace {
      grid-template-columns: 1fr;
    }

    .editor-pane {
      border-inline-end: 0;
      border-block-end: 1px solid var(--lm-editor-border, #dfe3ea);
    }
  }

  @media (forced-colors: active) {
    .editor-pane,
    .preview-pane {
      border-color: CanvasText;
    }
  }
`;
