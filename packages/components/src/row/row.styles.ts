import { css } from 'lit';
import { gapAlignmentStyles } from '../layout/shared.js';

export const rowStyles = css`
  ${gapAlignmentStyles('lm-row', 'center')}

  :host {
    box-sizing: border-box;
    display: flex;
    flex-wrap: wrap;
    gap: var(--lm-row-gap);
    align-items: var(--lm-row-align);
    justify-content: var(--lm-row-justify);
    min-inline-size: 0;
    container-type: inline-size;
  }

  :host([container='none']) {
    container-type: normal;
  }
`;
