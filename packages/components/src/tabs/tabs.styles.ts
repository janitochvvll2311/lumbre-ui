import { css } from 'lit';

export const tabsStyles = css`
  :host {
    display: block;

    --lm-tabs-gap: var(--lm-space-1, 0.25rem);
    --lm-tabs-border: var(--lm-color-border, #dfe3ea);
  }

  .tablist {
    display: block;
    border-block-end: 1px solid var(--lm-tabs-border);

    --lm-scrollbar-size: 0.5rem;
    --lm-scrollbar-track: transparent;
    --lm-scrollbar-thumb: var(--lm-color-border-strong, #c9cfda);
    --lm-scrollbar-thumb-hover: var(--lm-color-text-muted, #5b6472);
  }

  .tablist::part(viewport) {
    overflow-x: auto;
    overflow-y: hidden;
    overscroll-behavior-inline: contain;
  }

  .tablist-track {
    display: flex;
    gap: var(--lm-tabs-gap);
    flex-wrap: nowrap;
    inline-size: max-content;
    min-inline-size: 100%;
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

  :host([data-relocating]:focus),
  :host([data-relocating]:focus-visible) {
    outline: none;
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

  .icon,
  .actions {
    display: none;
    flex: none;
    align-items: center;
    gap: var(--lm-tab-gap, var(--lm-space-1, 0.25rem));
  }

  :host([data-has-icon]) .icon,
  :host([data-has-actions]) .actions {
    display: inline-flex;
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
    display: inline-flex;
    flex: none;
    color: var(--lm-color-text-muted, #5b6472);
    font-size: 1rem;
    line-height: 1;
    cursor: grab;
    opacity: 0.55;
    touch-action: none;
    user-select: none;
  }

  .drag-handle svg {
    display: block;
    inline-size: 1rem;
    block-size: 1rem;
  }

  .drag-handle:hover {
    opacity: 0.9;
  }

  .close:hover {
    background: var(--lm-color-surface-raised, #ffffff);
    color: var(--lm-color-text, #16181d);
  }

  @media (forced-colors: active) {
    :host([selected]) {
      border-block-end-color: Highlight;
    }

    :host(:focus-visible) {
      outline-color: Highlight;
    }

    :host([disabled]) {
      color: GrayText;
      opacity: 1;
    }

    .close {
      color: CanvasText;
    }

    .close:hover {
      background: Highlight;
      color: HighlightText;
    }
  }
`;
