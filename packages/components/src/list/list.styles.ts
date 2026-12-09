import { css } from 'lit';

export const listStyles = css`
  :host {
    display: block;
    min-inline-size: 0;
  }

  .base {
    display: flex;
    flex-direction: column;
    gap: 1px;
    padding: var(--lm-space-1, 0.25rem);
    border: 1px solid var(--lm-color-border, #dfe3ea);
    border-radius: var(--lm-radius-md, 0.625rem);
    background: var(--lm-color-surface-raised, #ffffff);
    overflow: auto;
  }

  ::slotted(lm-option) {
    margin: 0;
  }
`;
