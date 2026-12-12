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
