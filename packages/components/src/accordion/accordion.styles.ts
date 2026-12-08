import { css } from 'lit';

export const accordionStyles = css`
  :host {
    display: block;

    --lm-accordion-border: var(--lm-color-border, #dfe3ea);
  }

  .base {
    border-block-start: 1px solid var(--lm-accordion-border);
  }
`;

export const accordionItemStyles = css`
  :host {
    display: block;
    border-block-end: 1px solid var(--lm-accordion-border, var(--lm-color-border, #dfe3ea));

    --lm-accordion-header-padding: var(--lm-space-3, 0.75rem) var(--lm-space-1, 0.25rem);
    --lm-accordion-panel-padding: 0 var(--lm-space-1, 0.25rem) var(--lm-space-4, 1rem);
  }

  :host(:last-child) {
    border-block-end: 0;
  }

  .item {
    min-inline-size: 0;
  }

  .heading {
    margin: 0;
  }

  .header {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
    inline-size: 100%;
    padding: var(--lm-accordion-header-padding);
    border: 0;
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: transparent;
    color: var(--lm-color-text, #16181d);
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-text-base-size, 0.875rem);
    font-weight: var(--lm-weight-medium, 500);
    line-height: var(--lm-text-base-line, 1.25rem);
    text-align: start;
    cursor: pointer;
  }

  .header:hover:not(:disabled) {
    background: var(--lm-color-surface-sunken, #eceff4);
  }

  .header:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: -2px;
  }

  .header:disabled {
    opacity: 0.5;
    cursor: default;
  }

  .header-content {
    flex: 1;
    min-inline-size: 0;
    overflow-wrap: anywhere;
  }

  .indicator {
    flex: none;
    color: var(--lm-color-text-muted, #5b6472);
    font-size: var(--lm-text-lg-size, 1.125rem);
    line-height: 1;
  }

  :host([open]) .indicator {
    transform: rotate(90deg);
  }

  .panel {
    box-sizing: border-box;
    display: grid;
    grid-template-rows: 0fr;
    overflow: hidden;
  }

  :host([open]) .panel {
    grid-template-rows: 1fr;
  }

  .panel-clip {
    min-block-size: 0;
    overflow: hidden;
  }

  .panel-content {
    box-sizing: border-box;
    padding: var(--lm-accordion-panel-padding);
    color: var(--lm-color-text, #16181d);
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-text-base-size, 0.875rem);
    line-height: var(--lm-text-base-line, 1.25rem);
  }

  @media (prefers-reduced-motion: no-preference) {
    .indicator {
      transition: transform var(--lm-duration-fast, 120ms) var(--lm-easing, ease);
    }

    .panel {
      transition: grid-template-rows var(--lm-accordion-duration, var(--lm-duration-base, 180ms))
        var(--lm-accordion-easing, var(--lm-easing, ease));
    }
  }

  @media (forced-colors: active) {
    .header:focus-visible {
      outline-color: Highlight;
    }

    .indicator {
      color: CanvasText;
    }
  }
`;
