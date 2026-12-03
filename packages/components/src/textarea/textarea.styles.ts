import { css } from 'lit';

export const textareaStyles = css`
  :host {
    display: block;

    --lm-textarea-min-height: 5.5rem;
    --lm-textarea-padding: var(--lm-space-2, 0.5rem) var(--lm-space-3, 0.75rem);
    --lm-textarea-font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    --lm-textarea-font-size: var(--lm-text-base-size, 0.875rem);
    --lm-textarea-line-height: var(--lm-text-base-line, 1.25rem);
    --lm-textarea-radius: var(--lm-radius-md, 0.625rem);
    --lm-textarea-duration: var(--lm-duration-fast, 120ms);
    --lm-textarea-easing: var(--lm-easing, cubic-bezier(0.2, 0, 0, 1));
    --lm-textarea-resize: vertical;

    --lm-textarea-bg: var(--lm-color-surface-raised, #ffffff);
    --lm-textarea-fg: var(--lm-color-text, #16181d);
    --lm-textarea-border: var(--lm-color-border-strong, #c9cfda);
    --lm-textarea-border-hover: var(--lm-color-text-muted, #5b6472);
  }

  :host([size='sm']) {
    --lm-textarea-min-height: 4rem;
    --lm-textarea-padding: var(--lm-space-2, 0.5rem);
    --lm-textarea-font-size: var(--lm-text-sm-size, 0.8125rem);
    --lm-textarea-line-height: var(--lm-text-sm-line, 1.125rem);
  }

  :host([size='lg']) {
    --lm-textarea-min-height: 7rem;
    --lm-textarea-padding: var(--lm-space-3, 0.75rem) var(--lm-space-4, 1rem);
    --lm-textarea-font-size: var(--lm-text-md-size, 1rem);
    --lm-textarea-line-height: var(--lm-text-md-line, 1.5rem);
  }

  :host([resize='none']) {
    --lm-textarea-resize: none;
  }

  :host([resize='horizontal']) {
    --lm-textarea-resize: horizontal;
  }

  :host([resize='both']) {
    --lm-textarea-resize: both;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: var(--lm-space-1, 0.25rem);
    min-inline-size: 0;
  }

  .label {
    color: var(--lm-textarea-fg);
    font-family: var(--lm-textarea-font-family);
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
    min-block-size: var(--lm-textarea-min-height);
    border: 1px solid var(--lm-textarea-border);
    border-radius: var(--lm-textarea-radius);
    background: var(--lm-textarea-bg);
    color: var(--lm-textarea-fg);
    transition:
      border-color var(--lm-textarea-duration) var(--lm-textarea-easing),
      box-shadow var(--lm-textarea-duration) var(--lm-textarea-easing);
  }

  .control:hover:not(.disabled) {
    border-color: var(--lm-textarea-border-hover);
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

  .textarea {
    box-sizing: border-box;
    flex: 1 1 auto;
    width: 100%;
    min-block-size: var(--lm-textarea-min-height);
    margin: 0;
    padding: var(--lm-textarea-padding);
    border: 0;
    border-radius: inherit;
    background: transparent;
    color: inherit;
    font-family: var(--lm-textarea-font-family);
    font-size: var(--lm-textarea-font-size);
    line-height: var(--lm-textarea-line-height);
    outline: none;
    resize: var(--lm-textarea-resize);
    appearance: none;
  }

  .textarea::placeholder {
    color: var(--lm-color-text-muted, #5b6472);
    opacity: 1;
  }

  .textarea:disabled {
    cursor: not-allowed;
  }

  .help {
    color: var(--lm-color-text-muted, #5b6472);
    font-family: var(--lm-textarea-font-family);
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
