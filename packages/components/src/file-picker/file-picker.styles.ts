import { css } from 'lit';

export const filePickerStyles = css`
  :host {
    display: block;
    color-scheme: inherit;

    --lm-file-picker-gap: var(--lm-space-3, 0.75rem);
    --lm-file-picker-radius: var(--lm-radius-sm, 0.5rem);
    --lm-file-picker-bg: light-dark(#ffffff, #1b2130);
    --lm-file-picker-hover-bg: light-dark(#f1f3f8, #222a3a);
    --lm-file-picker-row-bg: light-dark(#f6f7fa, #1b2130);
    --lm-file-picker-fg: light-dark(#16181d, #e8ebf2);
    --lm-file-picker-muted: light-dark(#5b6472, #a4adbd);
    --lm-file-picker-border: light-dark(#d7dbe3, #333a49);
    --lm-file-picker-error: light-dark(#a4262c, #ffb3b8);
    --lm-file-picker-font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    --lm-file-picker-font-size: var(--lm-text-base-size, 0.875rem);
    --lm-file-picker-line-height: var(--lm-text-base-line, 1.25rem);
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  .control {
    display: flex;
    flex-direction: column;
    gap: var(--lm-file-picker-gap);
    min-inline-size: 0;
  }

  .dropzone {
    --lm-dropzone-padding: var(--lm-space-5, 1.25rem);
  }

  .browse {
    display: inline-flex;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
    align-self: flex-start;
    min-block-size: var(--lm-control-height-md, 2.25rem);
    padding-inline: var(--lm-space-3, 0.75rem);
    border: 1px solid var(--lm-file-picker-border);
    border-radius: var(--lm-file-picker-radius);
    background: var(--lm-file-picker-bg);
    color: var(--lm-file-picker-fg);
    font-family: var(--lm-file-picker-font-family);
    font-size: var(--lm-file-picker-font-size);
    font-weight: var(--lm-weight-medium, 500);
    line-height: var(--lm-file-picker-line-height);
    cursor: pointer;
  }

  .browse:hover:not(:disabled) {
    background: var(--lm-file-picker-hover-bg);
  }

  .browse:focus-visible {
    outline: 2px solid var(--lm-color-accent, #4666e0);
    outline-offset: 2px;
  }

  .browse:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .icon {
    inline-size: 1rem;
    block-size: 1rem;
    flex: none;
  }

  .files,
  .rejected {
    display: flex;
    flex-direction: column;
    gap: var(--lm-space-1, 0.25rem);
    margin: 0;
    padding: 0;
    list-style: none;
    min-inline-size: 0;
  }

  .file {
    display: flex;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
    min-inline-size: 0;
    padding: var(--lm-space-2, 0.5rem) var(--lm-space-3, 0.75rem);
    border: 1px solid var(--lm-file-picker-border);
    border-radius: var(--lm-file-picker-radius);
    background: var(--lm-file-picker-row-bg);
    color: var(--lm-file-picker-fg);
    font-family: var(--lm-file-picker-font-family);
    font-size: var(--lm-file-picker-font-size);
    line-height: var(--lm-file-picker-line-height);
  }

  .file-name {
    flex: 1;
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .file-size {
    flex: none;
    color: var(--lm-file-picker-muted);
    font-size: var(--lm-text-sm-size, 0.8125rem);
    white-space: nowrap;
  }

  .remove {
    display: grid;
    place-items: center;
    flex: none;
    inline-size: 1.75rem;
    block-size: 1.75rem;
    padding: 0;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: var(--lm-file-picker-muted);
    cursor: pointer;
  }

  .remove svg {
    inline-size: 0.875rem;
    block-size: 0.875rem;
  }

  .remove:hover:not(:disabled) {
    background: var(--lm-file-picker-hover-bg);
    color: var(--lm-file-picker-fg);
  }

  .remove:focus-visible {
    outline: 2px solid var(--lm-color-accent, #4666e0);
    outline-offset: 2px;
  }

  .remove:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .rejected-file {
    display: flex;
    flex-wrap: wrap;
    gap: var(--lm-space-1, 0.25rem);
    color: var(--lm-file-picker-error);
    font-family: var(--lm-file-picker-font-family);
    font-size: var(--lm-text-sm-size, 0.8125rem);
    line-height: var(--lm-text-sm-line, 1.125rem);
  }

  .rejected-name {
    font-weight: var(--lm-weight-medium, 500);
  }

  @media (forced-colors: active) {
    .browse,
    .file {
      border-color: ButtonText;
    }

    .file-size,
    .remove {
      color: ButtonText;
    }

    .rejected-file {
      color: Mark;
    }

    .browse:focus-visible,
    .remove:focus-visible {
      outline-color: Highlight;
    }
  }
`;
