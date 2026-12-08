import { css } from 'lit';

export const listItemStyles = css`
  :host {
    display: block;
    color: var(--lm-color-text, #16181d);
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-text-base-size, 0.875rem);
    line-height: var(--lm-text-base-line, 1.25rem);
    cursor: pointer;
    outline: none;
  }

  :host([disabled]) {
    opacity: 0.5;
    cursor: default;
  }

  :host([selected]) {
    background: var(--lm-color-accent-soft, #e7ecff);
    color: var(--lm-color-accent-text, #2a3f9e);
  }

  :host(:focus-visible) {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: -2px;
  }

  .base {
    display: flex;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
    min-block-size: var(--lm-list-item-min-height, 2.25rem);
    padding: var(--lm-space-2, 0.5rem) var(--lm-space-3, 0.75rem);
    border-radius: var(--lm-radius-sm, 0.375rem);
  }

  :host(:not([disabled]):hover) .base {
    background: var(--lm-color-surface-sunken, #eceff4);
  }

  :host([selected]) .base {
    background: transparent;
  }

  .media {
    display: inline-flex;
    flex: none;
  }

  .content {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-inline-size: 0;
  }

  :host([has-media]) .media:empty {
    display: none;
  }
`;

export const listStyles = css`
  :host {
    display: block;
    min-inline-size: 0;
  }

  .base {
    display: flex;
    flex-direction: column;
    gap: 1px;
    padding: var(--lm-space-1, 0.25rem);
    border: 1px solid var(--lm-color-border, #dfe3ea);
    border-radius: var(--lm-radius-md, 0.625rem);
    background: var(--lm-color-surface-raised, #ffffff);
    overflow: auto;
  }

  ::slotted(lm-list-item) {
    margin: 0;
  }
`;
