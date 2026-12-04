import { css } from 'lit';
import { gapAlignmentStyles } from '../layout/shared.js';

export const stackStyles = css`
  ${gapAlignmentStyles('lm-stack', 'stretch')}

  :host {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: var(--lm-stack-gap);
    align-items: var(--lm-stack-align);
    justify-content: var(--lm-stack-justify);
    min-inline-size: 0;
    container-type: inline-size;
  }

  :host([container='none']) {
    container-type: normal;
  }
`;
