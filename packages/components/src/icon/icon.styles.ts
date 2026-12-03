import { css } from 'lit';

export const iconStyles = css`
  :host {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: var(--lm-icon-size, 1.25rem);
    height: var(--lm-icon-size, 1.25rem);
    color: inherit;
    vertical-align: middle;
  }

  :host([size='sm']) {
    --lm-icon-size: var(--lm-text-md-size, 1rem);
  }

  :host([size='md']) {
    --lm-icon-size: 1.25rem;
  }

  :host([size='lg']) {
    --lm-icon-size: 1.5rem;
  }

  .base {
    display: inline-flex;
    width: 100%;
    height: 100%;
  }

  .base svg {
    display: block;
    width: 100%;
    height: 100%;
  }

  :host([flip]) .base {
    transform: scaleX(-1);
  }

  @media (forced-colors: active) {
    .base {
      color: CanvasText;
    }
  }
`;
