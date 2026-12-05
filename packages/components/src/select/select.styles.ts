import { css } from 'lit';

export const selectStyles = css`
  :host {
    position: relative;
    display: block;

    --lm-select-height: var(--lm-control-height-md, 2.5rem);
    --lm-select-padding-inline: var(--lm-space-3, 0.75rem);
    --lm-select-font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    --lm-select-font-size: var(--lm-text-base-size, 0.875rem);
    --lm-select-line-height: var(--lm-text-base-line, 1.25rem);
    --lm-select-radius: var(--lm-radius-md, 0.625rem);
    --lm-select-duration: var(--lm-duration-fast, 120ms);
    --lm-select-easing: var(--lm-easing, cubic-bezier(0.2, 0, 0, 1));

    --lm-select-bg: var(--lm-color-surface-raised, #ffffff);
    --lm-select-fg: var(--lm-color-text, #16181d);
    --lm-select-border: var(--lm-color-border-strong, #c9cfda);
    --lm-select-border-hover: var(--lm-color-text-muted, #5b6472);
  }

  :host([size='sm']) {
    --lm-select-height: var(--lm-control-height-sm, 2rem);
    --lm-select-padding-inline: var(--lm-space-2, 0.5rem);
    --lm-select-font-size: var(--lm-text-sm-size, 0.8125rem);
    --lm-select-line-height: var(--lm-text-sm-line, 1.125rem);
  }

  :host([size='lg']) {
    --lm-select-height: var(--lm-control-height-lg, 3rem);
    --lm-select-padding-inline: var(--lm-space-4, 1rem);
    --lm-select-font-size: var(--lm-text-md-size, 1rem);
    --lm-select-line-height: var(--lm-text-md-line, 1.5rem);
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: var(--lm-space-1, 0.25rem);
    min-inline-size: 0;
  }

  .label {
    color: var(--lm-select-fg);
    font-family: var(--lm-select-font-family);
    font-size: var(--lm-text-sm-size, 0.8125rem);
    font-weight: var(--lm-weight-medium, 500);
    line-height: var(--lm-text-sm-line, 1.125rem);
  }

  .required {
    margin-inline-start: 0.125rem;
    color: var(--lm-color-danger-text, #b42333);
  }

  .trigger {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--lm-space-2, 0.5rem);
    width: 100%;
    min-block-size: var(--lm-touch-target, 0);
    height: var(--lm-select-height);
    padding-inline: var(--lm-select-padding-inline);
    border: 1px solid var(--lm-select-border);
    border-radius: var(--lm-select-radius);
    background: var(--lm-select-bg);
    color: var(--lm-select-fg);
    font-family: var(--lm-select-font-family);
    font-size: var(--lm-select-font-size);
    line-height: var(--lm-select-line-height);
    text-align: start;
    cursor: pointer;
    appearance: none;
    transition:
      border-color var(--lm-select-duration) var(--lm-select-easing),
      box-shadow var(--lm-select-duration) var(--lm-select-easing);
  }

  .trigger:hover:not(:disabled) {
    border-color: var(--lm-select-border-hover);
  }

  .trigger:focus-visible {
    border-color: var(--lm-color-focus, #4666e0);
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 2px;
  }

  .trigger.invalid {
    border-color: var(--lm-color-danger-text, #b42333);
  }

  .trigger:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }

  .value {
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .value-content {
    display: inline-flex;
    min-inline-size: 0;
  }

  .option-content {
    display: flex;
    flex: 1;
    min-inline-size: 0;
  }

  .placeholder {
    color: var(--lm-color-text-muted, #5b6472);
  }

  .chevron {
    flex: none;
    width: 0.5rem;
    height: 0.5rem;
    border-block-end: 2px solid currentColor;
    border-inline-end: 2px solid currentColor;
    transform: translateY(-0.125rem) rotate(45deg);
    transition: transform var(--lm-select-duration) var(--lm-select-easing);
  }

  :host([open]) .chevron {
    transform: translateY(0.125rem) rotate(-135deg);
  }

  .popover {
    position: absolute;
    inset-inline: 0;
    inset-block-start: calc(100% + var(--lm-space-1, 0.25rem));
    z-index: 30;
    max-block-size: 16rem;
    overflow: auto;
    padding: var(--lm-space-1, 0.25rem);
    border: 1px solid var(--lm-color-border, #dfe3ea);
    border-radius: var(--lm-select-radius);
    background: var(--lm-color-surface-raised, #ffffff);
    box-shadow: var(--lm-shadow-md, 0 8px 24px rgb(0 0 0 / 0.16));
  }

  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 40;
    background: rgb(0 0 0 / 0.4);
  }

  .sheet {
    position: fixed;
    inset-inline: 0;
    inset-block-end: 0;
    z-index: 50;
    max-block-size: 70dvh;
    padding: var(--lm-space-2, 0.5rem) var(--lm-space-3, 0.75rem)
      calc(var(--lm-space-3, 0.75rem) + env(safe-area-inset-bottom, 0px));
    border-start-start-radius: var(--lm-radius-lg, 0.875rem);
    border-start-end-radius: var(--lm-radius-lg, 0.875rem);
    background: var(--lm-color-surface-raised, #ffffff);
    box-shadow: var(--lm-shadow-md, 0 8px 24px rgb(0 0 0 / 0.16));
    overflow: auto;
  }

  .listbox {
    display: flex;
    flex-direction: column;
    gap: 2px;
    outline: none;
  }

  .option {
    display: flex;
    align-items: center;
    min-block-size: max(var(--lm-touch-target, 0), 2.25rem);
    padding-inline: var(--lm-space-2, 0.5rem);
    border-radius: var(--lm-radius-sm, 0.375rem);
    color: var(--lm-color-text, #16181d);
    font-family: var(--lm-select-font-family);
    font-size: var(--lm-select-font-size);
    line-height: var(--lm-select-line-height);
    cursor: pointer;
  }

  .option.active {
    background: color-mix(in srgb, var(--lm-color-accent, #4666e0) 12%, transparent);
  }

  .option.selected {
    color: var(--lm-color-text, #16181d);
    font-weight: var(--lm-weight-medium, 500);
  }

  .check {
    margin-inline-start: auto;
    color: var(--lm-color-accent, #4666e0);
  }

  .option.disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }

  .empty {
    padding: var(--lm-space-2, 0.5rem);
    color: var(--lm-color-text-muted, #5b6472);
    font-family: var(--lm-select-font-family);
    font-size: var(--lm-text-sm-size, 0.8125rem);
  }

  .help {
    color: var(--lm-color-text-muted, #5b6472);
    font-family: var(--lm-select-font-family);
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
    .trigger,
    .chevron {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    .trigger {
      border: 1px solid ButtonText;
    }

    .option.active,
    .option.selected {
      background: Highlight;
      color: HighlightText;
    }

    .check {
      color: HighlightText;
    }

    .help.error {
      color: Mark;
    }
  }
`;
