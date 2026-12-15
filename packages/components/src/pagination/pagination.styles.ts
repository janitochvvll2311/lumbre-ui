import { css } from 'lit';

export const paginationStyles = css`
  :host {
    display: inline-block;

    --lm-pagination-gap: var(--lm-space-1, 0.25rem);
    --lm-pagination-size: var(--lm-touch-target, 2.75rem);
    --lm-pagination-bg: transparent;
    --lm-pagination-color: var(--lm-color-text, #16181d);
    --lm-pagination-current-bg: var(--lm-color-accent, #4666e0);
    --lm-pagination-current-color: var(--lm-color-on-accent, #ffffff);
    --lm-pagination-border: var(--lm-color-border, #dfe3ea);
  }

  .list {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--lm-pagination-gap);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .item {
    display: inline-flex;
  }

  .button,
  .nav-button {
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-inline-size: var(--lm-pagination-size);
    min-block-size: var(--lm-pagination-size);
    padding: 0;
    border: 1px solid transparent;
    border-radius: var(--lm-radius-md, 0.625rem);
    background: var(--lm-pagination-bg);
    color: var(--lm-pagination-color);
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-text-sm-size, 0.8125rem);
    font-weight: var(--lm-weight-medium, 500);
    line-height: 1;
    cursor: pointer;
  }

  .nav-button {
    font-size: var(--lm-text-lg-size, 1.125rem);
  }

  .button:hover:not(:disabled),
  .nav-button:hover:not(:disabled) {
    background: var(--lm-color-surface-sunken, #eceff4);
  }

  .button.current {
    border-color: var(--lm-pagination-current-bg);
    background: var(--lm-pagination-current-bg);
    color: var(--lm-pagination-current-color);
  }

  .button.current:hover {
    background: var(--lm-pagination-current-bg);
  }

  .button:focus-visible,
  .nav-button:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 2px;
  }

  .button:disabled,
  .nav-button:disabled {
    opacity: 0.45;
    cursor: default;
  }

  .ellipsis {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-inline-size: var(--lm-pagination-size);
    min-block-size: var(--lm-pagination-size);
    color: var(--lm-color-text-muted, #5b6472);
    font-size: var(--lm-text-sm-size, 0.8125rem);
  }

  @media (forced-colors: active) {
    .button.current {
      border-color: Highlight;
      background: Highlight;
      color: HighlightText;
    }

    .button:focus-visible,
    .nav-button:focus-visible {
      outline-color: Highlight;
    }

    .button:disabled,
    .nav-button:disabled {
      color: GrayText;
      opacity: 1;
    }

    .ellipsis {
      color: CanvasText;
    }
  }
`;
