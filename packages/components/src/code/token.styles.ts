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
    --lm-code-keyword: var(--lm-color-syntax-keyword);
    --lm-code-type: var(--lm-color-syntax-type);
    --lm-code-string: var(--lm-color-syntax-string);
    --lm-code-comment: var(--lm-color-syntax-comment);
    --lm-code-number: var(--lm-color-syntax-number);
    --lm-code-boolean: var(--lm-color-syntax-boolean);
    --lm-code-function: var(--lm-color-syntax-function);
    --lm-code-property: var(--lm-color-syntax-property);
    --lm-code-operator: var(--lm-color-syntax-operator);
    --lm-code-punctuation: var(--lm-color-syntax-punctuation);
    --lm-code-tag: var(--lm-color-syntax-tag);
    --lm-code-attribute: var(--lm-color-syntax-attribute);
    --lm-code-constant: var(--lm-color-syntax-constant);
    --lm-code-variable: var(--lm-color-syntax-variable);
    --lm-code-regex: var(--lm-color-syntax-regex);
    --lm-code-inserted: var(--lm-color-success-text);
    --lm-code-deleted: var(--lm-color-danger-text);
    --lm-code-meta: var(--lm-color-syntax-meta);
  }

  .token {
    color: inherit;
  }

  .token-keyword {
    color: var(--lm-code-keyword);
    font-weight: var(--lm-weight-semibold, 600);
  }

  .token-type {
    color: var(--lm-code-type);
    font-weight: var(--lm-weight-medium, 500);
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

  .token-boolean {
    color: var(--lm-code-boolean);
  }

  .token-constant {
    color: var(--lm-code-constant);
  }

  .token-function {
    color: var(--lm-code-function);
    font-weight: var(--lm-weight-medium, 500);
  }

  .token-property {
    color: var(--lm-code-property);
  }

  .token-operator {
    color: var(--lm-code-operator);
  }

  .token-punctuation {
    color: var(--lm-code-punctuation);
  }

  .token-tag {
    color: var(--lm-code-tag);
    font-weight: var(--lm-weight-semibold, 600);
  }

  .token-attribute {
    color: var(--lm-code-attribute);
    font-weight: var(--lm-weight-medium, 500);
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
