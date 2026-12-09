import { css } from 'lit';

export const panelZoneStyles = css`
  :host {
    display: flex;
    flex-direction: column;
    position: relative;
    min-inline-size: 0;
    min-block-size: 0;
    overflow: hidden;
    background: var(--lm-panel-zone-bg, transparent);
    color: var(--lm-color-text, #16181d);
  }

  .base {
    display: flex;
    flex: 1;
    flex-direction: column;
    position: relative;
    min-inline-size: 0;
    min-block-size: 0;
  }

  :host([data-drop-target]) .base {
    outline: 2px solid var(--lm-color-accent, #4666e0);
    outline-offset: -2px;
  }

  .base::after {
    position: absolute;
    z-index: 4;
    border: 2px solid var(--lm-color-accent, #4666e0);
    background: color-mix(in srgb, var(--lm-color-accent, #4666e0) 18%, transparent);
    content: '';
    pointer-events: none;
  }

  :host([data-drop-split='left']) .base::after {
    inset-block: 0;
    inset-inline-start: 0;
    inline-size: 50%;
  }

  :host([data-drop-split='right']) .base::after {
    inset-block: 0;
    inset-inline-end: 0;
    inline-size: 50%;
  }

  :host([data-drop-split='top']) .base::after {
    inset-inline: 0;
    inset-block-start: 0;
    block-size: 50%;
  }

  :host([data-drop-split='bottom']) .base::after {
    inset-inline: 0;
    inset-block-end: 0;
    block-size: 50%;
  }

  :host(:not([data-drop-split])) .base::after {
    display: none;
  }

  lm-tabs {
    display: block;
    flex: none;
    --lm-tabs-gap: var(--lm-panel-zone-tab-gap, var(--lm-space-1, 0.25rem));
  }

  lm-tabs::part(tablist) {
    min-block-size: var(--lm-panel-zone-tab-height, 2.5rem);
    padding-inline: var(--lm-space-2, 0.5rem);
    border-block-end: 1px solid var(--lm-panel-zone-border, var(--lm-color-border, #dfe3ea));
    scrollbar-width: thin;
  }

  lm-tabs::part(panels) {
    display: none;
  }

  lm-tab {
    --lm-tab-padding: var(--lm-space-2, 0.5rem);
    --lm-tab-gap: var(--lm-space-2, 0.5rem);
    --lm-tab-color: var(--lm-color-text-muted, #5b6472);
    --lm-tab-selected-color: var(--lm-color-accent-text, #2a3f9e);
    --lm-tab-indicator: var(--lm-color-accent, #4666e0);
  }

  lm-tab[data-relocating] {
    opacity: 0.7;
    transform: scale(1.03);
    transition:
      opacity var(--lm-duration-fast, 120ms) var(--lm-easing, ease),
      transform var(--lm-duration-fast, 120ms) var(--lm-easing, ease);
  }

  .drag-handle {
    flex: none;
    color: var(--lm-color-text-muted, #5b6472);
    font-size: 1rem;
    line-height: 1;
    cursor: grab;
    opacity: 0.55;
    touch-action: none;
    user-select: none;
  }

  .drag-handle:hover {
    opacity: 0.9;
  }

  .panels {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-inline-size: 0;
    min-block-size: 0;

    --lm-scrollbar-size: 0.5rem;
    --lm-scrollbar-track: transparent;
    --lm-scrollbar-thumb: var(--lm-color-border-strong, #c9cfda);
    --lm-scrollbar-thumb-hover: var(--lm-color-text-muted, #5b6472);
  }

  .panels::part(viewport) {
    display: flex;
    flex-direction: column;
  }

  :host([layout='stack']) .panels::part(viewport) {
    gap: var(--lm-panel-zone-stack-gap, var(--lm-space-2, 0.5rem));
    padding: var(--lm-panel-zone-stack-padding, var(--lm-space-2, 0.5rem));
  }

  ::slotted(lm-panel) {
    min-inline-size: 0;
  }

  .resize-handle {
    display: none;
    position: absolute;
    z-index: 3;
    touch-action: none;
  }

  :host([resize-handle='horizontal']) .resize-handle {
    display: block;
    inset-block: 0;
    inset-inline-end: 0;
    inline-size: 0.5rem;
    cursor: col-resize;
  }

  :host([resize-handle='vertical']) .resize-handle {
    display: block;
    inset-inline: 0;
    inset-block-end: 0;
    block-size: 0.5rem;
    cursor: row-resize;
  }

  .resize-handle::after {
    position: absolute;
    background: var(--lm-panel-zone-border, var(--lm-color-border, #dfe3ea));
    content: '';
  }

  :host([resize-handle='horizontal']) .resize-handle::after {
    inset-block: 0;
    inset-inline-start: calc(50% - 0.5px);
    inline-size: 1px;
  }

  :host([resize-handle='vertical']) .resize-handle::after {
    inset-inline: 0;
    inset-block-start: calc(50% - 0.5px);
    block-size: 1px;
  }

  .resize-handle:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: -2px;
  }

  @media (forced-colors: active) {
    .resize-handle::after {
      background: CanvasText;
    }
  }
`;
