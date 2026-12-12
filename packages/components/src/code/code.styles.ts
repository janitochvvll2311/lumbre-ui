import { css } from 'lit';

export const codeStyles = css`
  :host {
    display: block;
    color-scheme: inherit;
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
