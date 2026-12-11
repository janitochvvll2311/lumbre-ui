import { css } from 'lit';

export const phoneInputStyles = css`
  :host {
    display: block;

    --lm-phone-input-height: var(--lm-control-height-md, 2.5rem);
    --lm-phone-input-padding-inline: var(--lm-space-3, 0.75rem);
    --lm-phone-input-font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    --lm-phone-input-font-size: var(--lm-text-base-size, 0.875rem);
    --lm-phone-input-line-height: var(--lm-text-base-line, 1.25rem);
    --lm-phone-input-radius: var(--lm-radius-md, 0.625rem);
    --lm-phone-input-duration: var(--lm-duration-fast, 120ms);
    --lm-phone-input-easing: var(--lm-easing, cubic-bezier(0.2, 0, 0, 1));

    --lm-phone-input-bg: var(--lm-color-surface-raised, #ffffff);
    --lm-phone-input-fg: var(--lm-color-text, #16181d);
    --lm-phone-input-border: var(--lm-color-border-strong, #c9cfda);
    --lm-phone-input-border-hover: var(--lm-color-text-muted, #5b6472);

    --lm-field-font-family: var(--lm-phone-input-font-family);
    --lm-field-label-color: var(--lm-phone-input-fg);
    --lm-field-help-color: var(--lm-color-text-muted, #5b6472);
  }

  :host([size='sm']) {
    --lm-phone-input-height: var(--lm-control-height-sm, 2rem);
    --lm-phone-input-padding-inline: var(--lm-space-2, 0.5rem);
    --lm-phone-input-font-size: var(--lm-text-sm-size, 0.8125rem);
    --lm-phone-input-line-height: var(--lm-text-sm-line, 1.125rem);
  }

  :host([size='lg']) {
    --lm-phone-input-height: var(--lm-control-height-lg, 3rem);
    --lm-phone-input-padding-inline: var(--lm-space-4, 1rem);
    --lm-phone-input-font-size: var(--lm-text-md-size, 1rem);
    --lm-phone-input-line-height: var(--lm-text-md-line, 1.5rem);
  }

  .control {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
    height: var(--lm-phone-input-height);
    min-block-size: var(--lm-touch-target, 0);
    padding-inline: var(--lm-phone-input-padding-inline);
    border: 1px solid var(--lm-phone-input-border);
    border-radius: var(--lm-phone-input-radius);
    background: var(--lm-phone-input-bg);
    color: var(--lm-phone-input-fg);
    transition:
      border-color var(--lm-phone-input-duration) var(--lm-phone-input-easing),
      box-shadow var(--lm-phone-input-duration) var(--lm-phone-input-easing);
  }

  .control:hover:not(.disabled) {
    border-color: var(--lm-phone-input-border-hover);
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

  .flag {
    flex: none;
    --lm-flag-size: 1rem;
  }

  .country-popover {
    display: inline-flex;
    flex: none;
    min-inline-size: 0;
    --lm-popover-padding: var(--lm-space-1, 0.25rem);
    --lm-popover-min-inline: 17rem;
  }

  .country-trigger {
    display: inline-flex;
    align-items: center;
    gap: var(--lm-space-1, 0.25rem);
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    font-variant-numeric: tabular-nums;
    cursor: pointer;
  }

  .country-trigger:disabled {
    cursor: not-allowed;
  }

  .country-trigger:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 2px;
    border-radius: var(--lm-radius-sm, 0.375rem);
  }

  .country-scroll {
    display: block;
    inline-size: 100%;
    max-block-size: 16rem;
    border: 1px solid var(--lm-color-border, #dfe3ea);
    border-radius: var(--lm-radius-md, 0.625rem);
    background: var(--lm-color-surface-raised, #ffffff);

    --lm-scrollbar-size: 0.5rem;
    --lm-scrollbar-track: transparent;
    --lm-scrollbar-thumb: var(--lm-color-border-strong, #c9cfda);
    --lm-scrollbar-thumb-hover: var(--lm-color-text-muted, #5b6472);
    --lm-scrollbar-gutter: stable;
  }

  .country-scroll::part(viewport) {
    border-radius: inherit;
    overflow-anchor: none;
  }

  .country-list {
    position: relative;
    display: block;
    outline: none;
  }

  .country-list:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: -2px;
    border-radius: var(--lm-radius-md, 0.625rem);
  }

  .country-window {
    position: absolute;
    inset-block-start: 0;
    inset-inline: 0;
    display: block;
  }

  .country-option {
    --lm-option-min-block: 1.25rem;
  }

  .country-option::part(content) {
    flex-direction: row;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
  }

  .country-option [slot='description'] {
    flex: none;
    margin-inline-start: auto;
    font-variant-numeric: tabular-nums;
  }

  .country-option-flag {
    --lm-flag-size: 1rem;
  }

  .flag {
    flex: none;
    --lm-flag-size: 1rem;
  }

  .prefix {
    color: inherit;
    font-size: var(--lm-phone-input-font-size);
    line-height: var(--lm-phone-input-line-height);
  }

  .chevron {
    inline-size: 0.4rem;
    block-size: 0.4rem;
    margin-inline-start: 0.1rem;
    border-inline-end: 1.5px solid currentColor;
    border-block-end: 1.5px solid currentColor;
    opacity: 0.6;
    transform: translateY(-0.1em) rotate(45deg);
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
    font-family: var(--lm-phone-input-font-family);
    font-size: var(--lm-phone-input-font-size);
    line-height: var(--lm-phone-input-line-height);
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
