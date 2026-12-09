import { css } from 'lit';

export const timeListStyles = css`
  :host {
    display: block;
    color: var(--lm-time-list-fg, var(--lm-color-text, #16181d));

    --lm-time-list-option-size: 2.25rem;
    --lm-time-list-max-block: 13rem;
    --lm-time-list-fg: var(--lm-color-text, #16181d);
    --lm-time-list-muted: var(--lm-color-text-muted, #5b6472);
    --lm-time-list-selected-bg: var(--lm-color-accent, #4666e0);
    --lm-time-list-selected-fg: var(--lm-color-on-accent, #ffffff);
    --lm-time-list-option-bg: var(--lm-color-surface-raised, #ffffff);
    --lm-time-list-option-border: var(--lm-color-border, #dfe3ea);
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
    inline-size: 100%;
    max-inline-size: 100%;
    font-family: var(--lm-time-list-font-family);
    font-size: var(--lm-time-list-font-size);
    line-height: var(--lm-time-list-line-height);
  }

  .strip {
    display: block;
    max-block-size: var(--lm-time-list-max-block);
    inline-size: 100%;

    --lm-scrollbar-size: 0.5rem;
    --lm-scrollbar-track: transparent;
    --lm-scrollbar-thumb: var(--lm-color-border-strong, #c9cfda);
    --lm-scrollbar-thumb-hover: var(--lm-color-text-muted, #5b6472);
    --lm-scrollbar-gutter: stable;
  }

  .strip::part(viewport) {
    padding: 2px;
    scroll-snap-type: y proximity;
  }

  .track {
    position: relative;
    display: block;
    inline-size: 100%;
    border-radius: var(--lm-time-list-radius);
    outline: none;
  }

  .track:focus-visible {
    outline: none;
  }

  .track:focus-visible .window {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 1px;
  }

  .window {
    position: absolute;
    inset-inline: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
    border-radius: var(--lm-time-list-radius);
  }

  .option {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    inline-size: 100%;
    min-block-size: var(--lm-time-list-option-size);
    padding-inline: var(--lm-space-2, 0.5rem);
    border: 1px solid var(--lm-time-list-option-border);
    border-radius: var(--lm-time-list-radius);
    background: var(--lm-time-list-option-bg);
    color: var(--lm-time-list-fg);
    font: inherit;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    scroll-snap-align: center;
    cursor: pointer;
  }

  .option.hour-start:not(:first-child) {
    margin-block-start: var(--lm-space-1, 0.25rem);
  }

  .option:hover {
    background: var(--lm-time-list-hover);
  }

  .option[aria-selected='true'] {
    border-color: var(--lm-time-list-selected-bg);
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
    background: var(--lm-time-list-option-bg);
  }

  @media (prefers-reduced-motion: no-preference) {
    .option {
      transition:
        background-color var(--lm-duration-fast, 120ms) var(--lm-easing, cubic-bezier(0.2, 0, 0, 1)),
        border-color var(--lm-duration-fast, 120ms) var(--lm-easing, cubic-bezier(0.2, 0, 0, 1));
    }
  }

  @media (forced-colors: active) {
    .option {
      border-color: ButtonText;
    }

    .option[aria-selected='true'] {
      outline: 2px solid Highlight;
      outline-offset: -2px;
    }
  }
`;
