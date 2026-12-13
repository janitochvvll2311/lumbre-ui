import { css } from 'lit';

export const codeEditorStyles = css`
  :host {
    --lm-code-editor-min-block: 12rem;
  }

  .surface {
    min-block-size: var(--lm-code-editor-min-block);
    overflow: hidden;
    background: var(--lm-code-bg);
  }

  .code-surface {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr);
    block-size: 100%;
    min-block-size: var(--lm-code-editor-min-block);
    overflow: hidden;
  }

  .code-surface.no-gutter {
    grid-template-columns: minmax(0, 1fr);
  }

  .gutter {
    position: relative;
    z-index: 1;
    overflow: hidden;
    padding-block: var(--lm-code-padding);
    padding-inline: var(--lm-code-padding) calc(var(--lm-code-padding) / 2);
    border-inline-end: 1px solid var(--lm-code-border);
    background: var(--lm-code-gutter-bg);
    color: var(--lm-code-gutter-fg);
    font-family: var(--lm-code-font);
    font-size: var(--lm-code-font-size);
    font-variant-numeric: tabular-nums;
    line-height: var(--lm-code-line-height);
    text-align: end;
    user-select: none;
  }

  .gutter-track {
    will-change: transform;
  }

  .gutter-line {
    display: block;
  }

  .editor {
    position: relative;
    min-inline-size: 0;
    min-block-size: 0;
    overflow: hidden;
    font-family: var(--lm-code-font);
    font-size: var(--lm-code-font-size);
    line-height: var(--lm-code-line-height);
  }

  .highlight {
    position: absolute;
    inset: 0;
    margin: 0;
    padding: var(--lm-code-padding);
    overflow: hidden;
    pointer-events: none;
    color: var(--lm-code-fg);
    font: inherit;
    line-height: inherit;
    tab-size: var(--lm-code-tab-size);
    white-space: pre;
  }

  .highlight code {
    font: inherit;
    line-height: inherit;
  }

  .token.diagnostic {
    text-decoration-line: underline;
    text-decoration-skip-ink: none;
    text-decoration-style: wavy;
    text-decoration-thickness: 1.5px;
    text-underline-offset: 3px;
  }

  .token.diagnostic-error {
    text-decoration-color: var(--lm-color-danger-text, #b42333);
  }

  .token.diagnostic-warning {
    text-decoration-color: var(--lm-color-warning-text, #7a4d0f);
  }

  .token.diagnostic-info {
    text-decoration-color: var(--lm-color-accent-text, #2a3f9e);
  }

  .ssr-fallback {
    position: absolute;
    inset: 0;
    z-index: 2;
    margin: 0;
    padding: var(--lm-code-padding);
    overflow: hidden;
    background: var(--lm-code-bg);
    color: var(--lm-code-fg);
    font: inherit;
    line-height: inherit;
    pointer-events: none;
    tab-size: var(--lm-code-tab-size);
    white-space: pre;
  }

  :host([data-ready]) .ssr-fallback {
    display: none;
  }

  .wrap .ssr-fallback {
    white-space: pre-wrap;
  }

  .textarea {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    margin: 0;
    padding: var(--lm-code-padding);
    border: 0;
    outline: 0;
    background: transparent;
    color: var(--lm-code-fg);
    caret-color: var(--lm-code-fg);
    font: inherit;
    line-height: inherit;
    tab-size: var(--lm-code-tab-size);
    resize: none;
    overflow: auto;
    white-space: pre;
  }

  .has-highlight .textarea {
    color: transparent;
    -webkit-text-fill-color: transparent;
  }

  .has-highlight.is-composing .textarea {
    color: var(--lm-code-fg);
    -webkit-text-fill-color: currentColor;
  }

  .has-highlight.is-composing .highlight {
    visibility: hidden;
  }

  .textarea::selection {
    background: var(--lm-color-accent-soft, #e8edff);
  }

  .has-highlight .textarea::selection {
    background: color-mix(in oklab, var(--lm-color-accent, #4666e0) 30%, transparent);
  }

  .wrap .textarea {
    overflow-wrap: anywhere;
    white-space: pre-wrap;
  }

  .wrap .highlight {
    display: none;
  }

  .engine {
    block-size: 100%;
    min-block-size: var(--lm-code-editor-min-block);
  }

  .completion {
    position: absolute;
    z-index: 5;
    top: var(--lm-completion-top, 0);
    left: var(--lm-completion-left, 0);
    max-inline-size: min(22rem, calc(100% - 0.5rem));
    overflow: hidden;
    border: 1px solid var(--lm-color-border, #dfe3ea);
    border-radius: var(--lm-radius-md, 0.5rem);
    background: var(--lm-color-surface-raised, #ffffff);
    box-shadow: var(--lm-shadow-md, 0 8px 24px rgb(16 24 40 / 0.16));
    color: var(--lm-color-text, #16181d);
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-text-base-size, 0.875rem);
    line-height: 1.4;
  }

  .completion[hidden] {
    display: none;
  }

  .completion[data-placement='above'] {
    transform: translateY(-100%);
  }

  .completion-list {
    margin: 0;
    padding: 0.25rem;
    max-block-size: 12rem;
    overflow: auto;
    list-style: none;
  }

  .completion-option {
    display: flex;
    align-items: baseline;
    gap: var(--lm-space-2, 0.5rem);
    padding: 0.25rem 0.5rem;
    border-radius: var(--lm-radius-sm, 0.375rem);
    cursor: pointer;
  }

  .completion-option[data-active] {
    background: var(--lm-color-accent-soft, #e8edff);
  }

  .completion-label {
    overflow: hidden;
    font-family: var(--lm-code-font);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .completion-detail {
    margin-inline-start: auto;
    overflow: hidden;
    color: var(--lm-color-text-muted, #5b6472);
    font-size: 0.75rem;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  :host([readonly]) .textarea {
    cursor: default;
  }

  .status-content {
    display: flex;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
    min-inline-size: 0;
  }

  .status-message {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .status-dirty {
    display: inline-flex;
    align-items: center;
    color: var(--lm-color-accent, #4666e0);
    font-size: 0.625rem;
    line-height: 1;
  }

  .status-diagnostic {
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .status-diagnostic[data-severity='error'] {
    color: var(--lm-color-danger-text, #b42333);
  }

  .status-diagnostic[data-severity='warning'] {
    color: var(--lm-color-warning-text, #7a4d0f);
  }

  .status-eol,
  .status-indent {
    padding: 0 0.25rem;
    border: 1px solid transparent;
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }

  .status-eol:hover:not(:disabled),
  .status-indent:hover:not(:disabled) {
    border-color: var(--lm-color-border, #dfe3ea);
  }

  .status-eol:focus-visible,
  .status-indent:focus-visible {
    outline: 2px solid var(--lm-color-accent, #4666e0);
    outline-offset: 1px;
  }

  .status-eol:disabled,
  .status-indent:disabled {
    cursor: default;
    opacity: 0.6;
  }

  .status-language {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .status-position {
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  @media (forced-colors: active) {
    .surface,
    .gutter {
      border-color: CanvasText;
    }

    .completion {
      border-color: CanvasText;
      background: Canvas;
      color: CanvasText;
    }

    .completion-option[data-active] {
      background: Highlight;
      color: HighlightText;
    }

    .textarea {
      color: CanvasText;
      caret-color: CanvasText;
    }

    .has-highlight .textarea {
      color: transparent;
      -webkit-text-fill-color: transparent;
    }

    .has-highlight.is-composing .textarea {
      color: CanvasText;
      -webkit-text-fill-color: CanvasText;
    }
  }
`;
