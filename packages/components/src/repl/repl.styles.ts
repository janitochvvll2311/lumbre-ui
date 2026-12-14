import { css } from 'lit';

export const replStyles = css`
  :host {
    display: block;
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
  }

  .base {
    display: flex;
    flex-direction: column;
    gap: var(--lm-space-3, 0.75rem);
  }

  .toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: var(--lm-space-2, 0.5rem);
  }

  .action {
    appearance: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-block-size: 2.25rem;
    padding-inline: var(--lm-space-3, 0.75rem);
    border: 1px solid var(--lm-color-border, #dfe3ea);
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: var(--lm-color-surface, #ffffff);
    color: var(--lm-color-text, #16181d);
    font: inherit;
    font-size: var(--lm-text-sm-size, 0.8125rem);
    font-weight: var(--lm-font-weight-medium, 500);
    cursor: pointer;
  }

  .action:hover:not(:disabled) {
    background: var(--lm-color-surface-sunken, #eceff4);
  }

  .action:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 2px;
  }

  .action:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }

  [part='run'] {
    border-color: var(--lm-color-accent, #4666e0);
    background: var(--lm-color-accent, #4666e0);
    color: var(--lm-color-on-accent, #ffffff);
  }

  [part='run']:hover:not(:disabled) {
    background: var(--lm-color-accent-text, #2a3f9e);
  }
`;
