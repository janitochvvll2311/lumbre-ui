import { css } from 'lit';
import { panelResizeStyles } from '../panel-group/panel-resize.styles.js';

export const panelZoneStyles = css`
  :host {
    display: flex;
    flex-direction: column;
    position: relative;
    min-inline-size: 0;
    min-block-size: 0;
    overflow: visible;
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
    overflow: hidden;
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

  .chrome {
    display: flex;
    flex: none;
    align-items: stretch;
    min-inline-size: 0;
  }

  .heading {
    display: flex;
    flex: none;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
    box-sizing: border-box;
    min-block-size: 1.75rem;
    padding: var(--lm-space-1, 0.25rem) var(--lm-panel-zone-tab-inset, var(--lm-space-2, 0.5rem));
    border-block-end: 1px solid var(--lm-panel-zone-border, var(--lm-color-border, #dfe3ea));
    overflow: hidden;
    color: var(--lm-color-text-muted, #5b6472);
    font-size: var(--lm-text-xs-size, 0.75rem);
    font-weight: var(--lm-weight-semibold, 600);
    letter-spacing: 0.01em;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .heading[hidden] {
    display: none;
  }

  .tablist {
    display: block;
    flex: 1;
    min-inline-size: 0;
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
    flex-wrap: nowrap;
    gap: var(--lm-panel-zone-tab-gap, var(--lm-space-1, 0.25rem));
    inline-size: max-content;
    min-inline-size: 100%;
    min-block-size: var(--lm-panel-zone-tab-height, var(--lm-panel-header-height, 2.5rem));
    box-sizing: border-box;
    padding-inline: var(--lm-panel-zone-tab-inset, var(--lm-space-2, 0.5rem));
    border-block-end: 1px solid var(--lm-panel-zone-border, var(--lm-color-border, #dfe3ea));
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

  .collapse {
    display: inline-flex;
    flex: none;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    inline-size: 2rem;
    padding: 0;
    border: 0;
    border-block-end: 1px solid var(--lm-panel-zone-border, var(--lm-color-border, #dfe3ea));
    background: transparent;
    color: inherit;
    cursor: pointer;
  }

  .collapse:hover {
    background: var(--lm-color-surface-sunken, #eceff4);
  }

  .collapse:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: -2px;
  }

  .chevron {
    box-sizing: border-box;
    inline-size: 0.5rem;
    block-size: 0.5rem;
    border-inline-end: 2px solid currentColor;
    border-block-end: 2px solid currentColor;
    transform: rotate(-45deg);
    transition: transform var(--lm-duration-fast, 120ms) var(--lm-easing, ease);
  }

  .collapse[aria-expanded='true'] .chevron {
    transform: rotate(45deg);
  }

  .panels {
    display: flex;
    flex: 1;
    flex-direction: column;
    position: relative;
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

  .panels[hidden] {
    display: none;
  }

  .empty {
    position: absolute;
    inset: 0;
    margin: auto;
    block-size: clamp(1.5rem, 30%, 4rem);
    inline-size: auto;
    aspect-ratio: 1;
    color: var(--lm-color-text-muted, #5b6472);
    opacity: 0.45;
    pointer-events: none;
  }

  ::slotted(lm-panel) {
    min-inline-size: 0;
    --lm-panel-tab-padding-inline: var(--lm-panel-zone-tab-inset, var(--lm-space-2, 0.5rem));
  }

  @media (prefers-reduced-motion: reduce) {
    lm-tab[data-relocating],
    .chevron {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    .base,
    .heading,
    .tablist-track,
    .collapse {
      border-color: CanvasText;
    }

    :host([data-drop-target]) .base {
      outline-color: Highlight;
    }

    .base::after {
      border-color: Highlight;
      background: Highlight;
    }

    .collapse:focus-visible {
      outline-color: Highlight;
    }

    .empty {
      color: CanvasText;
      opacity: 1;
    }
  }

  ${panelResizeStyles}
`;
