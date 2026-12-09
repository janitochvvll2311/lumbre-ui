import { css } from 'lit';

export const timezonePickerStyles = css`
  :host {
    position: relative;
    display: block;

    --lm-timezone-picker-height: var(--lm-control-height-md, 2.5rem);
    --lm-timezone-picker-padding-inline: var(--lm-space-3, 0.75rem);
    --lm-timezone-picker-font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    --lm-timezone-picker-font-size: var(--lm-text-base-size, 0.875rem);
    --lm-timezone-picker-line-height: var(--lm-text-base-line, 1.25rem);
    --lm-timezone-picker-radius: var(--lm-radius-md, 0.625rem);
    --lm-timezone-picker-duration: var(--lm-duration-fast, 120ms);
    --lm-timezone-picker-easing: var(--lm-easing, cubic-bezier(0.2, 0, 0, 1));

    --lm-timezone-picker-bg: var(--lm-color-surface-raised, #ffffff);
    --lm-timezone-picker-fg: var(--lm-color-text, #16181d);
    --lm-timezone-picker-border: var(--lm-color-border-strong, #c9cfda);
    --lm-timezone-picker-border-hover: var(--lm-color-text-muted, #5b6472);

    --lm-floating-z: 40;
    --lm-floating-surface-bg: var(--lm-timezone-picker-bg);
    --lm-floating-surface-radius: var(--lm-timezone-picker-radius);
    --lm-floating-max-block: calc(100dvh - 1rem);
    --lm-floating-sheet-max-block: 90dvh;
  }

  :host([size='sm']) {
    --lm-timezone-picker-height: var(--lm-control-height-sm, 2rem);
    --lm-timezone-picker-padding-inline: var(--lm-space-2, 0.5rem);
    --lm-timezone-picker-font-size: var(--lm-text-sm-size, 0.8125rem);
    --lm-timezone-picker-line-height: var(--lm-text-sm-line, 1.125rem);
  }

  :host([size='lg']) {
    --lm-timezone-picker-height: var(--lm-control-height-lg, 3rem);
    --lm-timezone-picker-padding-inline: var(--lm-space-4, 1rem);
    --lm-timezone-picker-font-size: var(--lm-text-md-size, 1rem);
    --lm-timezone-picker-line-height: var(--lm-text-md-line, 1.5rem);
  }

  .trigger {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
    inline-size: 100%;
    min-block-size: var(--lm-touch-target, 0);
    block-size: var(--lm-timezone-picker-height);
    padding-inline: var(--lm-timezone-picker-padding-inline);
    border: 1px solid var(--lm-timezone-picker-border);
    border-radius: var(--lm-timezone-picker-radius);
    background: var(--lm-timezone-picker-bg);
    color: var(--lm-timezone-picker-fg);
    font-family: var(--lm-timezone-picker-font-family);
    font-size: var(--lm-timezone-picker-font-size);
    line-height: var(--lm-timezone-picker-line-height);
    text-align: start;
    cursor: pointer;
    appearance: none;
    transition:
      border-color var(--lm-timezone-picker-duration) var(--lm-timezone-picker-easing),
      box-shadow var(--lm-timezone-picker-duration) var(--lm-timezone-picker-easing);
  }

  .trigger:hover:not(:disabled) {
    border-color: var(--lm-timezone-picker-border-hover);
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
    transition: transform var(--lm-timezone-picker-duration) var(--lm-timezone-picker-easing);
  }

  :host([open]) .chevron {
    transform: translateY(0.125rem) rotate(-135deg);
  }

  .surface {
    border: 1px solid var(--lm-color-border, #dfe3ea);
  }

  .popover {
    inline-size: min(20rem, calc(100vw - 1rem));
    max-inline-size: 100%;
    padding: var(--lm-space-1, 0.25rem);
  }

  .list {
    inline-size: 100%;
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
    font-family: var(--lm-timezone-picker-font-family);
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
