import { css } from 'lit';

/** Chrome and states shared by `lm-editor`, `lm-code-editor` and future editors. */
export const editorShellStyles = css`
  :host {
    display: block;
    color-scheme: inherit;

    --lm-editor-bg: var(--lm-color-surface, #ffffff);
    --lm-editor-fg: var(--lm-color-text, #16181d);
    --lm-editor-border: var(--lm-color-border, #dfe3ea);
    --lm-editor-radius: var(--lm-radius-md, 0.625rem);
    --lm-editor-font: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    --lm-editor-min-block: 8rem;
    --lm-editor-header-bg: var(--lm-color-surface, #ffffff);
    --lm-editor-toolbar-bg: var(--lm-color-surface, #ffffff);
    --lm-editor-status-bg: var(--lm-color-surface-sunken, #f6f7f9);
    --lm-editor-status-fg: var(--lm-color-text-muted, #5b6472);
    --lm-editor-padding: var(--lm-space-4, 1rem);
    --lm-editor-message-bg: var(--lm-color-danger-text, #b42333);
    --lm-editor-message-fg: var(--lm-color-danger-text, #b42333);
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  [hidden] {
    display: none !important;
  }

  .base {
    position: relative;
    display: flex;
    flex-direction: column;
    block-size: 100%;
    min-block-size: var(--lm-editor-min-block);
    overflow: hidden;
    border: 1px solid var(--lm-editor-border);
    border-radius: var(--lm-editor-radius);
    background: var(--lm-editor-bg);
    color: var(--lm-editor-fg);
    font-family: var(--lm-editor-font);
    line-height: var(--lm-text-base-line, 1.25rem);
  }

  .base:focus-within {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 2px;
  }

  .header,
  .toolbar,
  .status {
    display: flex;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
    padding-inline: var(--lm-space-3, 0.75rem);
  }

  .header {
    justify-content: space-between;
    min-block-size: 2.5rem;
    background: var(--lm-editor-header-bg);
  }

  .toolbar {
    flex-wrap: wrap;
    min-block-size: 2.25rem;
    padding-block: var(--lm-space-1, 0.25rem);
    border-block-end: 1px solid var(--lm-editor-border);
    background: var(--lm-editor-toolbar-bg);
  }

  .actions {
    display: flex;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
    margin-inline-start: auto;
  }

  .surface-wrap {
    position: relative;
    display: flex;
    flex: 1;
    min-block-size: 0;
  }

  .surface {
    flex: 1;
    min-inline-size: 0;
    min-block-size: 0;
    overflow: hidden;
  }

  .loading {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    background: color-mix(in oklab, var(--lm-editor-bg) 72%, transparent);
  }

  .spinner {
    inline-size: 1.5rem;
    block-size: 1.5rem;
    border: 2px solid var(--lm-editor-border);
    border-block-start-color: var(--lm-color-accent, #4666e0);
    border-radius: 50%;
    animation: lm-editor-spin 800ms linear infinite;
  }

  .message {
    padding: var(--lm-space-2, 0.5rem) var(--lm-space-3, 0.75rem);
    border-block-start: 1px solid var(--lm-editor-border);
    background: color-mix(in oklab, var(--lm-editor-message-bg) 12%, transparent);
    color: var(--lm-editor-message-fg);
    font-size: var(--lm-text-sm-size, 0.8125rem);
  }

  .status {
    min-block-size: 1.75rem;
    border-block-start: 1px solid var(--lm-editor-border);
    background: var(--lm-editor-status-bg);
    color: var(--lm-editor-status-fg);
    font-size: var(--lm-text-xs-size, 0.75rem);
  }

  .sr-only {
    position: absolute !important;
    inline-size: 1px !important;
    block-size: 1px !important;
    padding: 0 !important;
    margin: -1px !important;
    overflow: hidden !important;
    clip: rect(0, 0, 0, 0) !important;
    white-space: nowrap !important;
    border: 0 !important;
  }

  @keyframes lm-editor-spin {
    to {
      transform: rotate(360deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .spinner {
      animation-duration: 1600ms;
    }
  }

  @media (forced-colors: active) {
    .base,
    .toolbar,
    .message,
    .status {
      border-color: CanvasText;
    }

    .spinner {
      border-color: CanvasText;
      border-block-start-color: Highlight;
    }
  }
`;
