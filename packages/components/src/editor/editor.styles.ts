import { css } from 'lit';

export const editorStyles = css`
  :host {
    --lm-editor-min-block: 10rem;
  }

  .surface {
    display: block;
    padding: var(--lm-editor-padding);
    overflow: auto;
  }

  slot[name='surface'] {
    display: block;
    min-block-size: 100%;
  }
`;
