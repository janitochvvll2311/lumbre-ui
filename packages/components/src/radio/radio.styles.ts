import { css } from 'lit';

export const radioStyles = css`
  :host {
    display: block;

    --lm-radio-size: 1.125rem;
    --lm-radio-gap: var(--lm-space-2, 0.5rem);
    --lm-radio-font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    --lm-radio-font-size: var(--lm-text-base-size, 0.875rem);
    --lm-radio-line-height: var(--lm-text-base-line, 1.25rem);
    --lm-radio-duration: var(--lm-duration-fast, 120ms);
    --lm-radio-easing: var(--lm-easing, cubic-bezier(0.2, 0, 0, 1));

    --lm-radio-fg: var(--lm-color-text, #16181d);
    --lm-radio-bg: var(--lm-color-surface-raised, #ffffff);
    --lm-radio-border: var(--lm-color-text-muted, #5b6472);
    --lm-radio-accent: var(--lm-color-accent, #4666e0);
  }

  :host([size='sm']) {
    --lm-radio-size: 1rem;
    --lm-radio-font-size: var(--lm-text-sm-size, 0.8125rem);
    --lm-radio-line-height: var(--lm-text-sm-line, 1.125rem);
  }

  :host([size='lg']) {
    --lm-radio-size: 1.375rem;
    --lm-radio-gap: var(--lm-space-3, 0.75rem);
    --lm-radio-font-size: var(--lm-text-md-size, 1rem);
    --lm-radio-line-height: var(--lm-text-md-line, 1.5rem);
  }

  .control {
    display: flex;
    align-items: center;
    gap: var(--lm-radio-gap);
    min-block-size: var(--lm-touch-target, 0);
  }

  .radio {
    box-sizing: border-box;
    display: grid;
    flex: none;
    place-content: center;
    width: var(--lm-radio-size);
    height: var(--lm-radio-size);
    margin: 0;
    border: 1px solid var(--lm-radio-border);
    border-radius: 50%;
    background: var(--lm-radio-bg);
    cursor: pointer;
    appearance: none;
    transition:
      background-color var(--lm-radio-duration) var(--lm-radio-easing),
      border-color var(--lm-radio-duration) var(--lm-radio-easing);
  }

  .radio:hover:not(:disabled) {
    border-color: var(--lm-radio-accent);
  }

  .radio:checked {
    border-color: var(--lm-radio-accent);
  }

  .radio:checked::after {
    content: '';
    width: 50%;
    height: 50%;
    border-radius: 50%;
    background: var(--lm-radio-accent);
  }

  .radio:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 2px;
  }

  .radio:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }

  .label {
    color: var(--lm-radio-fg);
    font-family: var(--lm-radio-font-family);
    font-size: var(--lm-radio-font-size);
    line-height: var(--lm-radio-line-height);
    cursor: pointer;
  }

  .control.disabled .label {
    cursor: not-allowed;
    opacity: 0.55;
  }

  @media (prefers-reduced-motion: reduce) {
    .radio {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    .radio {
      border: 1px solid ButtonText;
    }

    .radio:checked {
      border-color: Highlight;
    }

    .radio:checked::after {
      background: Highlight;
    }

    .radio:focus-visible {
      outline: 2px solid Highlight;
    }
  }
`;
