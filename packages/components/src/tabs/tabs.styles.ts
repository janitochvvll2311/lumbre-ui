import { css } from 'lit';

export const tabsStyles = css`
  :host {
    display: block;

    --lm-tabs-gap: var(--lm-space-1, 0.25rem);
    --lm-tabs-border: var(--lm-color-border, #dfe3ea);
  }

  .tablist {
    display: flex;
    gap: var(--lm-tabs-gap);
    overflow-x: auto;
    overflow-y: hidden;
    overscroll-behavior-inline: contain;
    border-block-end: 1px solid var(--lm-tabs-border);
    scrollbar-width: thin;
  }

  .panels {
    display: block;
  }

  :host([reorderable]) ::slotted(lm-tab) {
    cursor: grab;
  }

  :host([reorderable][data-reordering]) ::slotted(lm-tab) {
    cursor: grabbing;
    user-select: none;
  }
`;

export const tabStyles = css`
  :host {
    display: inline-flex;
    flex: none;
    white-space: nowrap;
    cursor: pointer;
    color: var(--lm-tab-color, var(--lm-color-text-muted, #5b6472));
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-text-base-size, 0.875rem);
    font-weight: var(--lm-weight-medium, 500);
    line-height: var(--lm-text-base-line, 1.25rem);
    outline: none;
    border-block-end: 2px solid transparent;
    margin-block-end: -1px;
  }

  :host(:hover:not([disabled])) {
    background: var(--lm-color-surface-sunken, #eceff4);
  }

  :host([selected]) {
    color: var(--lm-tab-selected-color, var(--lm-color-accent-text, #2a3f9e));
    border-block-end-color: var(--lm-tab-indicator, var(--lm-color-accent, #4666e0));
  }

  :host(:focus-visible) {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: -2px;
    border-radius: var(--lm-radius-sm, 0.375rem);
  }

  :host([disabled]) {
    opacity: 0.45;
    cursor: default;
  }

  .base {
    display: inline-flex;
    align-items: center;
    gap: var(--lm-tab-gap, var(--lm-space-1, 0.25rem));
    padding: var(--lm-tab-padding, var(--lm-space-3, 0.75rem) var(--lm-space-4, 1rem));
  }

  .close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 1.25rem;
    block-size: 1.25rem;
    border-radius: var(--lm-radius-sm, 0.375rem);
    color: var(--lm-color-text-muted, #5b6472);
    font-size: 1rem;
    line-height: 1;
    cursor: pointer;
  }

  .drag-handle {
    flex: none;
    inline-size: 0.75rem;
    block-size: 1rem;
    background-image: radial-gradient(currentColor 1px, transparent 1.5px);
    background-position: center;
    background-size: 0.375rem 0.375rem;
    cursor: grab;
    opacity: 0.45;
    touch-action: none;
    user-select: none;
  }

  .drag-handle:hover {
    opacity: 0.8;
  }

  .close:hover {
    background: var(--lm-color-surface-raised, #ffffff);
    color: var(--lm-color-text, #16181d);
  }

  @media (forced-colors: active) {
    :host([selected]) {
      border-block-end-color: Highlight;
    }

    .close:hover {
      background: Highlight;
      color: HighlightText;
    }
  }
`;

export const tabPanelStyles = css`
  :host {
    display: block;
    padding: var(--lm-tab-panel-padding, var(--lm-space-4, 1rem) 0);
    color: var(--lm-color-text, #16181d);
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-text-base-size, 0.875rem);
    line-height: var(--lm-text-base-line, 1.25rem);
  }

  :host([hidden]) {
    display: none;
  }

  .base {
    min-inline-size: 0;
    overflow-wrap: anywhere;
  }
`;
