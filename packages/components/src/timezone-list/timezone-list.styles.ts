import { css } from 'lit';

export const timezoneListStyles = css`
  :host {
    display: block;
    color: var(--lm-timezone-list-fg, var(--lm-color-text, #16181d));

    --lm-timezone-list-option-size: 2.25rem;
    --lm-timezone-list-max-block: 16rem;
    --lm-timezone-list-fg: var(--lm-color-text, #16181d);
    --lm-timezone-list-muted: var(--lm-color-text-muted, #5b6472);
    --lm-timezone-list-selected-bg: var(--lm-color-accent, #4666e0);
    --lm-timezone-list-selected-fg: var(--lm-color-on-accent, #ffffff);
    --lm-timezone-list-hover: var(--lm-color-surface-sunken, #eceff4);
    --lm-timezone-list-radius: var(--lm-radius-sm, 0.375rem);
    --lm-timezone-list-font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    --lm-timezone-list-font-size: var(--lm-text-sm-size, 0.8125rem);
    --lm-timezone-list-line-height: var(--lm-text-sm-line, 1.125rem);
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
    font-family: var(--lm-timezone-list-font-family);
    font-size: var(--lm-timezone-list-font-size);
    line-height: var(--lm-timezone-list-line-height);
  }

  .strip {
    display: block;
    max-block-size: var(--lm-timezone-list-max-block);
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
    border-radius: var(--lm-timezone-list-radius);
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
    border-radius: var(--lm-timezone-list-radius);
  }

  .option {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: space-between;
    gap: var(--lm-space-2, 0.5rem);
    inline-size: 100%;
    min-block-size: var(--lm-timezone-list-option-size);
    padding-inline: var(--lm-space-2, 0.5rem);
    border: 1px solid transparent;
    border-radius: var(--lm-timezone-list-radius);
    background: transparent;
    color: var(--lm-timezone-list-fg);
    font: inherit;
    text-align: start;
    scroll-snap-align: center;
    cursor: pointer;
  }

  .option:hover {
    background: var(--lm-timezone-list-hover);
  }

  .option[data-focused] {
    border-color: var(--lm-color-focus, #4666e0);
  }

  .option[aria-selected='true'] {
    border-color: var(--lm-timezone-list-selected-bg);
    background: var(--lm-timezone-list-selected-bg);
    color: var(--lm-timezone-list-selected-fg);
    font-weight: var(--lm-weight-semibold, 600);
  }

  .label {
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .offset {
    flex: none;
    color: var(--lm-timezone-list-muted);
    font-variant-numeric: tabular-nums;
  }

  .option[aria-selected='true'] .offset {
    color: inherit;
    opacity: 1;
  }

  .empty {
    padding: var(--lm-space-2, 0.5rem);
    color: var(--lm-timezone-list-muted);
    text-align: center;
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

    .option[data-focused] {
      border-color: Highlight;
    }

    .option[aria-selected='true'] {
      outline: 2px solid Highlight;
      outline-offset: -2px;
    }
  }
`;
