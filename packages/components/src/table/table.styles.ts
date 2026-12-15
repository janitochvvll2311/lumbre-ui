import { css } from 'lit';

export const tableStyles = css`
  :host {
    display: block;
    min-inline-size: 0;
    color: var(--lm-color-text, #16181d);
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-text-base-size, 0.875rem);
    line-height: var(--lm-text-base-line, 1.25rem);
  }

  .scroll {
    border: 1px solid var(--lm-color-border, #dfe3ea);
    border-radius: var(--lm-radius-md, 0.625rem);
    background: var(--lm-color-surface-raised, #ffffff);

    --lm-scrollbar-size: 0.5rem;
    --lm-scrollbar-track: transparent;
    --lm-scrollbar-thumb: var(--lm-color-border-strong, #c9cfda);
    --lm-scrollbar-thumb-hover: var(--lm-color-text-muted, #5b6472);
  }

  table {
    inline-size: 100%;
    border-collapse: collapse;
    background: var(--lm-color-surface-raised, #ffffff);
  }

  caption {
    padding: var(--lm-space-3, 0.75rem);
    color: var(--lm-color-text-muted, #5b6472);
    font-size: var(--lm-text-sm-size, 0.8125rem);
    text-align: start;
  }

  th,
  td {
    padding: var(--lm-space-2, 0.5rem) var(--lm-space-3, 0.75rem);
    border-block-end: 1px solid var(--lm-color-border, #dfe3ea);
    text-align: start;
    vertical-align: middle;
  }

  th {
    background: var(--lm-color-surface-sunken, #eceff4);
    color: var(--lm-color-text-muted, #5b6472);
    font-size: var(--lm-text-sm-size, 0.8125rem);
    font-weight: var(--lm-weight-medium, 500);
    white-space: nowrap;
  }

  :host([sticky-header]) thead th {
    position: sticky;
    inset-block-start: 0;
    z-index: 1;
  }

  :host([striped]) tbody tr:nth-child(even) {
    background: var(--lm-color-surface-sunken, #eceff4);
  }

  :host([dense]) th,
  :host([dense]) td {
    padding-block: var(--lm-space-1, 0.25rem);
  }

  tbody tr:last-child td {
    border-block-end: 0;
  }

  [data-align='center'] {
    text-align: center;
  }

  [data-align='end'] {
    text-align: end;
  }

  .sort {
    display: inline-flex;
    align-items: center;
    gap: var(--lm-space-1, 0.25rem);
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }

  .sort:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 1px;
    border-radius: var(--lm-radius-sm, 0.375rem);
  }

  .empty {
    padding: var(--lm-space-6, 1.5rem);
    color: var(--lm-color-text-muted, #5b6472);
    text-align: center;
  }

  @media (forced-colors: active) {
    .scroll,
    th,
    td {
      border-color: CanvasText;
    }

    th {
      background: Canvas;
      color: CanvasText;
    }

    .sort:focus-visible {
      outline-color: Highlight;
    }

    .empty {
      color: CanvasText;
    }
  }
`;
