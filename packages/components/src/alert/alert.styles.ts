import { css } from 'lit';

export const alertStyles = css`
  :host {
    display: block;
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-text-sm-size, 0.8125rem);
    line-height: var(--lm-text-sm-line, 1.125rem);
  }

  :host([open]) {
    display: block;
  }

  :host(:not([open])) {
    display: none;
  }

  .base {
    display: flex;
    align-items: flex-start;
    gap: var(--lm-space-3, 0.75rem);
    padding: var(--lm-space-3, 0.75rem);
    border: 1px solid var(--lm-alert-border, var(--lm-color-border, #dfe3ea));
    border-inline-start: 3px solid var(--lm-alert-accent, var(--lm-color-text-muted, #5b6472));
    border-radius: var(--lm-radius-md, 0.625rem);
    background: var(--lm-alert-bg, var(--lm-color-surface-sunken, #eceff4));
    color: var(--lm-alert-fg, var(--lm-color-text, #16181d));
  }

  :host([tone='primary']) {
    --lm-alert-accent: var(--lm-color-accent, #4666e0);
    --lm-alert-bg: var(--lm-color-accent-soft, #e7ecff);
    --lm-alert-fg: var(--lm-color-accent-text, #2a3f9e);
  }

  :host([tone='success']) {
    --lm-alert-accent: var(--lm-color-success, #1f8a5b);
    --lm-alert-bg: color-mix(
      in srgb,
      var(--lm-color-success, #1f8a5b) 12%,
      var(--lm-color-surface-raised, #ffffff)
    );
    --lm-alert-fg: var(--lm-color-success-text, #14603f);
  }

  :host([tone='warning']) {
    --lm-alert-accent: var(--lm-color-warning, #b7791f);
    --lm-alert-bg: color-mix(
      in srgb,
      var(--lm-color-warning, #b7791f) 12%,
      var(--lm-color-surface-raised, #ffffff)
    );
    --lm-alert-fg: var(--lm-color-warning-text, #7a4d0f);
  }

  :host([tone='danger']) {
    --lm-alert-accent: var(--lm-color-danger, #c73737);
    --lm-alert-bg: color-mix(
      in srgb,
      var(--lm-color-danger, #c73737) 12%,
      var(--lm-color-surface-raised, #ffffff)
    );
    --lm-alert-fg: var(--lm-color-danger-text, #8f2020);
  }

  .icon {
    display: inline-flex;
    flex: none;
    margin-block-start: 0.1em;
  }

  .icon:empty {
    display: none;
  }

  .content {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: var(--lm-space-1, 0.25rem);
    min-inline-size: 0;
  }

  .heading {
    margin: 0;
    font-weight: var(--lm-weight-semibold, 600);
  }

  .heading:empty {
    display: none;
  }

  .body {
    min-inline-size: 0;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--lm-space-2, 0.5rem);
    margin-block-start: var(--lm-space-1, 0.25rem);
  }

  .actions:empty {
    display: none;
  }

  .close {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    inline-size: 1.5rem;
    block-size: 1.5rem;
    padding: 0;
    border: 0;
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }

  .close:hover {
    background: color-mix(in srgb, currentColor 12%, transparent);
  }

  .close:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 1px;
  }

  @media (forced-colors: active) {
    .base {
      border-color: CanvasText;
      border-inline-start-color: Highlight;
    }

    .close:focus-visible {
      outline-color: Highlight;
    }
  }
`;
