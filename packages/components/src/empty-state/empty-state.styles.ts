import { css } from 'lit';

export const emptyStateStyles = css`
  :host {
    display: block;
    color: var(--lm-color-text, #16181d);
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    text-align: center;
  }

  .base {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--lm-space-2, 0.5rem);
    padding: var(--lm-space-8, 2rem) var(--lm-space-4, 1rem);
  }

  :host([compact]) .base {
    padding: var(--lm-space-4, 1rem);
  }

  .icon {
    display: inline-flex;
    color: var(--lm-color-text-muted, #5b6472);
    font-size: var(--lm-space-8, 2rem);
  }

  .heading {
    margin: 0;
    font-size: var(--lm-text-lg-size, 1.125rem);
    font-weight: var(--lm-weight-semibold, 600);
    line-height: var(--lm-text-lg-line, 1.5rem);
  }

  .description {
    max-inline-size: 40ch;
    margin: 0;
    color: var(--lm-color-text-muted, #5b6472);
    font-size: var(--lm-text-sm-size, 0.8125rem);
    line-height: var(--lm-text-sm-line, 1.125rem);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--lm-space-2, 0.5rem);
    margin-block-start: var(--lm-space-2, 0.5rem);
  }

  .icon:empty,
  .heading:empty,
  .description:empty,
  .actions:empty {
    display: none;
  }

  @media (forced-colors: active) {
    .icon,
    .description {
      color: CanvasText;
    }
  }
`;
