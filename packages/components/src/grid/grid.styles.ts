import { css } from 'lit';
import { gapAlignmentStyles } from '../layout/shared.js';

export const gridStyles = css`
  ${gapAlignmentStyles('lm-grid', 'stretch', false)}

  :host {
    box-sizing: border-box;
    display: grid;
    grid-template-columns: repeat(
      var(--lm-grid-columns, auto-fit),
      minmax(min(100%, var(--lm-grid-min, 16rem)), 1fr)
    );
    gap: var(--lm-grid-gap);
    align-items: var(--lm-grid-align);
    min-inline-size: 0;
    container-type: inline-size;
  }

  :host([container='none']) {
    container-type: normal;
  }
`;
