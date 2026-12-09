import { css } from 'lit';
import { gapAlignmentStyles } from '../layout/shared.js';

export const columnStyles = css`
  ${gapAlignmentStyles('lm-column', 'stretch')}

  :host {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: var(--lm-column-gap);
    align-items: var(--lm-column-align);
    justify-content: var(--lm-column-justify);
    min-inline-size: 0;
    container-type: inline-size;
  }

  :host([container='none']) {
    container-type: normal;
  }
`;
