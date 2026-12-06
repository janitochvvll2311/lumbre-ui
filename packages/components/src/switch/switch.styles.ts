import { css } from 'lit';

export const switchStyles = css`
  :host {
    display: block;

    --lm-switch-width: 2.5rem;
    --lm-switch-height: 1.5rem;
    --lm-switch-offset: 0.1875rem;
    --lm-switch-thumb: calc(var(--lm-switch-height) - 2 * var(--lm-switch-offset));
    --lm-switch-gap: var(--lm-space-2, 0.5rem);
    --lm-switch-font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    --lm-switch-font-size: var(--lm-text-base-size, 0.875rem);
    --lm-switch-line-height: var(--lm-text-base-line, 1.25rem);
    --lm-switch-duration: var(--lm-duration-fast, 120ms);
    --lm-switch-easing: var(--lm-easing, cubic-bezier(0.2, 0, 0, 1));
    --lm-field-label-weight: var(--lm-weight-regular, 400);
    --lm-field-inline-gap: var(--lm-switch-gap);

    --lm-switch-fg: var(--lm-color-text, #16181d);
    --lm-switch-off: var(--lm-color-text-muted, #5b6472);
    --lm-switch-on: var(--lm-color-accent, #4666e0);
    --lm-switch-thumb-color: var(--lm-color-surface-raised, #ffffff);
  }

  :host([size='sm']) {
    --lm-switch-width: 2rem;
    --lm-switch-height: 1.25rem;
    --lm-switch-font-size: var(--lm-text-sm-size, 0.8125rem);
    --lm-switch-line-height: var(--lm-text-sm-line, 1.125rem);
  }

  :host([size='lg']) {
    --lm-switch-width: 3rem;
    --lm-switch-height: 1.75rem;
    --lm-switch-gap: var(--lm-space-3, 0.75rem);
    --lm-switch-font-size: var(--lm-text-md-size, 1rem);
    --lm-switch-line-height: var(--lm-text-md-line, 1.5rem);
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: var(--lm-space-1, 0.25rem);
  }

  .control {
    display: flex;
    align-items: center;
    gap: var(--lm-switch-gap);
    min-block-size: var(--lm-touch-target, 0);
  }

  .switch {
    position: relative;
    box-sizing: border-box;
    flex: none;
    width: var(--lm-switch-width);
    height: var(--lm-switch-height);
    margin: 0;
    border: 1px solid transparent;
    border-radius: var(--lm-radius-full, 999px);
    background: var(--lm-switch-off);
    cursor: pointer;
    appearance: none;
    transition:
      background-color var(--lm-switch-duration) var(--lm-switch-easing),
      border-color var(--lm-switch-duration) var(--lm-switch-easing);
  }

  .switch::after {
    content: '';
    position: absolute;
    inset-block-start: 50%;
    inset-inline-start: var(--lm-switch-offset);
    width: var(--lm-switch-thumb);
    height: var(--lm-switch-thumb);
    border-radius: 50%;
    background: var(--lm-switch-thumb-color);
    box-shadow: var(--lm-shadow-sm, 0 1px 2px rgb(0 0 0 / 0.2));
    transform: translateY(-50%);
    transition: inset-inline-start var(--lm-switch-duration) var(--lm-switch-easing);
  }

  .switch:checked {
    background: var(--lm-switch-on);
  }

  .switch:checked::after {
    inset-inline-start: calc(100% - var(--lm-switch-thumb) - var(--lm-switch-offset));
  }

  .switch:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 2px;
  }

  .switch:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }

  .switch.invalid {
    border-color: var(--lm-color-danger-text, #b42333);
  }

  .switch.invalid:focus-visible {
    outline-color: var(--lm-color-danger-text, #b42333);
  }

  .label {
    color: var(--lm-switch-fg);
    font-family: var(--lm-switch-font-family);
    font-size: var(--lm-switch-font-size);
    line-height: var(--lm-switch-line-height);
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
    font-family: var(--lm-switch-font-family);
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
    .switch,
    .switch::after {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    .switch {
      border: 1px solid ButtonText;
    }

    .switch:checked {
      border-color: Highlight;
      background: Highlight;
    }

    .switch:checked::after {
      background: HighlightText;
    }

    .switch:focus-visible {
      outline: 2px solid Highlight;
    }

    .help.error {
      color: Mark;
    }
  }
`;
