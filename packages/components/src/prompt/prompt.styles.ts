import { css } from 'lit';

export const promptStyles = css`
  :host {
    display: block;
    font-family: var(--lm-font-mono, ui-monospace, monospace);
    font-size: var(--lm-text-sm-size, 0.8125rem);
    line-height: var(--lm-text-sm-line, 1.125rem);
    color: var(--lm-color-text, #16181d);
  }

  .base {
    display: flex;
    align-items: flex-start;
    gap: var(--lm-space-2, 0.5rem);
    box-sizing: border-box;
    min-block-size: 2.25rem;
    padding-block: 0.375rem;
    padding-inline: var(--lm-space-3, 0.75rem);
    border: var(--lm-prompt-border-width, 1px) solid
      var(--lm-prompt-border-color, var(--lm-color-border, #dfe3ea));
    border-block-end-width: var(--lm-prompt-border-end-width, var(--lm-prompt-border-width, 1px));
    border-radius: var(--lm-prompt-radius, var(--lm-radius-md, 0.625rem));
    background: var(--lm-prompt-bg, var(--lm-color-surface-raised, #ffffff));
  }

  .base:focus-within {
    border-color: var(--lm-color-focus, #4666e0);
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 1px;
  }

  .prompt {
    flex: none;
    line-height: 1.5rem;
    color: var(--lm-color-text-muted, #5b6472);
    user-select: none;
  }

  .field {
    position: relative;
    flex: 1;
    min-inline-size: 0;
    max-block-size: var(--lm-prompt-max-height, 8rem);
  }

  .highlight,
  .input {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    border: 0;
    font: inherit;
    line-height: 1.5rem;
    tab-size: 2;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  .highlight {
    display: block;
    max-block-size: inherit;
    min-block-size: 1.5rem;
    overflow-y: auto;
    padding-inline-end: var(--lm-prompt-scrollbar, 0px);
    color: var(--lm-color-text, #16181d);
    pointer-events: none;
    scrollbar-width: none;
  }

  .highlight::-webkit-scrollbar {
    display: none;
  }

  .highlight code {
    font: inherit;
  }

  .input {
    position: absolute;
    inset: 0;
    block-size: 100%;
    inline-size: 100%;
    overflow-y: auto;
    background: transparent;
    color: transparent;
    caret-color: var(--lm-color-text, #16181d);
    outline: none;
    resize: none;
  }

  .input::selection {
    background: var(--lm-color-accent-soft, #e7ecff);
  }

  .status {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  :host([disabled]) .base {
    opacity: 0.6;
  }

  @media (forced-colors: active) {
    .base {
      border-color: CanvasText;
    }

    .base:focus-within {
      outline-color: Highlight;
    }

    .prompt,
    .highlight {
      color: CanvasText;
    }

    .input {
      caret-color: CanvasText;
    }

    .input::selection {
      background: Highlight;
      color: HighlightText;
    }
  }
`;
