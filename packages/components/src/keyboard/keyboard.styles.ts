import { css } from 'lit';

export const keyboardStyles = css`
  :host {
    display: block;
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
  }

  .base {
    display: flex;
    flex-wrap: wrap;
    gap: var(--lm-space-1, 0.25rem);
    padding: var(--lm-space-2, 0.5rem);
    border: 1px solid var(--lm-color-border, #dfe3ea);
    border-radius: var(--lm-radius-md, 0.625rem);
    background: var(--lm-color-surface-sunken, #eceff4);
  }

  @media (forced-colors: active) {
    .base {
      border-color: ButtonText;
    }
  }
`;
