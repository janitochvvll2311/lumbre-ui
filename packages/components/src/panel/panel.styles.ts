import { css } from 'lit';
import { panelResizeStyles } from '../panel-group/panel-resize.styles.js';

export const panelStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    min-inline-size: 0;

    --lm-panel-bg: transparent;
    --lm-panel-fg: var(--lm-color-text, #16181d);
    --lm-panel-border: var(--lm-color-border, #dfe3ea);
    --lm-panel-header-bg: transparent;
    --lm-panel-padding: var(--lm-space-4, 1rem) 0;
  }

  :host([hidden]) {
    display: none;
  }

  .base {
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    min-inline-size: 0;
    min-block-size: 0;
    background: var(--lm-panel-bg);
    color: var(--lm-panel-fg);
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-text-base-size, 0.875rem);
    line-height: var(--lm-text-base-line, 1.25rem);
  }

  :host([data-relocating]) .base {
    opacity: 0.6;
    transform: scale(0.995);
    transition:
      opacity var(--lm-duration-fast, 120ms) var(--lm-easing, ease),
      transform var(--lm-duration-fast, 120ms) var(--lm-easing, ease);
  }

  :host([data-relocating]) {
    outline: none;
  }

  .header {
    display: flex;
    flex: none;
    box-sizing: border-box;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
    min-block-size: var(--lm-panel-header-height, 2.5rem);
    padding: var(--lm-panel-header-padding, 0);
    border-block-end: 1px solid var(--lm-panel-border);
    background: var(--lm-panel-header-bg);
  }

  .header[hidden],
  :host([panel-mode='tab']) .header {
    display: none;
  }

  .disclosure-header {
    border-block-end: 0;
  }

  .disclosure-trigger {
    display: flex;
    flex: 1;
    box-sizing: border-box;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
    min-inline-size: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: start;
    cursor: pointer;
  }

  .disclosure-trigger:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 1px;
  }

  :host([panel-mode='stack']) {
    position: relative;
    display: flex;
    flex-direction: column;
    min-block-size: 0;
    overflow: hidden;
  }

  :host([panel-mode='stack']) .resize-handle {
    inset-block-end: calc(
      -1 * var(--lm-panel-zone-stack-gap, var(--lm-panel-divider-size, 0.375rem))
    );
    inset-inline: 0;
  }

  :host([panel-mode='stack']) .base {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-block-size: 0;
  }

  :host([panel-mode='stack']) .content {
    flex: 1;
    min-block-size: 0;
    overflow: auto;
  }

  :host([collapsed]) .header {
    border-block-end-color: transparent;
  }

  .icon {
    display: inline-flex;
    flex: none;
    align-items: center;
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

  .drag-handle:hover {
    opacity: 0.9;
  }

  .drag-handle svg {
    display: block;
    inline-size: 1rem;
    block-size: 1rem;
  }

  .title {
    flex: 1;
    min-inline-size: 0;
    overflow: hidden;
    font-weight: var(--lm-weight-medium, 500);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .actions {
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: var(--lm-space-1, 0.25rem);
  }

  .control {
    display: inline-flex;
    flex: none;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    inline-size: 1.5rem;
    block-size: 1.5rem;
    padding: 0;
    border: 0;
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: transparent;
    color: inherit;
    font: inherit;
    line-height: 1;
    cursor: pointer;
  }

  .control:hover {
    background: var(--lm-color-surface-sunken, #eceff4);
  }

  .control:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 1px;
  }

  .chevron {
    inline-size: 0.5rem;
    block-size: 0.5rem;
    border-inline-end: 2px solid currentColor;
    border-block-end: 2px solid currentColor;
    transform: rotate(-45deg);
    transition: transform var(--lm-duration-fast, 120ms) var(--lm-easing, ease);
  }

  .control[aria-expanded='true'] .chevron,
  .disclosure-trigger[aria-expanded='true'] .chevron {
    transform: rotate(45deg);
  }

  .content {
    box-sizing: border-box;
    min-inline-size: 0;
    min-block-size: 0;
    padding: var(--lm-panel-padding);
    overflow-wrap: anywhere;
  }

  :host([panel-mode='tab']) .content {
    padding-inline: var(--lm-panel-tab-padding-inline, var(--lm-space-2, 0.5rem));
  }

  .content[hidden] {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .chevron {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    .header {
      border-block-end-color: CanvasText;
    }
  }

  ${panelResizeStyles}
`;
