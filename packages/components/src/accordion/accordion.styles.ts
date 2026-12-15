import { css } from 'lit';

export const accordionStyles = css`
  :host {
    display: block;

    --lm-accordion-border: var(--lm-color-border, #dfe3ea);
  }

  .base {
    border-block-start: 1px solid var(--lm-accordion-border);
  }

  ::slotted(lm-details) {
    --lm-details-border: var(--lm-accordion-border);
  }

  @media (forced-colors: active) {
    .base {
      border-color: CanvasText;
    }
  }
`;
