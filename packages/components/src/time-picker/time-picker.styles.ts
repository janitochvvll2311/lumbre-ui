import { css } from 'lit';

export const timePickerStyles = css`
  :host {
    position: relative;
    display: block;

    --lm-time-picker-height: var(--lm-control-height-md, 2.5rem);
    --lm-time-picker-padding-inline: var(--lm-space-3, 0.75rem);
    --lm-time-picker-font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    --lm-time-picker-font-size: var(--lm-text-base-size, 0.875rem);
    --lm-time-picker-line-height: var(--lm-text-base-line, 1.25rem);
    --lm-time-picker-radius: var(--lm-radius-md, 0.625rem);
    --lm-time-picker-duration: var(--lm-duration-fast, 120ms);
    --lm-time-picker-easing: var(--lm-easing, cubic-bezier(0.2, 0, 0, 1));

    --lm-time-picker-bg: var(--lm-color-surface-raised, #ffffff);
    --lm-time-picker-fg: var(--lm-color-text, #16181d);
    --lm-time-picker-border: var(--lm-color-border-strong, #c9cfda);
    --lm-time-picker-border-hover: var(--lm-color-text-muted, #5b6472);

    --lm-floating-z: 40;
    --lm-floating-surface-bg: var(--lm-time-picker-bg);
    --lm-floating-surface-radius: var(--lm-time-picker-radius);
    --lm-floating-max-block: calc(100dvh - 1rem);
    --lm-floating-sheet-max-block: 90dvh;
    --lm-time-list-option-size: 2rem;
    --lm-time-list-column-size: 3.25rem;
  }

  :host([size='sm']) {
    --lm-time-picker-height: var(--lm-control-height-sm, 2rem);
    --lm-time-picker-padding-inline: var(--lm-space-2, 0.5rem);
    --lm-time-picker-font-size: var(--lm-text-sm-size, 0.8125rem);
    --lm-time-picker-line-height: var(--lm-text-sm-line, 1.125rem);
    --lm-time-list-option-size: 1.875rem;
    --lm-time-list-column-size: 3rem;
  }

  :host([size='lg']) {
    --lm-time-picker-height: var(--lm-control-height-lg, 3rem);
    --lm-time-picker-padding-inline: var(--lm-space-4, 1rem);
    --lm-time-picker-font-size: var(--lm-text-md-size, 1rem);
    --lm-time-picker-line-height: var(--lm-text-md-line, 1.5rem);
    --lm-time-list-option-size: 2.25rem;
    --lm-time-list-column-size: 3.5rem;
  }

  .trigger {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
    inline-size: 100%;
    min-block-size: var(--lm-touch-target, 0);
    block-size: var(--lm-time-picker-height);
    padding-inline: var(--lm-time-picker-padding-inline);
    border: 1px solid var(--lm-time-picker-border);
    border-radius: var(--lm-time-picker-radius);
    background: var(--lm-time-picker-bg);
    color: var(--lm-time-picker-fg);
    font-family: var(--lm-time-picker-font-family);
    font-size: var(--lm-time-picker-font-size);
    line-height: var(--lm-time-picker-line-height);
    text-align: start;
    cursor: pointer;
    appearance: none;
    transition:
      border-color var(--lm-time-picker-duration) var(--lm-time-picker-easing),
      box-shadow var(--lm-time-picker-duration) var(--lm-time-picker-easing);
  }

  .trigger:hover:not(:disabled) {
    border-color: var(--lm-time-picker-border-hover);
  }

  .trigger:focus-visible {
    border-color: var(--lm-color-focus, #4666e0);
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 2px;
  }

  .trigger.invalid {
    border-color: var(--lm-color-danger-text, #b42333);
  }

  .trigger.invalid:focus-visible {
    outline-color: var(--lm-color-danger-text, #b42333);
  }

  .trigger:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }

  .icon {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    inline-size: 1.125rem;
    block-size: 1.125rem;
    color: var(--lm-color-text-muted, #5b6472);
  }

  .icon svg {
    inline-size: 100%;
    block-size: 100%;
  }

  .value {
    flex: 1;
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .value.placeholder {
    color: var(--lm-color-text-muted, #5b6472);
  }

  .chevron {
    flex: none;
    inline-size: 0.5rem;
    block-size: 0.5rem;
    border-block-end: 2px solid currentColor;
    border-inline-end: 2px solid currentColor;
    transform: translateY(-0.125rem) rotate(45deg);
    transition: transform var(--lm-time-picker-duration) var(--lm-time-picker-easing);
  }

  :host([open]) .chevron {
    transform: translateY(0.125rem) rotate(-135deg);
  }

  .surface {
    border: 1px solid var(--lm-color-border, #dfe3ea);
  }

  .popover {
    inline-size: min(22rem, calc(100vw - 1rem));
    max-inline-size: 100%;
    padding: var(--lm-space-1, 0.25rem);
  }

  .list {
    inline-size: 100%;
  }

  .footer {
    display: flex;
    justify-content: flex-end;
    padding-block-start: var(--lm-space-1, 0.25rem);
    border-block-start: 1px solid var(--lm-color-border, #dfe3ea);
    margin-block-start: var(--lm-space-1, 0.25rem);
  }

  .done {
    min-block-size: max(var(--lm-touch-target, 0px), 2rem);
    padding-inline: var(--lm-space-3, 0.75rem);
    border: 0;
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: transparent;
    color: var(--lm-color-accent-text, #2a3f9e);
    font-family: var(--lm-time-picker-font-family);
    font-size: var(--lm-text-sm-size, 0.8125rem);
    font-weight: var(--lm-weight-semibold, 600);
    cursor: pointer;
  }

  .done:hover {
    background: var(--lm-color-surface-sunken, #eceff4);
  }

  .done:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 2px;
  }

  .sheet {
    padding: var(--lm-space-2, 0.5rem) var(--lm-space-3, 0.75rem)
      calc(var(--lm-space-3, 0.75rem) + env(safe-area-inset-bottom, 0px));
  }

  .sheet .list {
    display: flex;
    justify-content: center;
  }

  .sheet-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--lm-space-2, 0.5rem);
    padding-block-end: var(--lm-space-2, 0.5rem);
  }

  .sheet-title {
    color: var(--lm-color-text, #16181d);
    font-family: var(--lm-time-picker-font-family);
    font-size: var(--lm-text-md-size, 1rem);
    font-weight: var(--lm-weight-semibold, 600);
    line-height: var(--lm-text-md-line, 1.5rem);
  }

  .close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: max(var(--lm-touch-target, 0px), 2.25rem);
    block-size: max(var(--lm-touch-target, 0px), 2.25rem);
    padding: 0;
    border: 0;
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: transparent;
    color: var(--lm-color-text, #16181d);
    font: inherit;
    font-size: 1.25rem;
    line-height: 1;
    cursor: pointer;
  }

  .close:hover {
    background: var(--lm-color-surface-sunken, #eceff4);
  }

  .close:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    .trigger,
    .chevron {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    .trigger {
      border-color: ButtonText;
    }

    .close {
      border: 1px solid ButtonText;
    }
  }
`;
