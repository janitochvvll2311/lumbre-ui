import { css } from 'lit';

export const dividerStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    inline-size: 100%;
    block-size: 0;
  }

  :host([vertical]) {
    display: inline-flex;
    inline-size: 0;
    block-size: auto;
    align-self: stretch;
    min-block-size: var(--lm-divider-length, 1em);
  }

  .base {
    box-sizing: border-box;
    inline-size: 100%;
    block-size: 100%;
    border-block-start: var(--lm-divider-thickness, 1px) solid
      var(--lm-divider-color, var(--lm-color-border, #dfe3ea));
  }

  :host([vertical]) .base {
    border-block-start: 0;
    border-inline-start: var(--lm-divider-thickness, 1px) solid
      var(--lm-divider-color, var(--lm-color-border, #dfe3ea));
  }

  @media (forced-colors: active) {
    .base {
      border-color: CanvasText;
    }
  }
`;
