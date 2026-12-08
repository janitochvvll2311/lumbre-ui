import { css } from 'lit';

export const popoverStyles = css`
  :host {
    --lm-popover-padding: var(--lm-space-4, 1rem);
    --lm-popover-min-inline: 12rem;
    --lm-popover-max-inline: 24rem;

    --lm-floating-z: 50;
  }

  .dialog {
    box-sizing: border-box;
    padding: var(--lm-popover-padding);
    min-inline-size: var(--lm-popover-min-inline);
    max-inline-size: var(--lm-popover-max-inline);
    outline: none;
  }
`;
