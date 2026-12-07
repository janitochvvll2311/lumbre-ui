import { css } from 'lit';

export const dialogStyles = css`
  :host {
    --lm-dialog-max-inline: 32rem;
    --lm-dialog-max-block: 85dvh;

    --lm-modal-max-inline: var(--lm-dialog-max-inline);
    --lm-modal-max-block: var(--lm-dialog-max-block);
  }

  .dialog {
    inline-size: min(calc(100% - 2rem), var(--lm-dialog-max-inline));
  }

  :host([data-layout='task']) {
    --lm-dialog-max-inline: 48rem;
  }

  :host([data-layout='fullscreen']) .dialog {
    inset: 0;
    margin: 0;
    inline-size: 100%;
    block-size: 100dvh;
    max-inline-size: none;
    max-block-size: none;
    border: 0;
    border-radius: 0;
  }
`;
