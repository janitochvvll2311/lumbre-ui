import { css } from 'lit';

export const comboboxStyles = css`
  :host {
    position: relative;
    display: block;

    --lm-combobox-height: var(--lm-control-height-md, 2.5rem);
    --lm-combobox-option-height: 2.25rem;
    --lm-combobox-padding-inline: var(--lm-space-3, 0.75rem);
    --lm-combobox-font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    --lm-combobox-font-size: var(--lm-text-base-size, 0.875rem);
    --lm-combobox-line-height: var(--lm-text-base-line, 1.25rem);
    --lm-combobox-radius: var(--lm-radius-md, 0.625rem);
    --lm-combobox-duration: var(--lm-duration-fast, 120ms);
    --lm-combobox-easing: var(--lm-easing, cubic-bezier(0.2, 0, 0, 1));

    --lm-combobox-bg: var(--lm-color-surface-raised, #ffffff);
    --lm-combobox-fg: var(--lm-color-text, #16181d);
    --lm-combobox-border: var(--lm-color-border-strong, #c9cfda);
    --lm-combobox-border-hover: var(--lm-color-text-muted, #5b6472);

    --lm-floating-z: 30;
    --lm-floating-surface-bg: var(--lm-combobox-bg);
    --lm-floating-surface-radius: var(--lm-combobox-radius);
    --lm-floating-max-block: 16rem;
    --lm-floating-sheet-max-block: 70dvh;
  }

  :host([size='sm']) {
    --lm-combobox-height: var(--lm-control-height-sm, 2rem);
    --lm-combobox-option-height: 2rem;
    --lm-combobox-padding-inline: var(--lm-space-2, 0.5rem);
    --lm-combobox-font-size: var(--lm-text-sm-size, 0.8125rem);
    --lm-combobox-line-height: var(--lm-text-sm-line, 1.125rem);
  }

  :host([size='lg']) {
    --lm-combobox-height: var(--lm-control-height-lg, 3rem);
    --lm-combobox-option-height: 2.5rem;
    --lm-combobox-padding-inline: var(--lm-space-4, 1rem);
    --lm-combobox-font-size: var(--lm-text-md-size, 1rem);
    --lm-combobox-line-height: var(--lm-text-md-line, 1.5rem);
  }

  .control {
    position: relative;
    min-inline-size: 0;
  }

  .input {
    box-sizing: border-box;
    inline-size: 100%;
    min-block-size: var(--lm-touch-target, 0);
    height: var(--lm-combobox-height);
    padding-inline: var(--lm-combobox-padding-inline);
    border: 1px solid var(--lm-combobox-border);
    border-radius: var(--lm-combobox-radius);
    background: var(--lm-combobox-bg);
    color: var(--lm-combobox-fg);
    font-family: var(--lm-combobox-font-family);
    font-size: var(--lm-combobox-font-size);
    line-height: var(--lm-combobox-line-height);
    appearance: none;
    transition:
      border-color var(--lm-combobox-duration) var(--lm-combobox-easing),
      box-shadow var(--lm-combobox-duration) var(--lm-combobox-easing);
  }

  .input::placeholder {
    color: var(--lm-color-text-muted, #5b6472);
  }

  .input:hover:not(:disabled) {
    border-color: var(--lm-combobox-border-hover);
  }

  .input:focus-visible {
    border-color: var(--lm-color-focus, #4666e0);
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 2px;
  }

  .control.invalid .input {
    border-color: var(--lm-color-danger-text, #b42333);
  }

  .control.invalid .input:focus-visible {
    outline-color: var(--lm-color-danger-text, #b42333);
  }

  .input:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }

  .popover {
    padding: var(--lm-space-1, 0.25rem);
  }

  .listbox {
    display: flex;
    flex-direction: column;
    gap: 1px;
    max-block-size: var(--lm-floating-max-block, 16rem);
    overflow: auto;
  }

  .option {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--lm-space-2, 0.5rem);
    min-block-size: var(--lm-combobox-option-height);
    padding: var(--lm-space-1, 0.25rem) var(--lm-space-2, 0.5rem);
    border-radius: var(--lm-radius-sm, 0.375rem);
    color: var(--lm-combobox-fg);
    font-family: var(--lm-combobox-font-family);
    font-size: var(--lm-combobox-font-size);
    line-height: var(--lm-combobox-line-height);
    cursor: pointer;
  }

  .option.active {
    background: var(--lm-color-accent-soft, #e7ecff);
    color: var(--lm-color-accent-text, #2a3f9e);
  }

  .option.selected {
    font-weight: var(--lm-weight-medium, 500);
  }

  .option.disabled {
    opacity: 0.5;
    cursor: default;
  }

  .option-label {
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .check {
    flex: none;
  }

  .empty {
    padding: var(--lm-space-3, 0.75rem);
    color: var(--lm-color-text-muted, #5b6472);
    font-family: var(--lm-combobox-font-family);
    font-size: var(--lm-combobox-font-size);
    line-height: var(--lm-combobox-line-height);
    text-align: center;
  }

  .sheet {
    box-sizing: border-box;
    padding: var(--lm-space-2, 0.5rem);
  }
`;
