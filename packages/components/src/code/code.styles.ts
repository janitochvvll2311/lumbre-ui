import { css } from 'lit';

export const codeStyles = css`
  :host {
    display: block;
    color-scheme: inherit;

    --lm-code-bg: var(--lm-color-surface-sunken, #f6f7f9);
    --lm-code-fg: var(--lm-color-text, #16181d);
    --lm-code-border: var(--lm-color-border, #dfe3ea);
    --lm-code-radius: var(--lm-radius-md, 0.625rem);
    --lm-code-font: var(--lm-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
    --lm-code-font-size: var(--lm-text-sm-size, 0.8125rem);
    --lm-code-line-height: 1.6;
    --lm-code-padding: var(--lm-space-4, 1rem);
    --lm-code-tab-size: 2;
    --lm-code-gutter-fg: var(--lm-color-text-muted, #5b6472);
    --lm-code-gutter-bg: var(--lm-color-surface-sunken, #f6f7f9);
    --lm-code-header-bg: var(--lm-color-surface, #ffffff);
    --lm-code-header-fg: var(--lm-color-text-muted, #5b6472);
    --lm-code-copy-hover: var(--lm-color-surface-raised, #ffffff);
    --lm-code-keyword: var(--lm-color-accent-text, #2a3f9e);
    --lm-code-type: var(--lm-color-accent, #4666e0);
    --lm-code-string: var(--lm-color-success-text, #0e7a57);
    --lm-code-comment: var(--lm-color-text-muted, #5b6472);
    --lm-code-number: var(--lm-color-warning-text, #8a5a00);
    --lm-code-boolean: var(--lm-color-warning-text, #8a5a00);
    --lm-code-function: var(--lm-color-accent, #4666e0);
    --lm-code-property: var(--lm-color-text, #16181d);
    --lm-code-operator: var(--lm-color-text-muted, #5b6472);
    --lm-code-punctuation: var(--lm-color-text-muted, #5b6472);
    --lm-code-tag: var(--lm-color-danger-text, #b42333);
    --lm-code-attribute: var(--lm-color-warning-text, #8a5a00);
    --lm-code-constant: var(--lm-color-warning-text, #8a5a00);
    --lm-code-variable: var(--lm-color-accent-text, #2a3f9e);
    --lm-code-regex: var(--lm-color-success-text, #0e7a57);
    --lm-code-inserted: var(--lm-color-success-text, #0e7a57);
    --lm-code-deleted: var(--lm-color-danger-text, #b42333);
    --lm-code-meta: var(--lm-color-text-muted, #5b6472);
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  .base {
    overflow: hidden;
    border: 1px solid var(--lm-code-border);
    border-radius: var(--lm-code-radius);
    background: var(--lm-code-bg);
    color: var(--lm-code-fg);
    font-family: var(--lm-code-font);
    font-size: var(--lm-code-font-size);
    line-height: var(--lm-code-line-height);
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--lm-space-2, 0.5rem);
    min-block-size: 2.25rem;
    padding-inline: var(--lm-space-3, 0.75rem);
    border-block-end: 1px solid var(--lm-code-border);
    background: var(--lm-code-header-bg);
    color: var(--lm-code-header-fg);
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-text-xs-size, 0.75rem);
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .language {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .copy {
    flex: none;
    margin: 0;
    padding: 0.25rem 0.5rem;
    border: 0;
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: transparent;
    color: inherit;
    font: inherit;
    font-weight: var(--lm-weight-medium, 500);
    letter-spacing: inherit;
    text-transform: inherit;
    cursor: pointer;
  }

  .copy:hover {
    background: var(--lm-code-copy-hover);
  }

  .copy:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 1px;
  }

  .scroller {
    max-block-size: var(--lm-code-max-block, none);
  }

  .body {
    display: flex;
    align-items: stretch;
    inline-size: max-content;
    min-inline-size: 100%;
  }

  .gutter {
    position: sticky;
    inset-inline-start: 0;
    z-index: 1;
    flex: none;
    padding-block: var(--lm-code-padding);
    padding-inline: var(--lm-code-padding) calc(var(--lm-code-padding) / 2);
    border-inline-end: 1px solid var(--lm-code-border);
    background: var(--lm-code-gutter-bg);
    color: var(--lm-code-gutter-fg);
    font-variant-numeric: tabular-nums;
    line-height: var(--lm-code-line-height);
    text-align: end;
    user-select: none;
  }

  .gutter-line {
    display: block;
  }

  .pre {
    flex: 1;
    margin: 0;
    padding: var(--lm-code-padding);
    overflow: visible;
    background: transparent;
    color: inherit;
    font: inherit;
    line-height: inherit;
    tab-size: var(--lm-code-tab-size);
    white-space: pre;
  }

  :host([wrap]) .pre {
    overflow-wrap: anywhere;
    white-space: pre-wrap;
  }

  .code {
    font: inherit;
    line-height: inherit;
  }

  .token {
    color: inherit;
  }

  .token-keyword,
  .token-type {
    color: var(--lm-code-keyword);
    font-weight: var(--lm-weight-medium, 500);
  }

  .token-type {
    color: var(--lm-code-type);
  }

  .token-string,
  .token-regex {
    color: var(--lm-code-string);
  }

  .token-comment {
    color: var(--lm-code-comment);
    font-style: italic;
  }

  .token-number,
  .token-boolean,
  .token-constant {
    color: var(--lm-code-number);
  }

  .token-function {
    color: var(--lm-code-function);
  }

  .token-property {
    color: var(--lm-code-property);
  }

  .token-operator,
  .token-punctuation {
    color: var(--lm-code-operator);
  }

  .token-tag {
    color: var(--lm-code-tag);
  }

  .token-attribute {
    color: var(--lm-code-attribute);
  }

  .token-variable {
    color: var(--lm-code-variable);
  }

  .token-inserted {
    color: var(--lm-code-inserted);
  }

  .token-deleted {
    color: var(--lm-code-deleted);
  }

  .token-meta {
    color: var(--lm-code-meta);
  }

  .code::selection {
    background: var(--lm-color-accent-soft, #e8edff);
    color: inherit;
  }

  @media (forced-colors: active) {
    .base,
    .header,
    .gutter {
      border-color: CanvasText;
    }

    .token,
    .gutter {
      color: CanvasText;
    }

    .copy:focus-visible {
      outline-color: Highlight;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .copy {
      transition: none;
    }
  }
`;
