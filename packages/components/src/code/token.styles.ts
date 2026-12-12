import { css } from 'lit';

/** Shared syntax colors and token classes for read-only code and editors. */
export const codeTokenStyles = css`
  :host {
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
    --lm-code-type: var(--lm-color-accent-text, #2a3f9e);
    --lm-code-string: var(--lm-color-success-text, #0e7a57);
    --lm-code-comment: var(--lm-color-text-muted, #5b6472);
    --lm-code-number: var(--lm-color-warning-text, #8a5a00);
    --lm-code-boolean: var(--lm-color-warning-text, #8a5a00);
    --lm-code-function: var(--lm-color-accent-text, #2a3f9e);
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

  @media (forced-colors: active) {
    .token {
      color: CanvasText;
    }
  }
`;
