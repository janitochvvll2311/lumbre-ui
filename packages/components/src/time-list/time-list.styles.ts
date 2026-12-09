import { css } from 'lit';

export const timeListStyles = css`
  :host {
    display: block;
    color: var(--lm-time-list-fg, var(--lm-color-text, #16181d));

    --lm-time-list-option-size: 2rem;
    --lm-time-list-column-size: 3.25rem;
    --lm-time-list-max-block: 12rem;
    --lm-time-list-fg: var(--lm-color-text, #16181d);
    --lm-time-list-muted: var(--lm-color-text-muted, #5b6472);
    --lm-time-list-selected-bg: var(--lm-color-accent, #4666e0);
    --lm-time-list-selected-fg: var(--lm-color-on-accent, #ffffff);
    --lm-time-list-hover: var(--lm-color-surface-sunken, #eceff4);
    --lm-time-list-radius: var(--lm-radius-sm, 0.375rem);
    --lm-time-list-font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    --lm-time-list-font-size: var(--lm-text-sm-size, 0.8125rem);
    --lm-time-list-line-height: var(--lm-text-sm-line, 1.125rem);
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  .base {
    display: block;
    inline-size: max-content;
    max-inline-size: 100%;
    font-family: var(--lm-time-list-font-family);
    font-size: var(--lm-time-list-font-size);
    line-height: var(--lm-time-list-line-height);
  }

  .columns {
    display: flex;
    gap: var(--lm-space-1, 0.25rem);
  }

  .column {
    display: flex;
    flex-direction: column;
    gap: 2px;
    inline-size: var(--lm-time-list-column-size);
    max-block-size: var(--lm-time-list-max-block);
    padding: 2px;
    overflow-y: auto;
    border-radius: var(--lm-time-list-radius);
    outline: none;
    scrollbar-width: thin;
  }

  .column:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: -2px;
  }

  .option {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    min-block-size: var(--lm-time-list-option-size);
    padding-inline: var(--lm-space-1, 0.25rem);
    border-radius: var(--lm-time-list-radius);
    color: var(--lm-time-list-fg);
    font-variant-numeric: tabular-nums;
    cursor: pointer;
    user-select: none;
  }

  .option.hour {
    justify-content: center;
    white-space: nowrap;
  }

  .option:hover {
    background: var(--lm-time-list-hover);
  }

  .option[aria-selected='true'] {
    background: var(--lm-time-list-selected-bg);
    color: var(--lm-time-list-selected-fg);
    font-weight: var(--lm-weight-semibold, 600);
  }

  .option[aria-disabled='true'] {
    color: var(--lm-time-list-muted);
    cursor: not-allowed;
    opacity: 0.55;
  }

  .option[aria-disabled='true']:hover {
    background: transparent;
  }

  @media (prefers-reduced-motion: no-preference) {
    .option {
      transition: background-color var(--lm-duration-fast, 120ms)
        var(--lm-easing, cubic-bezier(0.2, 0, 0, 1));
    }
  }

  @media (forced-colors: active) {
    .option[aria-selected='true'] {
      outline: 2px solid Highlight;
      outline-offset: -2px;
    }
  }
`;
