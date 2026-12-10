import { css } from 'lit';

export const datePickerStyles = css`
  :host {
    position: relative;
    display: block;

    --lm-date-picker-height: var(--lm-control-height-md, 2.5rem);
    --lm-date-picker-padding-inline: var(--lm-space-3, 0.75rem);
    --lm-date-picker-font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    --lm-date-picker-font-size: var(--lm-text-base-size, 0.875rem);
    --lm-date-picker-line-height: var(--lm-text-base-line, 1.25rem);
    --lm-date-picker-radius: var(--lm-radius-md, 0.625rem);
    --lm-date-picker-duration: var(--lm-duration-fast, 120ms);
    --lm-date-picker-easing: var(--lm-easing, cubic-bezier(0.2, 0, 0, 1));

    --lm-date-picker-bg: var(--lm-color-surface-raised, #ffffff);
    --lm-date-picker-fg: var(--lm-color-text, #16181d);
    --lm-date-picker-border: var(--lm-color-border-strong, #c9cfda);
    --lm-date-picker-border-hover: var(--lm-color-text-muted, #5b6472);

    --lm-floating-z: 40;
    --lm-floating-surface-bg: var(--lm-date-picker-bg);
    --lm-floating-surface-radius: var(--lm-date-picker-radius);
    --lm-floating-max-block: calc(100dvh - 1rem);
    --lm-floating-sheet-max-block: 90dvh;
    --lm-calendar-day-size: 2.25rem;
  }

  :host([size='sm']) {
    --lm-date-picker-height: var(--lm-control-height-sm, 2rem);
    --lm-date-picker-padding-inline: var(--lm-space-2, 0.5rem);
    --lm-date-picker-font-size: var(--lm-text-sm-size, 0.8125rem);
    --lm-date-picker-line-height: var(--lm-text-sm-line, 1.125rem);
    --lm-calendar-day-size: 2rem;
  }

  :host([size='lg']) {
    --lm-date-picker-height: var(--lm-control-height-lg, 3rem);
    --lm-date-picker-padding-inline: var(--lm-space-4, 1rem);
    --lm-date-picker-font-size: var(--lm-text-md-size, 1rem);
    --lm-date-picker-line-height: var(--lm-text-md-line, 1.5rem);
    --lm-calendar-day-size: 2.5rem;
  }

  .trigger {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
    inline-size: 100%;
    min-block-size: var(--lm-touch-target, 0);
    block-size: var(--lm-date-picker-height);
    padding-inline: var(--lm-date-picker-padding-inline);
    border: 1px solid var(--lm-date-picker-border);
    border-radius: var(--lm-date-picker-radius);
    background: var(--lm-date-picker-bg);
    color: var(--lm-date-picker-fg);
    font-family: var(--lm-date-picker-font-family);
    font-size: var(--lm-date-picker-font-size);
    line-height: var(--lm-date-picker-line-height);
    text-align: start;
    cursor: pointer;
    appearance: none;
    transition:
      border-color var(--lm-date-picker-duration) var(--lm-date-picker-easing),
      box-shadow var(--lm-date-picker-duration) var(--lm-date-picker-easing);
  }

  .trigger:hover:not(:disabled) {
    border-color: var(--lm-date-picker-border-hover);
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
    transition: transform var(--lm-date-picker-duration) var(--lm-date-picker-easing);
  }

  :host([open]) .chevron {
    transform: translateY(0.125rem) rotate(-135deg);
  }

  .surface {
    border: 1px solid var(--lm-color-border, #dfe3ea);
  }

  .popover {
    inline-size: max-content;
    max-inline-size: 100%;
    padding: var(--lm-space-1, 0.25rem);
  }

  .calendar {
    inline-size: max-content;
    max-inline-size: 100%;
    margin-inline: auto;
  }

  .sheet {
    padding: var(--lm-space-2, 0.5rem) var(--lm-space-3, 0.75rem)
      calc(var(--lm-space-3, 0.75rem) + env(safe-area-inset-bottom, 0px));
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
    font-family: var(--lm-date-picker-font-family);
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
