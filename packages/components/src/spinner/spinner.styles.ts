import { css } from 'lit';

export const spinnerStyles = css`
  :host {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: var(--lm-spinner-size, 1.5rem);
    height: var(--lm-spinner-size, 1.5rem);
    color: inherit;
    vertical-align: middle;
  }

  :host([size='sm']) {
    --lm-spinner-size: 1rem;
  }

  :host([size='md']) {
    --lm-spinner-size: 1.5rem;
  }

  :host([size='lg']) {
    --lm-spinner-size: 2rem;
  }

  .base {
    box-sizing: border-box;
    width: 100%;
    height: 100%;
    border: 2px solid currentColor;
    border-right-color: transparent;
    border-radius: 50%;
    animation: lm-spin 0.8s linear infinite;
  }

  @keyframes lm-spin {
    to {
      transform: rotate(360deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .base {
      animation-duration: 1.6s;
    }
  }

  @media (forced-colors: active) {
    .base {
      border-color: CanvasText;
      border-right-color: Canvas;
    }
  }
`;
