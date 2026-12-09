import { css } from 'lit';

export const colorPickerStyles = css`
  :host {
    position: relative;
    display: block;

    --lm-colorpicker-height: var(--lm-control-height-md, 2.5rem);
    --lm-colorpicker-padding-inline: var(--lm-space-3, 0.75rem);
    --lm-colorpicker-font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    --lm-colorpicker-font-size: var(--lm-text-base-size, 0.875rem);
    --lm-colorpicker-line-height: var(--lm-text-base-line, 1.25rem);
    --lm-colorpicker-radius: var(--lm-radius-md, 0.625rem);
    --lm-colorpicker-duration: var(--lm-duration-fast, 120ms);
    --lm-colorpicker-easing: var(--lm-easing, cubic-bezier(0.2, 0, 0, 1));

    --lm-colorpicker-bg: var(--lm-color-surface-raised, #ffffff);
    --lm-colorpicker-fg: var(--lm-color-text, #16181d);
    --lm-colorpicker-border: var(--lm-color-border-strong, #c9cfda);
    --lm-colorpicker-border-hover: var(--lm-color-text-muted, #5b6472);
    --lm-colorpicker-area-block: 10rem;

    --lm-floating-z: 40;
    --lm-floating-surface-bg: var(--lm-colorpicker-bg);
    --lm-floating-surface-radius: var(--lm-colorpicker-radius);
    --lm-floating-max-block: calc(100dvh - 1rem);
    --lm-floating-sheet-max-block: 90dvh;
  }

  :host([size='sm']) {
    --lm-colorpicker-height: var(--lm-control-height-sm, 2rem);
    --lm-colorpicker-padding-inline: var(--lm-space-2, 0.5rem);
    --lm-colorpicker-font-size: var(--lm-text-sm-size, 0.8125rem);
    --lm-colorpicker-line-height: var(--lm-text-sm-line, 1.125rem);
    --lm-colorpicker-area-block: 8rem;
  }

  :host([size='lg']) {
    --lm-colorpicker-height: var(--lm-control-height-lg, 3rem);
    --lm-colorpicker-padding-inline: var(--lm-space-4, 1rem);
    --lm-colorpicker-font-size: var(--lm-text-md-size, 1rem);
    --lm-colorpicker-line-height: var(--lm-text-md-line, 1.5rem);
    --lm-colorpicker-area-block: 12rem;
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  .trigger {
    display: flex;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
    inline-size: 100%;
    min-block-size: var(--lm-touch-target, 0);
    block-size: var(--lm-colorpicker-height);
    padding-inline: var(--lm-colorpicker-padding-inline);
    border: 1px solid var(--lm-colorpicker-border);
    border-radius: var(--lm-colorpicker-radius);
    background: var(--lm-colorpicker-bg);
    color: var(--lm-colorpicker-fg);
    font-family: var(--lm-colorpicker-font-family);
    font-size: var(--lm-colorpicker-font-size);
    line-height: var(--lm-colorpicker-line-height);
    text-align: start;
    cursor: pointer;
    appearance: none;
    transition:
      border-color var(--lm-colorpicker-duration) var(--lm-colorpicker-easing),
      box-shadow var(--lm-colorpicker-duration) var(--lm-colorpicker-easing);
  }

  .trigger:hover:not(:disabled) {
    border-color: var(--lm-colorpicker-border-hover);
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

  .trigger-swatch {
    flex: none;
    --lm-colorswatch-size: 1.5rem;
  }

  .value {
    flex: 1;
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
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
    transition: transform var(--lm-colorpicker-duration) var(--lm-colorpicker-easing);
  }

  :host([open]) .chevron {
    transform: translateY(0.125rem) rotate(-135deg);
  }

  .surface {
    border: 1px solid var(--lm-color-border, #dfe3ea);
  }

  .popover {
    inline-size: min(18rem, calc(100vw - 1rem));
    max-inline-size: 100%;
    padding: var(--lm-space-2, 0.5rem);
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
    font-family: var(--lm-colorpicker-font-family);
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

  .body {
    display: flex;
    flex-direction: column;
    gap: var(--lm-space-2, 0.5rem);
    font-family: var(--lm-colorpicker-font-family);
    font-size: var(--lm-colorpicker-font-size);
    line-height: var(--lm-colorpicker-line-height);
  }

  .area {
    position: relative;
    block-size: var(--lm-colorpicker-area-block);
    border-radius: var(--lm-radius-sm, 0.375rem);
    background-color: hsl(var(--lm-colorpicker-area-hue, 0) 100% 50%);
    background-image:
      linear-gradient(to top, #000000, rgb(0 0 0 / 0)),
      linear-gradient(to right, #ffffff, rgb(255 255 255 / 0));
    cursor: crosshair;
    touch-action: none;
  }

  .area:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 2px;
  }

  .thumb {
    position: absolute;
    inline-size: 1rem;
    block-size: 1rem;
    border: 2px solid #ffffff;
    border-radius: 50%;
    box-shadow:
      0 0 0 1px rgb(0 0 0 / 0.4),
      0 1px 4px rgb(0 0 0 / 0.35);
    transform: translate(-50%, -50%);
    pointer-events: none;
  }

  .slider-row {
    display: flex;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
  }

  .slider-label {
    flex: none;
    min-inline-size: 3rem;
    color: var(--lm-color-text-muted, #5b6472);
    font-size: var(--lm-text-xs-size, 0.75rem);
  }

  .hue,
  .alpha {
    flex: 1;
    min-inline-size: 0;
    block-size: 1.25rem;
    margin: 0;
    padding: 0;
    border: 1px solid var(--lm-color-border, #dfe3ea);
    border-radius: var(--lm-radius-full, 999px);
    background: transparent;
    appearance: none;
    cursor: pointer;
  }

  .hue {
    background: linear-gradient(
      to right,
      #ff0000,
      #ffff00,
      #00ff00,
      #00ffff,
      #0000ff,
      #ff00ff,
      #ff0000
    );
  }

  .alpha {
    background-color: transparent;
    background-image:
      linear-gradient(to right, transparent, var(--lm-colorpicker-alpha-color, #000000)),
      repeating-conic-gradient(#d9dde6 0% 25%, #ffffff 0% 50%);
    background-size:
      100% 100%,
      8px 8px;
  }

  .hue::-webkit-slider-thumb,
  .alpha::-webkit-slider-thumb {
    inline-size: 1rem;
    block-size: 1rem;
    border: 2px solid #ffffff;
    border-radius: 50%;
    background: var(--lm-colorpicker-fg);
    box-shadow: 0 0 0 1px rgb(0 0 0 / 0.35);
    appearance: none;
  }

  .hue::-moz-range-thumb,
  .alpha::-moz-range-thumb {
    inline-size: 1rem;
    block-size: 1rem;
    border: 2px solid #ffffff;
    border-radius: 50%;
    background: var(--lm-colorpicker-fg);
    box-shadow: 0 0 0 1px rgb(0 0 0 / 0.35);
  }

  .hue:focus-visible,
  .alpha:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 2px;
  }

  .value-row {
    display: flex;
    align-items: center;
    gap: var(--lm-space-1, 0.25rem);
  }

  .value-input {
    flex: 1;
    min-inline-size: 0;
    min-block-size: max(var(--lm-touch-target, 0px), 2rem);
    padding-inline: var(--lm-space-2, 0.5rem);
    border: 1px solid var(--lm-color-border-strong, #c9cfda);
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: var(--lm-color-surface-raised, #ffffff);
    color: var(--lm-color-text, #16181d);
    font: inherit;
    font-variant-numeric: tabular-nums;
  }

  .value-input:focus-visible {
    border-color: var(--lm-color-focus, #4666e0);
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 1px;
  }

  .value-input[aria-invalid='true'] {
    border-color: var(--lm-color-danger-text, #b42333);
  }

  .icon-button {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    inline-size: max(var(--lm-touch-target, 0px), 2rem);
    block-size: max(var(--lm-touch-target, 0px), 2rem);
    padding: 0;
    border: 1px solid var(--lm-color-border, #dfe3ea);
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: transparent;
    color: var(--lm-color-text, #16181d);
    cursor: pointer;
  }

  .icon-button svg {
    inline-size: 1rem;
    block-size: 1rem;
  }

  .icon-button:hover {
    background: var(--lm-color-surface-sunken, #eceff4);
  }

  .icon-button:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 2px;
  }

  .presets {
    display: flex;
    flex-wrap: wrap;
    gap: var(--lm-space-1, 0.25rem);
  }

  .preset {
    display: inline-flex;
    padding: 2px;
    border: 0;
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: transparent;
    cursor: pointer;
  }

  .preset:hover {
    background: var(--lm-color-surface-sunken, #eceff4);
  }

  .preset:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 1px;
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
    font-family: var(--lm-colorpicker-font-family);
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

    .area {
      border: 1px solid ButtonText;
    }

    .close {
      border: 1px solid ButtonText;
    }
  }
`;
