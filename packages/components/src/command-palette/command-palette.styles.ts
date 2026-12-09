import { css } from 'lit';

export const commandItemStyles = css`
  :host {
    display: block;
    color: var(--lm-color-text, #16181d);
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-text-base-size, 0.875rem);
    line-height: var(--lm-text-base-line, 1.25rem);
    cursor: pointer;
    outline: none;
  }

  :host([hidden]) {
    display: none;
  }

  :host([disabled]) {
    opacity: 0.5;
    cursor: default;
  }

  :host([active]) {
    background: var(--lm-color-accent-soft, #e7ecff);
    color: var(--lm-color-accent-text, #2a3f9e);
  }

  .base {
    display: flex;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
    min-block-size: var(--lm-command-item-min-height, 2.5rem);
    padding: var(--lm-space-2, 0.5rem) var(--lm-space-3, 0.75rem);
    border-radius: var(--lm-radius-sm, 0.375rem);
  }

  :host(:not([disabled]):not([active]):hover) .base {
    background: var(--lm-color-surface-sunken, #eceff4);
  }

  .media {
    display: inline-flex;
    flex: none;
    align-items: center;
  }

  .media:empty {
    display: none;
  }

  .content {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-inline-size: 0;
  }

  .label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .description {
    color: var(--lm-color-text-muted, #5b6472);
    font-size: var(--lm-text-sm-size, 0.8125rem);
    line-height: var(--lm-text-sm-line, 1.125rem);
  }

  .description:empty {
    display: none;
  }

  .shortcut {
    flex: none;
    padding: 0 var(--lm-space-1, 0.25rem);
    border: 1px solid var(--lm-color-border, #dfe3ea);
    border-radius: var(--lm-radius-xs, 0.25rem);
    color: var(--lm-color-text-muted, #5b6472);
    font-family: var(--lm-font-mono, ui-monospace, monospace);
    font-size: var(--lm-text-xs-size, 0.75rem);
    line-height: var(--lm-text-xs-line, 1rem);
  }
`;

export const commandPaletteStyles = css`
  :host {
    display: contents;

    --lm-command-width: 36rem;
    --lm-command-max-block: 24rem;
    --lm-command-padding: var(--lm-space-2, 0.5rem);
    --lm-command-bg: var(--lm-color-surface-raised, #ffffff);
    --lm-command-color: var(--lm-color-text, #16181d);
    --lm-command-border: var(--lm-color-border, #dfe3ea);
    --lm-command-radius: var(--lm-radius-lg, 0.875rem);
  }

  .dialog {
    box-sizing: border-box;
    inset: 0;
    inline-size: min(calc(100% - 2rem), var(--lm-command-width));
    max-block-size: var(--lm-command-max-block);
    margin: auto;
    padding: 0;
    overflow: hidden;
    border: 1px solid var(--lm-command-border);
    border-radius: var(--lm-command-radius);
    background: var(--lm-command-bg);
    color: var(--lm-command-color);
    box-shadow: var(--lm-shadow-lg, 0 24px 64px rgb(0 0 0 / 0.28));
  }

  .dialog:not([open]) {
    display: none;
  }

  .dialog::backdrop {
    background: var(--lm-modal-backdrop, rgb(0 0 0 / 0.45));
  }

  .dialog:focus {
    outline: none;
  }

  .search {
    display: flex;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
    padding: var(--lm-command-padding);
    border-block-end: 1px solid var(--lm-command-border);
  }

  .input {
    flex: 1;
    min-inline-size: 0;
    padding: var(--lm-space-1, 0.25rem) var(--lm-space-2, 0.5rem);
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: var(--lm-text-md-size, 1rem);
    line-height: var(--lm-text-md-line, 1.5rem);
    outline: none;
  }

  .input::placeholder {
    color: var(--lm-color-text-muted, #5b6472);
  }

  .listbox {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 1px;
    max-block-size: calc(var(--lm-command-max-block) - 3.5rem);
    padding: var(--lm-command-padding);
    overflow: auto;
  }

  .empty {
    margin: 0;
    padding: var(--lm-space-4, 1rem) var(--lm-space-3, 0.75rem);
    color: var(--lm-color-text-muted, #5b6472);
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-text-base-size, 0.875rem);
    line-height: var(--lm-text-base-line, 1.25rem);
    text-align: center;
  }

  @media (prefers-reduced-motion: no-preference) {
    .dialog[open] {
      animation: lm-command-in 140ms ease-out;
    }
  }

  @keyframes lm-command-in {
    from {
      opacity: 0;
      transform: translateY(0.25rem);
    }
  }

  @media (forced-colors: active) {
    .dialog {
      border: 1px solid CanvasText;
    }
  }
`;
