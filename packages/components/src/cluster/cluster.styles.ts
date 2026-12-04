import { css } from 'lit';
import { gapAlignmentStyles } from '../layout/shared.js';

export const clusterStyles = css`
  ${gapAlignmentStyles('lm-cluster', 'center')}

  :host {
    box-sizing: border-box;
    display: flex;
    flex-wrap: wrap;
    gap: var(--lm-cluster-gap);
    align-items: var(--lm-cluster-align);
    justify-content: var(--lm-cluster-justify);
    min-inline-size: 0;
    container-type: inline-size;
  }

  :host([container='none']) {
    container-type: normal;
  }
`;
