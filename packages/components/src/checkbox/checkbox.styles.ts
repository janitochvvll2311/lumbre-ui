import { css } from 'lit';

export const checkboxStyles = css`
  :host {
    display: block;

    --lm-checkbox-size: 1.125rem;
    --lm-checkbox-gap: var(--lm-space-2, 0.5rem);
    --lm-checkbox-radius: var(--lm-radius-sm, 0.375rem);
    --lm-checkbox-font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    --lm-checkbox-font-size: var(--lm-text-base-size, 0.875rem);
    --lm-checkbox-line-height: var(--lm-text-base-line, 1.25rem);
    --lm-checkbox-duration: var(--lm-duration-fast, 120ms);
    --lm-checkbox-easing: var(--lm-easing, cubic-bezier(0.2, 0, 0, 1));
    --lm-field-label-weight: var(--lm-weight-regular, 400);
    --lm-field-inline-gap: var(--lm-checkbox-gap);

    --lm-checkbox-bg: var(--lm-color-surface-raised, #ffffff);
    --lm-checkbox-fg: var(--lm-color-text, #16181d);
    --lm-checkbox-border: var(--lm-color-text-muted, #5b6472);
    --lm-checkbox-accent: var(--lm-color-accent, #4666e0);
    --lm-checkbox-on-accent: var(--lm-color-on-accent, #ffffff);
  }

  :host([size='sm']) {
    --lm-checkbox-size: 1rem;
    --lm-checkbox-font-size: var(--lm-text-sm-size, 0.8125rem);
    --lm-checkbox-line-height: var(--lm-text-sm-line, 1.125rem);
  }

  :host([size='lg']) {
    --lm-checkbox-size: 1.375rem;
    --lm-checkbox-gap: var(--lm-space-3, 0.75rem);
    --lm-checkbox-font-size: var(--lm-text-md-size, 1rem);
    --lm-checkbox-line-height: var(--lm-text-md-line, 1.5rem);
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: var(--lm-space-1, 0.25rem);
  }

  .control {
    display: flex;
    align-items: center;
    gap: var(--lm-checkbox-gap);
    min-block-size: var(--lm-touch-target, 0);
  }

  .checkbox {
    box-sizing: border-box;
    display: grid;
    flex: none;
    place-content: center;
    width: var(--lm-checkbox-size);
    height: var(--lm-checkbox-size);
    margin: 0;
    border: 1px solid var(--lm-checkbox-border);
    border-radius: var(--lm-checkbox-radius);
    background: var(--lm-checkbox-bg);
    color: var(--lm-checkbox-on-accent);
    font-size: var(--lm-checkbox-size);
    cursor: pointer;
    appearance: none;
    transition:
      background-color var(--lm-checkbox-duration) var(--lm-checkbox-easing),
      border-color var(--lm-checkbox-duration) var(--lm-checkbox-easing);
  }

  .checkbox:hover:not(:disabled) {
    border-color: var(--lm-checkbox-accent);
  }

  .checkbox:checked,
  .checkbox:indeterminate {
    border-color: var(--lm-checkbox-accent);
    background: var(--lm-checkbox-accent);
  }

  .checkbox:checked::after {
    content: '';
    width: 0.55em;
    height: 0.3em;
    border: 2px solid currentColor;
    border-block-start: 0;
    border-inline-end: 0;
    transform: translateY(-0.05em) rotate(-45deg);
  }

  .checkbox:indeterminate::after {
    content: '';
    width: 0.55em;
    height: 2px;
    background: currentColor;
  }

  .checkbox:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 2px;
  }

  .checkbox:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }

  .checkbox.invalid {
    border-color: var(--lm-color-danger-text, #b42333);
  }

  .checkbox.invalid:focus-visible {
    outline-color: var(--lm-color-danger-text, #b42333);
  }

  .label {
    color: var(--lm-checkbox-fg);
    font-family: var(--lm-checkbox-font-family);
    font-size: var(--lm-checkbox-font-size);
    line-height: var(--lm-checkbox-line-height);
    cursor: pointer;
  }

  .control.disabled .label {
    cursor: not-allowed;
    opacity: 0.55;
  }

  .required {
    margin-inline-start: 0.125rem;
    color: var(--lm-color-danger-text, #b42333);
  }

  .help {
    color: var(--lm-color-text-muted, #5b6472);
    font-family: var(--lm-checkbox-font-family);
    font-size: var(--lm-text-sm-size, 0.8125rem);
    line-height: var(--lm-text-sm-line, 1.125rem);
  }

  .help.error {
    color: var(--lm-color-danger-text, #b42333);
  }

  .live {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }

  @media (prefers-reduced-motion: reduce) {
    .checkbox {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    .checkbox {
      border: 1px solid ButtonText;
    }

    .checkbox:checked,
    .checkbox:indeterminate {
      border-color: Highlight;
      background: Highlight;
      color: HighlightText;
    }

    .checkbox:focus-visible {
      outline: 2px solid Highlight;
    }

    .help.error {
      color: Mark;
    }
  }
`;
