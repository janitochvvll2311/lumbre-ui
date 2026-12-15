import { css } from 'lit';

export const consoleStyles = css`
  :host {
    display: block;
    font-family: var(--lm-console-font, var(--lm-font-mono, ui-monospace, monospace));
    font-size: var(--lm-text-sm-size, 0.8125rem);
    line-height: var(--lm-text-sm-line, 1.125rem);
    color: var(--lm-console-fg, var(--lm-color-text, #16181d));
  }

  .base {
    box-sizing: border-box;
    overflow: hidden;
    border: 1px solid var(--lm-console-border, var(--lm-color-border, #dfe3ea));
    border-radius: var(--lm-radius-md, 0.625rem);
    background: var(--lm-console-bg, var(--lm-color-surface-sunken, #eceff4));
  }

  .scroller {
    max-block-size: var(--lm-console-max-height, 18rem);
    --lm-scrollbar-overscroll: contain;
  }

  .content {
    padding: var(--lm-console-padding, var(--lm-space-3, 0.75rem));
  }

  .base:focus-within {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 2px;
  }

  .line {
    display: block;
    padding-block: 0.125rem;
  }

  .text {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  .line[data-level='success'] {
    color: var(--lm-console-success, var(--lm-color-success-text, #0e7a57));
  }

  .line[data-level='warning'] {
    color: var(--lm-console-warning, var(--lm-color-warning-text, #8a5a00));
  }

  .line[data-level='error'] {
    color: var(--lm-console-error, var(--lm-color-danger-text, #b42333));
  }

  .level {
    font-weight: var(--lm-font-weight-medium, 500);
    user-select: none;
  }

  .empty {
    margin: 0;
    color: var(--lm-color-text-muted, #5b6472);
    font-style: italic;
  }

  @media (forced-colors: active) {
    .base {
      border-color: CanvasText;
    }

    .base:focus-within {
      outline-color: Highlight;
    }

    .line[data-level],
    .empty {
      color: CanvasText;
    }
  }
`;
