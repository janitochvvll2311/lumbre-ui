import { css } from 'lit';

export const inputStyles = css`
  :host {
    display: block;

    --lm-input-height: var(--lm-control-height-md, 2.5rem);
    --lm-input-padding-inline: var(--lm-space-3, 0.75rem);
    --lm-input-font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    --lm-input-font-size: var(--lm-text-base-size, 0.875rem);
    --lm-input-line-height: var(--lm-text-base-line, 1.25rem);
    --lm-input-radius: var(--lm-radius-md, 0.625rem);
    --lm-input-duration: var(--lm-duration-fast, 120ms);
    --lm-input-easing: var(--lm-easing, cubic-bezier(0.2, 0, 0, 1));

    --lm-input-bg: var(--lm-color-surface-raised, #ffffff);
    --lm-input-fg: var(--lm-color-text, #16181d);
    --lm-input-border: var(--lm-color-border-strong, #c9cfda);
    --lm-input-border-hover: var(--lm-color-text-muted, #5b6472);
  }

  :host([size='sm']) {
    --lm-input-height: var(--lm-control-height-sm, 2rem);
    --lm-input-padding-inline: var(--lm-space-2, 0.5rem);
    --lm-input-font-size: var(--lm-text-sm-size, 0.8125rem);
    --lm-input-line-height: var(--lm-text-sm-line, 1.125rem);
  }

  :host([size='lg']) {
    --lm-input-height: var(--lm-control-height-lg, 3rem);
    --lm-input-padding-inline: var(--lm-space-4, 1rem);
    --lm-input-font-size: var(--lm-text-md-size, 1rem);
    --lm-input-line-height: var(--lm-text-md-line, 1.5rem);
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: var(--lm-space-1, 0.25rem);
    min-inline-size: 0;
  }

  .label {
    color: var(--lm-input-fg);
    font-family: var(--lm-input-font-family);
    font-size: var(--lm-text-sm-size, 0.8125rem);
    font-weight: var(--lm-weight-medium, 500);
    line-height: var(--lm-text-sm-line, 1.125rem);
  }

  .required {
    margin-inline-start: 0.125rem;
    color: var(--lm-color-danger-text, #b42333);
  }

  .control {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
    height: var(--lm-input-height);
    min-block-size: var(--lm-touch-target, 0);
    padding-inline: var(--lm-input-padding-inline);
    border: 1px solid var(--lm-input-border);
    border-radius: var(--lm-input-radius);
    background: var(--lm-input-bg);
    color: var(--lm-input-fg);
    transition:
      border-color var(--lm-input-duration) var(--lm-input-easing),
      box-shadow var(--lm-input-duration) var(--lm-input-easing);
  }

  .control:hover:not(.disabled) {
    border-color: var(--lm-input-border-hover);
  }

  .control:focus-within {
    border-color: var(--lm-color-focus, #4666e0);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--lm-color-focus, #4666e0) 28%, transparent);
  }

  .control.invalid {
    border-color: var(--lm-color-danger-text, #b42333);
  }

  .control.invalid:focus-within {
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--lm-color-danger-text, #b42333) 28%, transparent);
  }

  .control.disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }

  .input {
    box-sizing: border-box;
    flex: 1 1 auto;
    min-inline-size: 0;
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    font-family: var(--lm-input-font-family);
    font-size: var(--lm-input-font-size);
    line-height: var(--lm-input-line-height);
    outline: none;
    appearance: none;
  }

  .input::placeholder {
    color: var(--lm-color-text-muted, #5b6472);
    opacity: 1;
  }

  .input:disabled {
    cursor: not-allowed;
  }

  .help {
    color: var(--lm-color-text-muted, #5b6472);
    font-family: var(--lm-input-font-family);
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

  .prefix,
  .suffix {
    display: inline-flex;
    flex: none;
    align-items: center;
    color: var(--lm-color-text-muted, #5b6472);
  }

  @media (prefers-reduced-motion: reduce) {
    .control {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    .control {
      border: 1px solid ButtonText;
    }

    .control:focus-within {
      outline: 2px solid Highlight;
      outline-offset: 1px;
      box-shadow: none;
    }

    .help.error {
      color: Mark;
    }
  }
`;
