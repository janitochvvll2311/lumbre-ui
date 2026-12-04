import { css } from 'lit';
import { gapAlignmentStyles } from '../layout/shared.js';

export const gridStyles = css`
  ${gapAlignmentStyles('lm-grid', 'stretch')}

  :host {
    box-sizing: border-box;
    display: grid;
    grid-template-columns: repeat(
      var(--lm-grid-columns, auto-fit),
      minmax(min(100%, var(--lm-grid-min, 16rem)), 1fr)
    );
    gap: var(--lm-grid-gap);
    align-items: var(--lm-grid-align);
    justify-content: var(--lm-grid-justify);
    min-inline-size: 0;
    container-type: inline-size;
  }
`;
