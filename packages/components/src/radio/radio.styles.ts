import { css } from 'lit';

export const radioStyles = css`
  :host {
    display: block;

    --lm-radio-size: 1.125rem;
    --lm-radio-gap: var(--lm-space-2, 0.5rem);
    --lm-radio-font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    --lm-radio-font-size: var(--lm-text-base-size, 0.875rem);
    --lm-radio-line-height: var(--lm-text-base-line, 1.25rem);
    --lm-radio-duration: var(--lm-duration-fast, 120ms);
    --lm-radio-easing: var(--lm-easing, cubic-bezier(0.2, 0, 0, 1));
    --lm-field-label-weight: var(--lm-weight-regular, 400);
    --lm-field-inline-gap: var(--lm-radio-gap);

    --lm-radio-fg: var(--lm-color-text, #16181d);
    --lm-radio-bg: var(--lm-color-surface-raised, #ffffff);
    --lm-radio-border: var(--lm-color-text-muted, #5b6472);
    --lm-radio-accent: var(--lm-color-accent, #4666e0);
  }

  :host([size='sm']) {
    --lm-radio-size: 1rem;
    --lm-radio-font-size: var(--lm-text-sm-size, 0.8125rem);
    --lm-radio-line-height: var(--lm-text-sm-line, 1.125rem);
  }

  :host([size='lg']) {
    --lm-radio-size: 1.375rem;
    --lm-radio-gap: var(--lm-space-3, 0.75rem);
    --lm-radio-font-size: var(--lm-text-md-size, 1rem);
    --lm-radio-line-height: var(--lm-text-md-line, 1.5rem);
  }

  .control {
    display: flex;
    align-items: center;
    gap: var(--lm-radio-gap);
    min-block-size: var(--lm-touch-target, 0);
  }

  .indicator {
    position: relative;
    display: inline-flex;
    flex: none;
    width: var(--lm-radio-size);
    height: var(--lm-radio-size);
  }

  .box {
    box-sizing: border-box;
    display: grid;
    width: 100%;
    height: 100%;
    place-content: center;
    border: 1px solid var(--lm-radio-border);
    border-radius: 50%;
    background: var(--lm-radio-bg);
    transition:
      border-color var(--lm-radio-duration) var(--lm-radio-easing),
      opacity var(--lm-radio-duration) var(--lm-radio-easing);
  }

  .control:hover:not(.disabled) .box {
    border-color: var(--lm-radio-accent);
  }

  .box.checked {
    border-color: var(--lm-radio-accent);
  }

  .dot {
    width: calc(var(--lm-radio-size) * 0.5);
    height: calc(var(--lm-radio-size) * 0.5);
    border-radius: 50%;
    background: var(--lm-radio-accent);
    opacity: 0;
    transition: opacity var(--lm-radio-duration) var(--lm-radio-easing);
  }

  .box.checked .dot {
    opacity: 1;
  }

  .radio {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    cursor: pointer;
    appearance: none;
  }

  .indicator:has(.radio:focus-visible) .box {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 2px;
  }

  :host([invalid]) .indicator:has(.radio:focus-visible) .box {
    outline-color: var(--lm-color-danger-text, #b42333);
  }

  :host([invalid]) .box {
    border-color: var(--lm-color-danger-text, #b42333);
  }

  :host([invalid]) .box.checked .dot {
    background: var(--lm-color-danger-text, #b42333);
  }

  :host([invalid]) .label {
    color: var(--lm-color-danger-text, #b42333);
  }

  .radio:disabled {
    cursor: not-allowed;
  }

  .control.disabled .box,
  .control.disabled .label {
    opacity: 0.55;
  }

  .label {
    color: var(--lm-radio-fg);
    font-family: var(--lm-radio-font-family);
    font-size: var(--lm-radio-font-size);
    line-height: var(--lm-radio-line-height);
    cursor: pointer;
  }

  .control.disabled .label {
    cursor: not-allowed;
    opacity: 0.55;
  }

  @media (prefers-reduced-motion: reduce) {
    .box,
    .dot {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    .box {
      border: 1px solid ButtonText;
    }

    .box.checked {
      border-color: Highlight;
    }

    :host([invalid]) .box {
      border-color: Mark;
    }

    .box.checked .dot {
      background: Highlight;
    }

    .indicator:has(.radio:focus-visible) .box {
      outline: 2px solid Highlight;
    }
  }
`;
