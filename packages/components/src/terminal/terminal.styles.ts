import { css } from 'lit';

export const terminalStyles = css`
  :host {
    display: block;
    font-family: var(--lm-terminal-font, var(--lm-font-mono, ui-monospace, monospace));
    font-size: var(--lm-terminal-font-size, var(--lm-text-sm-size, 0.8125rem));
    line-height: var(--lm-terminal-line-height, 1.25rem);
    color: var(--lm-terminal-fg, var(--lm-color-text, #16181d));
  }

  .base {
    box-sizing: border-box;
    max-block-size: var(--lm-terminal-max-height, 22rem);
    overflow: hidden;
    border: var(--lm-terminal-border-width, 1px) solid
      var(--lm-terminal-border-color, var(--lm-color-border, #dfe3ea));
    border-block-start-width: var(
      --lm-terminal-border-start-width,
      var(--lm-terminal-border-width, 1px)
    );
    border-radius: var(--lm-terminal-radius, var(--lm-radius-md, 0.625rem));
    background: var(--lm-terminal-bg, var(--lm-color-surface-sunken, #eceff4));
  }

  .surface {
    block-size: 100%;
    max-block-size: inherit;
  }

  .surface:focus-visible,
  .surface :focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: -2px;
  }

  [part='output'] {
    box-sizing: border-box;
    margin: 0;
    max-block-size: inherit;
    overflow: auto;
    padding: var(--lm-space-3, 0.75rem);
    font: inherit;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    overscroll-behavior: contain;
  }
`;
