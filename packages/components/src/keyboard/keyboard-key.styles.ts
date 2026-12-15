import { css } from 'lit';

export const keyboardKeyStyles = css`
  :host {
    display: inline-flex;
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
  }

  .key {
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-inline-size: var(--lm-keyboard-key-size, 2.5rem);
    min-block-size: var(--lm-keyboard-key-size, 2.5rem);
    padding: var(--lm-space-1, 0.25rem) var(--lm-space-2, 0.5rem);
    border: 1px solid var(--lm-color-border, #dfe3ea);
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: var(--lm-color-surface-raised, #ffffff);
    color: var(--lm-color-text, #16181d);
    font: inherit;
    font-size: var(--lm-text-sm-size, 0.8125rem);
    cursor: pointer;
    user-select: none;
    touch-action: manipulation;
  }

  .key:hover:not(:disabled) {
    background: var(--lm-color-surface-sunken, #eceff4);
  }

  .key:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 2px;
  }

  .key:active:not(:disabled),
  :host([pressed]) .key {
    border-color: var(--lm-color-accent, #4666e0);
    background: var(--lm-color-accent-soft, #e7ecff);
    color: var(--lm-color-accent-text, #2a3f9e);
  }

  .key:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  .label {
    white-space: nowrap;
  }

  @media (forced-colors: active) {
    .key {
      border: 1px solid ButtonText;
    }

    .key:focus-visible {
      outline: 2px solid Highlight;
    }

    .key:active:not(:disabled),
    :host([pressed]) .key {
      border-color: Highlight;
      background: Highlight;
      color: HighlightText;
    }

    .key:disabled {
      color: GrayText;
    }
  }
`;
