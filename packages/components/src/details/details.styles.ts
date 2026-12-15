import { css } from 'lit';

export const detailsStyles = css`
  :host {
    display: block;
    --lm-details-padding: var(--lm-space-3, 0.75rem);
    --lm-details-border: var(--lm-color-border, #dfe3ea);
    --lm-details-duration: var(--lm-duration-fast, 120ms);
    --lm-details-easing: var(--lm-easing, cubic-bezier(0.2, 0, 0, 1));
  }

  .base {
    border-block-end: 1px solid var(--lm-details-border);
  }

  :host([last]) .base {
    border-block-end: 0;
  }

  .summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--lm-space-2, 0.5rem);
    padding: var(--lm-details-padding);
    cursor: pointer;
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-text-base-size, 0.875rem);
    line-height: var(--lm-text-base-line, 1.25rem);
    list-style: none;
  }

  .summary::-webkit-details-marker {
    display: none;
  }

  .label {
    flex: 1;
    min-inline-size: 0;
  }

  .summary:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: -2px;
  }

  .indicator {
    inline-size: 0.5rem;
    block-size: 0.5rem;
    border-inline-end: 2px solid currentcolor;
    border-block-end: 2px solid currentcolor;
    transform: rotate(-45deg);
    transition: transform var(--lm-details-duration) var(--lm-details-easing);
  }

  .base[open] .indicator {
    transform: rotate(45deg);
  }

  .panel {
    padding: 0 var(--lm-details-padding) var(--lm-details-padding);
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-text-base-size, 0.875rem);
    line-height: var(--lm-text-base-line, 1.25rem);
  }

  :host([disabled]) .summary {
    cursor: not-allowed;
    opacity: 0.55;
  }

  @media (prefers-reduced-motion: reduce) {
    .indicator {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    .base {
      border-color: CanvasText;
    }

    .summary:focus-visible {
      outline-color: Highlight;
    }
  }
`;
