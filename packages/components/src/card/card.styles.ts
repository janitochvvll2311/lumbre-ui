import { css } from 'lit';

export const cardStyles = css`
  :host {
    display: block;
    box-sizing: border-box;

    --lm-card-bg: var(--lm-color-surface, #ffffff);
    --lm-card-border: var(--lm-color-border, #dfe3ea);
    --lm-card-padding: var(--lm-space-4, 1rem);
    --lm-card-radius: var(--lm-radius-lg, 0.875rem);
    --lm-card-shadow: none;
  }

  :host([variant='elevated']) {
    --lm-card-bg: var(--lm-color-surface-raised, #ffffff);
    --lm-card-border: transparent;
    --lm-card-shadow: var(--lm-shadow-md, 0 8px 24px rgb(16 24 40 / 0.08));
  }

  :host([variant='filled']) {
    --lm-card-bg: var(--lm-color-surface-sunken, #eceff4);
    --lm-card-border: transparent;
  }

  .base {
    box-sizing: border-box;
    overflow: hidden;
    border: 1px solid var(--lm-card-border);
    border-radius: var(--lm-card-radius);
    background: var(--lm-card-bg);
    color: var(--lm-color-text, #16181d);
    box-shadow: var(--lm-card-shadow);
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
  }

  .media {
    display: block;
    background: var(--lm-color-surface-sunken, #eceff4);
  }

  .media ::slotted(img),
  .media ::slotted(video) {
    display: block;
    inline-size: 100%;
    object-fit: cover;
  }

  .header,
  .body,
  .footer {
    box-sizing: border-box;
  }

  .header,
  .footer {
    display: none;
    padding-inline: var(--lm-card-padding);
  }

  .body {
    padding: var(--lm-card-padding);
  }

  .base.has-header .header {
    display: block;
    padding-block-start: var(--lm-card-padding);
    padding-block-end: var(--lm-space-2, 0.5rem);
  }

  .base.has-header .body {
    padding-block-start: 0;
  }

  .base.has-footer .footer {
    display: block;
    padding-block: var(--lm-space-3, 0.75rem);
    border-block-start: 1px solid var(--lm-card-border);
  }

  .base.has-media .header {
    padding-block-start: var(--lm-space-3, 0.75rem);
  }

  @media (forced-colors: active) {
    .base {
      border-color: CanvasText;
    }

    .footer {
      border-color: CanvasText;
    }
  }
`;
